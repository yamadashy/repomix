import type { Stats } from 'node:fs';
import path from 'node:path';
import { isIgnoredByIgnoreFiles } from 'globby';
import { Minimatch } from 'minimatch';
import type { RepomixConfigMerged } from '../../../config/configSchema.js';
import {
  createOrderedIgnoreFilter,
  expandIgnorePattern,
  getIgnoreFilePatterns,
  getIgnorePatterns,
  isDirectoryOnlyGlob,
  isIgnoreControlFile,
} from '../../../core/file/fileSearch.js';
import { loadGitInfoExclude } from '../../../core/file/gitInfoExclude.js';
import { isPathWithin } from '../../../shared/pathUtils.js';

/**
 * Builds a chokidar `ignored` predicate that mirrors the packer's ignore rules,
 * so watch mode skips exactly what the packer skips.
 *
 * chokidar v4+ dropped glob support in `ignored` (it accepts only literal
 * strings, RegExps, or functions), so the packer's glob patterns must be
 * evaluated through minimatch instead. The predicate also matches the ignored
 * directory itself (e.g. `node_modules`, `.git`), not just its descendants, so
 * chokidar never descends into huge or gitignored trees and exhausts file
 * descriptors (EMFILE). Rules are resolved per watched root, reusing the same
 * ignore resolution (default patterns, custom patterns, .git/info/exclude,
 * .gitignore, and .ignore/.repomixignore files) the packer uses.
 */
export const buildWatchIgnoreFilter = async (
  targetPaths: string[],
  config: RepomixConfigMerged,
): Promise<(watchedPath: string, stats?: Stats) => boolean> => {
  // As for globby, a leading `!(` starts an extglob and a leading `#` is part of a name
  const matchOptions = { dot: true, nonegate: true, nocomment: true };
  const rootFilters = await Promise.all(
    targetPaths.map(async (root) => {
      // Default + custom + output patterns (relative to this root).
      // Normalize the same way the packer does (fileSearch.prepareIgnoreContext) so watch
      // and pack ignore identical patterns (e.g. trailing-slash and `**/folder` forms).
      const patterns = (await getIgnorePatterns(root, config)).flatMap((pattern) =>
        isDirectoryOnlyGlob(pattern) ? [pattern, `${pattern}**/*`] : expandIgnorePattern(pattern),
      );
      const fileMatchers = patterns.map((pattern) => new Minimatch(pattern, matchOptions));
      // Directory form of every `foo/**` pattern, so the directory itself matches and
      // chokidar stops before descending into it (the part that actually prevents EMFILE).
      const dirMatchers = patterns
        .filter((pattern) => pattern.endsWith('/**'))
        .map((pattern) => new Minimatch(pattern.slice(0, -3), matchOptions));

      // Match all ignore files together so a .repomixignore negation can override Git rules.
      const ignoreFilePatterns = await getIgnoreFilePatterns(config);
      const { useGitignore } = config.ignore;
      const ignoreFileIgnored =
        useGitignore || ignoreFilePatterns.length > 0
          ? await isIgnoredByIgnoreFiles(ignoreFilePatterns, {
              cwd: root,
              gitignore: useGitignore,
              fs: useGitignore ? (await loadGitInfoExclude(root))?.fs : undefined,
            })
          : null;

      return { root, fileMatchers, dirMatchers, ignoreFileIgnored };
    }),
  );

  const isExcludedInOrder = createOrderedIgnoreFilter(config.cwd, config);

  // The packer's own output must never trigger a repack, even when it is named like an
  // ignore-control file (e.g. `-o .ignore` with --no-dot-ignore), so it is checked before the
  // control-file exemption below.
  const absoluteOutputPath = config.output.filePath ? path.resolve(config.cwd, config.output.filePath) : undefined;

  return (watchedPath, stats) => {
    if (absoluteOutputPath && path.resolve(watchedPath) === absoluteOutputPath) {
      return true;
    }
    for (const { root, fileMatchers, dirMatchers, ignoreFileIgnored } of rootFilters) {
      const relative = path.relative(root, watchedPath);
      // Skip the root itself and paths genuinely outside this root. isPathWithin only treats
      // a real parent traversal as outside, so in-root directories whose name begins with `..`
      // (e.g. `..cache/file.ts`) still go through the filters below.
      if (relative === '' || !isPathWithin(root, watchedPath)) {
        continue; // not under this root
      }
      const normalized = relative.split(path.sep).join('/');
      // Keep watching .gitignore/.ignore/.repomixignore even when a pattern such as `**/.*`
      // matches them: editing their rules changes what gets packed, so it must trigger a repack.
      if (isIgnoreControlFile(normalized)) {
        continue;
      }
      const candidate = stats?.isDirectory() ? `${normalized}/` : normalized;
      for (const matcher of fileMatchers) {
        if (matcher.match(candidate)) {
          return true;
        }
      }
      for (const matcher of dirMatchers) {
        if (matcher.match(normalized)) {
          return true;
        }
      }
      // Before chokidar supplies stats, let a directory-only exception like `!/src/` through.
      const excluded = isExcludedInOrder(candidate) && (stats !== undefined || isExcludedInOrder(`${normalized}/`));
      if (excluded || ignoreFileIgnored?.(`${normalized}/`)) {
        return true;
      }
      // Do not early-return false here: with nested or overlapping watched roots the
      // path may still be ignored relative to another root (e.g. a pattern anchored to
      // a nested root). Keep checking the remaining roots before deciding it is allowed.
    }

    return false;
  };
};
