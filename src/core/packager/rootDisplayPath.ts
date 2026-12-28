import path from 'node:path';
import type { RepomixOutputFilePathStyle } from '../../config/configSchema.js';
import { RepomixError } from '../../shared/errorHandle.js';
import { toPosixPath } from '../../shared/pathUtils.js';

/**
 * Helpers for building stable, unique per-root display labels and display
 * paths used when packing multiple roots. These keep files with the same
 * relative path (e.g. `README.md` in two roots) distinguishable in the output
 * and avoid key collisions in styles that key files by path (e.g. JSON).
 */

const isCwdRelativePath = (relativePath: string): boolean =>
  relativePath !== '' &&
  relativePath !== '..' &&
  !relativePath.startsWith(`..${path.sep}`) &&
  !path.isAbsolute(relativePath);

// Two labels clash when they are equal or one is a parent directory of the other: with
// labels `pkg` and `pkg/sub`, `sub/a.ts` in the first root and `a.ts` in the second would
// both display as `pkg/sub/a.ts`.
const labelsClash = (a: string, b: string): boolean => a === b || a.startsWith(`${b}/`) || b.startsWith(`${a}/`);

const uniquifyLabelsWithSuffixes = (labels: string[]): string[] => {
  const assigned: string[] = [];
  const result: string[] = [];
  // Deeper labels are assigned first, so a clash suffixes the shorter (parent) label: a
  // suffix on the nested label would keep the parent as its prefix. Equal depths keep the
  // input order.
  const depth = (label: string): number => label.split('/').length;
  const order = labels.map((_, index) => index).sort((a, b) => depth(labels[b]) - depth(labels[a]) || a - b);
  for (const index of order) {
    const baseLabel = labels[index] || `root-${index + 1}`;
    let candidate = baseLabel;
    let suffix = 2;
    while (assigned.some((label) => labelsClash(label, candidate))) {
      candidate = `${baseLabel}-${suffix}`;
      suffix++;
    }
    assigned.push(candidate);
    result[index] = candidate;
  }
  return result;
};

/**
 * Compute a unique display label for each root directory.
 *
 * - Roots inside cwd use their cwd-relative path (e.g. `packages/a`).
 * - Roots outside cwd use only their basename, to avoid leaking host/parent
 *   directory names into the output.
 * - On collision, labels fall back to a numeric suffix (`app`, `app-2`, ...). A label
 *   that is a parent directory of another label also collides, and the parent one is
 *   suffixed (`pkg-2` next to `pkg/sub`), so display paths never overlap across roots.
 *   - The suffixed label is a display path that does not exist on disk, but
 *     collisions (same label across roots) are expected to be uncommon.
 */
export const buildRootLabels = (rootDirs: string[], cwd: string): string[] => {
  const resolvedCwd = path.resolve(cwd);
  const labels = rootDirs.map((rootDir) => {
    const resolvedRootDir = path.resolve(rootDir);
    const relativeRootDir = path.relative(resolvedCwd, resolvedRootDir);
    const label = isCwdRelativePath(relativeRootDir)
      ? toPosixPath(relativeRootDir)
      : toPosixPath(path.basename(resolvedRootDir) || resolvedRootDir);
    // Trim slashes as joinDisplayPath does (a POSIX directory named `\pkg` gives `/pkg`),
    // so collisions are checked on the label that is displayed.
    return label.replace(/^\/+|\/+$/g, '');
  });

  // uniquifyLabelsWithSuffixes leaves already-unique labels untouched and only
  // appends a numeric suffix to collisions, so it covers both cases.
  return uniquifyLabelsWithSuffixes(labels);
};

// Both the packager and git change counts use these display keys. On POSIX a
// backslash is filename data, so replacing it would collapse e.g. a\b and a/b.
const toDisplayFilePath = (filePath: string, pathModule: typeof path): string =>
  pathModule.sep === '\\' ? toPosixPath(filePath) : filePath;

/**
 * Join a root label and a file path into a single display path
 * (e.g. `app` + `src/index.ts` -> `app/src/index.ts`), normalizing separators
 * and trimming redundant slashes.
 */
export const joinDisplayPath = (rootLabel: string, filePath: string, pathModule = path): string => {
  const normalizedRootLabel = toPosixPath(rootLabel).replace(/^\/+|\/+$/g, '') || 'root';
  const normalizedFilePath = toDisplayFilePath(filePath, pathModule).replace(/^\/+/, '');
  return normalizedFilePath ? `${normalizedRootLabel}/${normalizedFilePath}` : normalizedRootLabel;
};

export interface BuildFileDisplayPathParams {
  rootDir: string;
  filePath: string;
  cwd: string;
  filePathStyle: RepomixOutputFilePathStyle;
  rootLabel?: string;
  pathModule?: typeof path;
}

export const buildFileDisplayPath = ({
  rootDir,
  filePath,
  cwd,
  filePathStyle,
  rootLabel,
  pathModule = path,
}: BuildFileDisplayPathParams): string => {
  switch (filePathStyle) {
    case 'cwd-relative': {
      const absolutePath = pathModule.resolve(rootDir, filePath);
      return toDisplayFilePath(pathModule.relative(pathModule.resolve(cwd), absolutePath), pathModule) || '.';
    }
    case 'target-relative':
      return rootLabel ? joinDisplayPath(rootLabel, filePath, pathModule) : toDisplayFilePath(filePath, pathModule);
    default:
      // Exhaustive: adding a new style to repomixOutputFilePathStyleSchema must
      // be handled here explicitly rather than silently falling through.
      throw new RepomixError(`Unsupported output file path style: ${filePathStyle}`);
  }
};

/**
 * Whether a file path style renders files with per-root display labels (and a
 * per-root tree). Centralizing this keeps the "which styles use root labels"
 * decision in one exhaustive place, so adding a new style surfaces here (and
 * errors if left unhandled) instead of silently defaulting in scattered checks.
 */
export const usesRootLabels = (filePathStyle: RepomixOutputFilePathStyle): boolean => {
  switch (filePathStyle) {
    case 'target-relative':
      return true;
    case 'cwd-relative':
      return false;
    default:
      throw new RepomixError(`Unsupported output file path style: ${filePathStyle}`);
  }
};
