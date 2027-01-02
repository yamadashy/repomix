import type { Stats } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { type Options as GlobbyOptions, type GlobEntry, globby } from 'globby';
import { Minimatch, minimatch } from 'minimatch';
import type { RepomixConfigMerged } from '../../config/configSchema.js';
import { defaultIgnoreList } from '../../config/defaultIgnore.js';
import { mapWithConcurrency } from '../../shared/asyncMap.js';
import { RepomixError } from '../../shared/errorHandle.js';
import { logger } from '../../shared/logger.js';
import { toPosixPath } from '../../shared/pathUtils.js';
import { redactUrl } from '../../shared/urlRedact.js';
import { hideParents, pruneDirectoryReads } from './directoryIgnore.js';
import { sortPaths } from './filePathSort.js';
import { type GitInfoExclude, loadGitInfoExclude } from './gitInfoExclude.js';
import { includesForRoot, searchByBase } from './includePatterns.js';
import { checkDirectoryPermissions, type PermissionCheckResult, PermissionError } from './permissionCheck.js';

// A leading `!` marks a negation; `\!` is an escaped literal `!` and is not one. Like fast-glob,
// `!(...)` is an extglob (e.g. `!(*.ts)`) that already works as an ignore pattern, not a negation.
export const isNegatedIgnorePattern = (pattern: string): boolean => pattern.startsWith('!') && pattern[1] !== '(';

// getIgnorePatterns runs several times per run, so warn once per distinct pattern per process.
const warnedNegatedPatterns = new Set<string>();

const warnNegatedIgnorePatternOnce = (pattern: string): void => {
  if (warnedNegatedPatterns.has(pattern)) {
    return;
  }
  warnedNegatedPatterns.add(pattern);
  logger.warn(
    `Ignore pattern "${pattern}" has no effect because no custom pattern before it excludes a file. To bring back a file that an ignore file excludes, add the pattern to .repomixignore.`,
  );
};

export interface FileSearchResult {
  filePaths: string[];
  emptyDirPaths: string[];
}

// readdir is independent across directories — run with bounded concurrency rather
// than awaiting serially. The cap protects very large repos from EMFILE / file
// descriptor exhaustion that unbounded `Promise.all` could cause.
const EMPTY_DIR_CHECK_CONCURRENCY = 20;
const IGNORE_CONTROL_FILE_NAMES = new Set(['.gitignore', '.ignore', '.repomixignore']);

// Whether a path is an ignore-control file whose rules globby loads. Such files must stay
// visible to the ignore machinery even when an ignore pattern also matches them.
export const isIgnoreControlFile = (filePath: string): boolean =>
  IGNORE_CONTROL_FILE_NAMES.has(path.posix.basename(toPosixPath(filePath)));

interface FileSearchDeps {
  stat: (filePath: string) => Promise<Stats>;
  readdir: (dirPath: string) => Promise<string[]>;
  readFile: (filePath: string, encoding: 'utf8') => Promise<string>;
  realpath: (filePath: string) => Promise<string>;
  globby: typeof globby;
  checkDirectoryPermissions: (dirPath: string) => Promise<PermissionCheckResult>;
}

const defaultFileSearchDeps: FileSearchDeps = {
  stat: fs.stat,
  readdir: fs.readdir,
  readFile: fs.readFile,
  realpath: fs.realpath,
  globby,
  checkDirectoryPermissions,
};

// No per-directory ignore-pattern check is needed here. The `directories` array
// comes from globby with the same `ignore` patterns (e.g. `dist/**`), which
// excludes both the directory contents AND the directory entry itself.
const findEmptyDirectories = async (
  rootDir: string,
  directories: string[],
  deps: FileSearchDeps,
): Promise<string[]> => {
  const results = await mapWithConcurrency(directories, EMPTY_DIR_CHECK_CONCURRENCY, async (dir) => {
    const fullPath = path.join(rootDir, dir);
    try {
      const entries = await deps.readdir(fullPath);
      const hasVisibleContents = entries.some((entry) => !entry.startsWith('.'));
      return hasVisibleContents ? null : dir;
    } catch (error) {
      logger.debug(`Error checking directory ${dir}:`, error);
      return null;
    }
  });
  return results.filter((dir): dir is string => dir !== null);
};

// Check if a path is a git worktree reference file
const isGitWorktreeRef = async (gitPath: string, deps: FileSearchDeps): Promise<boolean> => {
  try {
    const stats = await deps.stat(gitPath);
    if (!stats.isFile()) {
      return false;
    }

    const content = await deps.readFile(gitPath, 'utf8');
    return content.startsWith('gitdir:');
  } catch {
    return false;
  }
};

const rootPrefix = (root: string) => path.join(path.resolve(root), path.sep).split(path.sep).join('/');

/**
 * Escapes special characters in glob patterns to handle paths with parentheses.
 * Example: "src/(categories)" -> "src/\\(categories\\)"
 */
export const escapeGlobPattern = (pattern: string): string => {
  // First escape backslashes
  const escapedBackslashes = pattern.replace(/\\/g, '\\\\');
  // Then escape special characters () and [], but NOT {}
  return escapedBackslashes.replace(/[()[\]]/g, '\\$&');
};

/**
 * Escapes a literal relative file path so that globby matches exactly that file.
 * Unlike escapeGlobPattern (which keeps include patterns as globs), every glob
 * metacharacter is escaped, including `{}`, `*`, `?`, `|` and `!`. `@` stays as it is: it
 * only starts an extglob before `(`, which is escaped.
 *
 * fast-glob expands braces and then reads the directory glob-parent derives from the
 * pattern, which shapes the escaping. Some characters go in an `@(\x)` group, which
 * matches only that character but turns its path segment into a glob, so it is used in
 * directory names only where needed (fast-glob does not follow symlinks below the start
 * of a glob):
 * - In the file name, backslashes, quotes, `+`, `$`, `^`, U+00A0 and U+FEFF: picomatch's
 *   fast path escapes only the first character of runs such as `^^` or `$$` and reads `+`
 *   after a group as a repeat, and brace expansion strips quotes and those two spaces.
 * - In directory names, backslashes (glob-parent keeps `\\` in the directory it reads),
 *   double quotes (picomatch drops an unpaired one), and single quotes, backticks, U+00A0
 *   and U+FEFF when the path has braces for brace expansion to strip, and a `+` right
 *   after a group.
 * - glob-parent takes a pattern ending in an escaped `]` or `}` for a directory, so `x[1]`
 *   would be read as one and fail with ENOTDIR; the final character is wrapped in `@(...)`.
 * - On Windows a pattern must not start with `\`: that is an absolute path there, which
 *   fast-glob matches against absolute paths only, so `\[R\]EADME.md` would select nothing. A
 *   leading metacharacter goes in `@(...)` instead (and so does a `+` right after it). POSIX
 *   keeps the plain escape, so a leading directory stays a static base fast-glob can enter
 *   even when it is a symlink.
 * A bracket class such as `[']` is not used: picomatch also matches its literal spelling.
 * globby's convertPathToPattern is not used because on POSIX it treats an existing
 * backslash before a metacharacter as an escape, so a literal `a\*` would match `a*`.
 */
export const escapeGlobLiteralPath = (filePath: string, platform: NodeJS.Platform = process.platform): string => {
  const fileNameStart = filePath.lastIndexOf('/') + 1;
  // A `{` before a `}` (indexOf instead of /\{.*\}/, which backtracks on long `{{{` runs).
  const hasBraces = filePath.indexOf('{') !== -1 && filePath.lastIndexOf('}') > filePath.indexOf('{');
  let afterLastGroup = -1;
  const escaped = filePath.replace(/[()[\]{}*?!|]|[\\'"`+$^\u00a0\ufeff]/g, (char, offset: number) => {
    if (/[()[\]{}*?!|]/.test(char)) {
      if (offset > 0 || platform !== 'win32') {
        return `\\${char}`;
      }
      afterLastGroup = 1;
      return `@(\\${char})`;
    }
    const needsGroup =
      offset >= fileNameStart ||
      /[\\"]/.test(char) ||
      (hasBraces && /['`\u00a0\ufeff]/.test(char)) ||
      (char === '+' && offset === afterLastGroup);
    if (!needsGroup) {
      return char;
    }
    afterLastGroup = offset + 1;
    return `@(\\${char})`;
  });
  // A final `]` or `}` grouped above (a one-character path) needs no second group
  return /\\[\]}]$/.test(escaped) ? `${escaped.slice(0, -2)}@(${escaped.slice(-2)})` : escaped;
};

// A trailing slash marks a directory. Strip it before the `**/` conversion so
// `**/folder/` and `**/folder` take the same path; patterns ending in `**/` keep
// their slash because it is part of the glob itself.
const stripTrailingSlash = (pattern: string): string =>
  pattern.endsWith('/') && !pattern.endsWith('**/') ? pattern.slice(0, -1) : pattern;

/**
 * Normalizes glob patterns by removing trailing slashes and ensuring consistent directory pattern handling.
 * Makes "**\/folder", "**\/folder/", and "**\/folder/**\/*" behave identically.
 *
 * @param pattern The glob pattern to normalize
 * @returns The normalized pattern
 */
export const normalizeGlobPattern = (pattern: string): string => {
  const stripped = stripTrailingSlash(pattern);

  // Convert **/folder to **/folder/** for consistent ignore pattern behavior
  if (stripped.startsWith('**/') && !stripped.includes('/**')) {
    return `${stripped}/**`;
  }

  return stripped;
};

/**
 * Normalizes an ignore pattern into the globby/minimatch patterns that implement it.
 *
 * `normalizeGlobPattern` turns `**\/name` into `**\/name/**`. For a literal name that
 * still excludes a file called `name`, but when the last segment has a wildcard
 * (`**\/npm-debug.log*`, `**\/repomix-output.*`, `**\/.*`) the `/**` form only matches
 * directory contents, so files like `npm-debug.log.1` slipped through. Such patterns
 * also keep their bare form, which excludes the matching files. The `/**` form stays,
 * so nothing excluded today becomes included.
 */
export const expandIgnorePattern = (pattern: string): string[] => {
  const stripped = stripTrailingSlash(pattern);
  const normalized = normalizeGlobPattern(pattern);
  const lastSegment = stripped.slice(stripped.lastIndexOf('/') + 1);
  // Trailing-slash patterns previously used the stripped form alone. Keep it because
  // appending /** can change file matches for extglobs and escaped names.
  if (normalized === `${stripped}/**` && (stripped !== pattern || /[*?[{]/.test(lastSegment))) {
    return [stripped, normalized];
  }
  return [normalized];
};

const EXTGLOB = /[!@+*?]\(/;

// Parentheses that do not belong to an extglob are part of a name, as in `app/(auth)`, unless they hold
// alternatives. `(a|b)` becomes `@(a|b)`, because minimatch does not know the short form, and `(a/b|c)`
// becomes `{a/b,c}`, because minimatch does not match a slash in a group. In a class such as `[a(]` they
// stay as they are.
const convertPlainGroups = (pattern: string): string =>
  pattern.replace(
    // Escapes, classes and extglob openers come first, so that their parentheses are skipped
    /\\.|\[[^\]]*\]?|[!@+*?]\(|\(([^()]*)\)|\((?=[^()|]*\|)/g,
    (match: string, content?: string) => {
      if (content === undefined) {
        return match === '(' ? '@(' : match;
      }
      if (!content.includes('|')) {
        return `[(]${content}[)]`;
      }
      return content.includes('/') && !content.includes(',') ? `{${content.replaceAll('|', ',')}}` : `@(${content})`;
    },
  );

// Without a leading `/` or `./`. An `!` right after it is part of the name. It is escaped in a group,
// because Windows reads a leading backslash as an absolute path.
const toRootRelative = (pattern: string): string =>
  convertPlainGroups(pattern.replace(/^\.?\/!(?!\()/, '@(\\!)').replace(/^\.?\//, ''));

/**
 * The glob for what a custom ignore pattern names when it is read like a line in a .gitignore of the
 * root: without a leading or inner slash it applies at every level. Git has no extglobs, so patterns
 * with one stay relative to the root.
 */
const toGitignoreGlob = (pattern: string): string => {
  // `src/**/` names the folders in `src`, but `src/**` everything in it
  const body = toRootRelative(pattern.replace(/(^|\/)\*\*\/$/, '$1**/*/')).replace(/\/$/, '');
  return body === '' || EXTGLOB.test(pattern) || /^\.?\/|\/./.test(pattern) ? body : `**/${body}`;
};

// The globs for globby's `ignore` option, which also have to name everything in a matching folder
const toIgnoreGlobs = (pattern: string): string[] => {
  if (EXTGLOB.test(pattern)) {
    return [toRootRelative(pattern)];
  }
  const glob = toGitignoreGlob(pattern);
  if (glob === '') {
    return [pattern];
  }
  const contents = glob.endsWith('/**') ? glob : `${glob}/**`;
  if (!pattern.endsWith('/')) {
    return [glob, contents];
  }
  // A generated extglob such as `@(cache|src)` needs an explicit contents glob after the slash is stripped.
  return [EXTGLOB.test(glob) ? contents : `${glob}/`];
};

// A `|` outside of a plain group or class. Only fast-glob knows what it separates, so it gets such a pattern as it is.
const hasLoosePipe = (pattern: string): boolean => pattern.replace(/\\.|\[[^[\]]*\]|\([^()]*\)/g, '').includes('|');

// Extglobs and loose alternatives keep their existing fast-glob semantics.
export const isDirectoryOnlyGlob = (pattern: string): boolean =>
  pattern.endsWith('/') && pattern !== '/' && !EXTGLOB.test(pattern) && !hasLoosePipe(pattern);

// `/app/**` names the folder `app` in the root. Read as an absolute path, it would match all of a root `/app`.
const coversRoot = (pattern: string, rootDir: string): boolean =>
  minimatch(toPosixPath(path.resolve(rootDir, 'x')), `${pattern.replace(/\/(\*\*\/\*|\*{0,2})$/, '')}/**`, {
    dot: true,
  });

// No glob before a negation can prune the walk: `!x/keep` can undo `x/**`.
const countOrderedPatterns = ({ ignore }: RepomixConfigMerged): number =>
  ignore.customPatterns.map(isNegatedIgnorePattern).lastIndexOf(true) + 1;

/**
 * Tells whether the ordered custom patterns exclude a path. A trailing slash marks a directory. As in Git, the last match wins and nothing in an excluded directory comes back.
 */
export const createOrderedIgnoreFilter = (
  rootDir: string,
  config: RepomixConfigMerged,
  listingDirectories = false,
): ((filePath: string) => boolean) => {
  // fast-glob also reads a class of plain characters as a name, so `[id]` matches `i`, `d` and `[id]`
  const matchClassNames = (glob: string): string =>
    glob.replace(/(?<![\\[])\[(?!!)([^\\/\-*+?.^${}(|)[\]]+)\]/g, '@([$1]|\\[$1\\])');
  // With an absolute include fast-glob would also test ancestors of the root.
  // Match directory contents here against relative paths, including static files
  // outside the root. Defaults go last so no custom negation can undo them.
  const patterns = config.include.some(path.isAbsolute)
    ? [
        ...config.ignore.customPatterns,
        ...(config.ignore.useDefaultPatterns ? defaultIgnoreList.filter((rule) => rule.endsWith('/**')) : []),
      ]
    : config.ignore.customPatterns.slice(0, countOrderedPatterns(config));
  const rules = patterns
    .filter((pattern) => isNegatedIgnorePattern(pattern) || !hasLoosePipe(pattern))
    .map((pattern) => {
      const isNegated = isNegatedIgnorePattern(pattern);
      const glob = matchClassNames(hideParents(toGitignoreGlob(isNegated ? pattern.slice(1) : pattern)));
      const matcher = new Minimatch(glob, { dot: true, nonegate: true, nocomment: true });
      return { isNegated, matcher, isDirectoryOnly: pattern.endsWith('/') };
    });
  const parentVerdicts = new Map<string, boolean>();
  const isExcluded = (filePath: string, listing: boolean): boolean => {
    const name = filePath.replace(/\/$/, '');
    const parent = name.slice(0, name.lastIndexOf('/') + 1);
    if (parent !== '') {
      const excluded = parentVerdicts.get(parent) ?? isExcluded(parent, false);
      parentVerdicts.set(parent, excluded);
      if (excluded) return true;
    }
    // Hide `x/` from the directory list for `x/**`, but do not block a later
    // `!x/keep` by treating x itself as an excluded parent.
    return rules.reduce((excluded, { isNegated, matcher, isDirectoryOnly }) => {
      const applies =
        isNegated === excluded && (!isDirectoryOnly || name !== filePath) && matcher.match(listing ? filePath : name);
      return applies ? !excluded : excluded;
    }, false);
  };
  const toRelative = (filePath: string) =>
    path.isAbsolute(filePath) ? path.relative(rootDir, filePath) + (filePath.endsWith('/') ? '/' : '') : filePath;
  // Only Windows separates folders with a backslash. Elsewhere it can be part of a name.
  const toPosix = path.sep === '\\' ? toPosixPath : String;
  return (filePath) => rules.length > 0 && isExcluded(hideParents(toPosix(toRelative(filePath))), listingDirectories);
};

const filterOrderedDirectories = (rootDir: string, directories: string[], config: RepomixConfigMerged): string[] => {
  const isExcludedInOrder = createOrderedIgnoreFilter(rootDir, config, true);
  return directories.filter((directory) => !isExcludedInOrder(`${directory}/`));
};

// Canonical posix form of a deferred ignore pattern: forward slashes and no
// trailing slash. Detection (isIgnoreControlFilePattern) and the patterns handed to
// post-filtering (filterDeferredIgnoredFiles) must share this so a pattern that is
// deferred is also matched by the filter. Otherwise e.g. `**/.gitignore/` would be deferred
// (dropped from globby's ignore) yet never matched here, leaking the file.
const toPosixIgnorePattern = (pattern: string): string => toPosixPath(pattern).replace(/\/+$/, '');

const isIgnoreControlFilePattern = (pattern: string): boolean => {
  const normalizedPattern = toPosixIgnorePattern(pattern);
  if (normalizedPattern.startsWith('!')) {
    return false;
  }
  return IGNORE_CONTROL_FILE_NAMES.has(path.posix.basename(normalizedPattern));
};

const filterDeferredIgnoredFiles = (
  rootDir: string,
  filePaths: string[],
  deferredIgnorePatterns: string[],
  gitInfoExclude: GitInfoExclude | undefined,
  config: RepomixConfigMerged,
): string[] => {
  const isExcludedInOrder = createOrderedIgnoreFilter(rootDir, config);
  return filePaths.filter((filePath) => {
    if (isExcludedInOrder(filePath)) {
      return false;
    }
    if (gitInfoExclude && !gitInfoExclude.isOnDisk(filePath)) {
      return false;
    }
    const normalizedPath = toPosixPath(filePath);
    // Match the control file itself, and — for the pathological case of a
    // directory literally named `.gitignore` — its descendants too. globby
    // previously normalized `**/.gitignore` to `**/.gitignore/**` (which excludes
    // both), so matching `${pattern}/**` here preserves that behavior.
    return !deferredIgnorePatterns.some(
      (pattern) =>
        minimatch(normalizedPath, pattern, { dot: true }) || minimatch(normalizedPath, `${pattern}/**`, { dot: true }),
    );
  });
};

const UNESCAPED_GLOB_MAGIC_RE = /[*?{}[\]]|[!+@]\(/;
const INCLUDE_MINIMATCH_OPTIONS = { dot: true, nocomment: true, nonegate: true } as const;

const isWithinRoot = (relPath: string): boolean =>
  relPath !== '..' && !relPath.startsWith('../') && !path.isAbsolute(relPath);

const matchesIncludePattern = (relPath: string, pattern: string): boolean => {
  if (pattern === '') {
    return false;
  }
  const withoutLeadingDot = pattern.replace(/^(?:\.\/)+/, '');
  if (withoutLeadingDot === '' || withoutLeadingDot === '.') {
    return isWithinRoot(relPath);
  }
  if (withoutLeadingDot.endsWith('/')) {
    const dir = withoutLeadingDot.replace(/\/+$/, '');
    return dir === '' ? true : minimatch(relPath, `${dir}/**`, INCLUDE_MINIMATCH_OPTIONS);
  }
  if (minimatch(relPath, withoutLeadingDot, INCLUDE_MINIMATCH_OPTIONS)) {
    return true;
  }
  // Bare directory names (e.g. "src", "dir.ts", escaped "src/\(routes\)") and globstar
  // directory patterns without a file extension (e.g. "**/src", "**/.hidden") match their
  // contents in globby, whereas wildcard patterns ("*.ts", "**/*.ts") and "**/dir.ts" do not.
  const withoutEscapes = withoutLeadingDot.replace(/\\./g, '');
  const isBareOrGlobstarDir =
    !UNESCAPED_GLOB_MAGIC_RE.test(withoutEscapes) ||
    (withoutEscapes.startsWith('**/') &&
      !UNESCAPED_GLOB_MAGIC_RE.test(withoutEscapes.slice(3)) &&
      path.posix.extname(withoutEscapes) === '');
  if (isBareOrGlobstarDir) {
    return minimatch(relPath, `${withoutLeadingDot}/**`, INCLUDE_MINIMATCH_OPTIONS);
  }
  return false;
};

// Get all file paths considering the config
export const searchFiles = async (
  rootDir: string,
  inputConfig: RepomixConfigMerged,
  explicitFiles?: string[],
  confineToBaseDir = false,
  deps: FileSearchDeps = defaultFileSearchDeps,
  rootDirs = [rootDir],
): Promise<FileSearchResult> => {
  // Check if the path exists and get its type
  let pathStats: Stats;
  try {
    pathStats = await deps.stat(rootDir);
  } catch (error) {
    if (error instanceof Error && 'code' in error) {
      const errorCode = (error as NodeJS.ErrnoException).code;
      if (errorCode === 'ENOENT') {
        throw new RepomixError(`Target path does not exist: ${redactUrl(rootDir)}`);
      }
      if (errorCode === 'EPERM' || errorCode === 'EACCES') {
        throw new PermissionError(
          `Permission denied while accessing path. Please check folder access permissions for your terminal app. path: ${rootDir}`,
          rootDir,
          errorCode,
        );
      }
      // Handle other specific error codes with more context
      throw new RepomixError(`Failed to access path: ${rootDir}. Error code: ${errorCode}. ${error.message}`);
    }
    // Preserve original error stack trace for debugging
    const repomixError = new RepomixError(
      `Failed to access path: ${rootDir}. Reason: ${error instanceof Error ? error.message : JSON.stringify(error)}`,
    );
    repomixError.cause = error;
    throw repomixError;
  }

  // Check if the path is a directory
  if (!pathStats.isDirectory()) {
    throw new RepomixError(
      `Target path is not a directory: ${rootDir}. Please specify a directory path, not a file path.`,
    );
  }

  // Now check directory permissions
  const permissionCheck = await deps.checkDirectoryPermissions(rootDir);

  if (permissionCheck.details?.read !== true) {
    if (permissionCheck.error instanceof PermissionError) {
      throw permissionCheck.error;
    }
    throw new RepomixError(
      `Target directory is not readable or does not exist. Please check folder access permissions for your terminal app.\npath: ${rootDir}`,
    );
  }

  try {
    const { config, adjustedIgnorePatterns, ignoreFilePatterns, deferredIgnorePatterns, gitInfoExclude, globbyFs } =
      await prepareIgnoreContext(rootDir, inputConfig, deps, confineToBaseDir, rootDirs);

    logger.trace('Ignore patterns:', adjustedIgnorePatterns);
    logger.trace('Ignore file patterns:', ignoreFilePatterns);
    logger.trace('Deferred ignore patterns:', deferredIgnorePatterns);

    // Absolute exclusions keep their root prefix. Only the suffix is a glob.
    const prefixes = rootDirs.map(rootPrefix).sort((a, b) => b.length - a.length);
    let includePatterns = config.include.map((pattern) => {
      const prefix = prefixes.find((candidate) => pattern.startsWith(`!${candidate}`));
      return prefix
        ? `!${escapeGlobLiteralPath(prefix)}${escapeGlobPattern(pattern.slice(prefix.length + 1))}`
        : escapeGlobPattern(pattern);
    });

    // If explicit files are provided, narrow the search to only those files (filtered by config.include if set)
    if (explicitFiles) {
      if (explicitFiles.length === 0) {
        logger.warn('[stdin mode] No files received from stdin. Will search all files matching include patterns.');
      } else {
        logger.debug(`[stdin mode] Processing ${explicitFiles.length} explicit files`);
        logger.trace('[stdin mode] Explicit files (absolute):', explicitFiles);

        const fileCandidates = explicitFiles.map((filePath) => ({
          relPath: path.relative(rootDir, filePath).split(path.sep).join('/'),
          absPath: path.resolve(rootDir, filePath).split(path.sep).join('/'),
        }));

        let filteredCandidates = fileCandidates;
        if (includePatterns.length > 0) {
          const positiveIncludes = includePatterns.filter((p) => !p.startsWith('!'));
          const negativeIncludes = includePatterns.filter((p) => p.startsWith('!')).map((p) => p.slice(1));
          const matchCandidate = (candidate: { relPath: string; absPath: string }, pattern: string): boolean =>
            matchesIncludePattern(path.isAbsolute(pattern) ? candidate.absPath : candidate.relPath, pattern);

          filteredCandidates = fileCandidates.filter(
            (candidate) =>
              (positiveIncludes.length === 0 || positiveIncludes.some((p) => matchCandidate(candidate, p))) &&
              !negativeIncludes.some((p) => matchCandidate(candidate, p)),
          );
        }

        if (filteredCandidates.length === 0) {
          logger.debug('[stdin mode] No explicit files matched include patterns.');
          return {
            filePaths: [],
            emptyDirPaths: [],
          };
        }

        // Escape the paths so each matches only its literal file, never as a glob
        const relativePaths = filteredCandidates.map(({ relPath }) => escapeGlobLiteralPath(relPath));

        logger.trace('[stdin mode] Explicit files (relative, escaped):', relativePaths);
        logger.trace('[stdin mode] Include patterns before narrowing:', includePatterns);

        includePatterns = relativePaths;

        logger.debug(`[stdin mode] Total include patterns after narrowing: ${includePatterns.length}`);
      }
    }

    // Only an originally empty include list defaults to all files.
    if (includePatterns.length === 0) {
      if (inputConfig.include.length > 0) return { filePaths: [], emptyDirPaths: [] };
      includePatterns = ['**/*'];
    }

    logger.trace('Include patterns with explicit files:', includePatterns);
    logger.trace('Ignore patterns:', adjustedIgnorePatterns);
    logger.trace('Ignore file patterns (for globby):', ignoreFilePatterns);

    const handleGlobbyError = (error: unknown): never => {
      // Handle EPERM errors specifically
      const code = (error as NodeJS.ErrnoException | { code?: string })?.code;
      if (code === 'EPERM' || code === 'EACCES') {
        throw new PermissionError(
          `Permission denied while scanning directory. Please check folder access permissions for your terminal app. path: ${rootDir}`,
          rootDir,
        );
      }
      throw error;
    };

    logger.debug('[globby] Starting file search...');
    const globbyStartTime = Date.now();

    const options = createBaseGlobbyOptions(rootDir, config, adjustedIgnorePatterns, ignoreFilePatterns, globbyFs);
    let filePaths: string[];
    let emptyDirPaths: string[] = [];

    if (config.output.includeEmptyDirectories) {
      // Single traversal returning both files and directories. The previous implementation
      // ran globby twice with identical options (once for files, once for directories),
      // which re-walks the tree and re-parses every .gitignore/.repomixignore, roughly
      // doubling the discovery cost. Using `objectMode: true` lets us partition the entries
      // by their Dirent type in one pass. We use `dirent.isFile()` (not `!isDirectory()`)
      // to match the previous `onlyFiles: true` semantics for symlinks and other non-file
      // non-directory entries (which are excluded in both implementations).
      const entries: GlobEntry[] = await searchByBase(rootDir, includePatterns, (patterns) =>
        deps.globby(patterns, { ...options, onlyFiles: false, objectMode: true }),
      ).catch(handleGlobbyError);

      const files: string[] = [];
      const directories: string[] = [];
      for (const entry of entries) {
        if (entry.dirent.isFile()) {
          files.push(entry.path);
        } else if (entry.dirent.isDirectory()) {
          directories.push(entry.path);
        }
      }
      filePaths = filterDeferredIgnoredFiles(rootDir, files, deferredIgnorePatterns, gitInfoExclude, config);

      const globbyElapsedTime = Date.now() - globbyStartTime;
      logger.debug(
        `[globby] Completed in ${globbyElapsedTime}ms, found ${filePaths.length} files and ${directories.length} directories`,
      );

      const filterStartTime = Date.now();
      emptyDirPaths = await findEmptyDirectories(rootDir, filterOrderedDirectories(rootDir, directories, config), deps);
      const filterTime = Date.now() - filterStartTime;
      logger.debug(`[empty dirs] Filtered to ${emptyDirPaths.length} empty directories in ${filterTime}ms`);
    } else {
      filePaths = filterDeferredIgnoredFiles(
        rootDir,
        await searchByBase(rootDir, includePatterns, (patterns) =>
          deps.globby(patterns, { ...options, onlyFiles: true }),
        ).catch(handleGlobbyError),
        deferredIgnorePatterns,
        gitInfoExclude,
        config,
      );

      const globbyElapsedTime = Date.now() - globbyStartTime;
      logger.debug(`[globby] Completed in ${globbyElapsedTime}ms, found ${filePaths.length} files`);
    }

    // Optional security backstop (confineToBaseDir; set by untrusted-agent callers
    // such as the MCP --sandbox): drop any match resolving outside rootDir. Glob
    // patterns (absolute, brace/extglob-expanded, …) can make fast-glob match paths
    // outside rootDir regardless of cwd; this is syntax-agnostic, independent of any
    // caller-side pattern guard. OFF by default so the documented ../ / absolute
    // include-pattern behavior is unchanged for normal CLI and library callers.
    let confinedFilePaths = filePaths;
    let confinedEmptyDirPaths = emptyDirPaths;
    if (confineToBaseDir) {
      const rootAbs = path.resolve(rootDir);
      // Compare realpaths, not the lexical path: a lexically in-root match can still
      // point outside when an intermediate component is a symlink — a glob whose
      // static base names a symlinked dir (e.g. "gateway/x" with gateway -> /etc) is
      // read through by fast-glob even with followSymbolicLinks:false. Canonicalize
      // each match and drop anything outside the canonical root, or that cannot be
      // resolved at all (fail closed — an unresolvable path is never safe to pack).
      const realRoot = await deps.realpath(rootAbs).catch(() => rootAbs);
      // A filesystem/drive root already ends in the separator (POSIX "/", Windows
      // "C:\"), so appending another would make the prefix "//" and reject every
      // child — build it only when the separator is missing.
      const realRootPrefix = realRoot.endsWith(path.sep) ? realRoot : `${realRoot}${path.sep}`;
      const withinRealRoot = async (rel: string): Promise<boolean> => {
        try {
          const real = await deps.realpath(path.resolve(rootAbs, rel));
          return real === realRoot || real.startsWith(realRootPrefix);
        } catch {
          return false;
        }
      };
      const fileKeep = await Promise.all(filePaths.map(withinRealRoot));
      const emptyKeep = await Promise.all(emptyDirPaths.map(withinRealRoot));
      confinedFilePaths = filePaths.filter((_, i) => fileKeep[i]);
      confinedEmptyDirPaths = emptyDirPaths.filter((_, i) => emptyKeep[i]);
      if (confinedFilePaths.length !== filePaths.length) {
        logger.debug(
          `[confine] dropped ${filePaths.length - confinedFilePaths.length} path(s) resolving outside ${realRoot}`,
        );
      }
    }

    logger.debug(
      `[result] Total files: ${confinedFilePaths.length}, empty directories: ${confinedEmptyDirPaths.length}`,
    );
    logger.trace(`Filtered ${confinedFilePaths.length} files`);

    return {
      filePaths: sortPaths(confinedFilePaths),
      emptyDirPaths: sortPaths(confinedEmptyDirPaths),
    };
  } catch (error: unknown) {
    // Re-throw PermissionError as is
    if (error instanceof PermissionError) {
      throw error;
    }

    if (error instanceof Error) {
      logger.error('Error filtering files:', error.message);
      throw new Error(`Failed to filter files in directory ${rootDir}. Reason: ${error.message}`);
    }

    logger.error('An unexpected error occurred:', error);
    throw new Error('An unexpected error occurred while filtering files.');
  }
};

/**
 * Prepares ignore context including patterns and file patterns with git worktree handling.
 * This logic is shared across searchFiles, listDirectories, and listFiles.
 *
 * @param rootDir The root directory to search
 * @param inputConfig The merged configuration
 * @returns Configuration and ignore patterns for this search root
 */
const prepareIgnoreContext = async (
  rootDir: string,
  inputConfig: RepomixConfigMerged,
  deps: FileSearchDeps,
  confineToBaseDir = false,
  rootDirs = [rootDir],
): Promise<{
  config: RepomixConfigMerged;
  adjustedIgnorePatterns: string[];
  ignoreFilePatterns: string[];
  deferredIgnorePatterns: string[];
  gitInfoExclude: GitInfoExclude | undefined;
  globbyFs: GlobbyOptions['fs'];
}> => {
  const config = {
    ...inputConfig,
    include: await includesForRoot(rootDir, inputConfig.include, deps.realpath, rootDirs),
  };
  const [ignorePatterns, ignoreFilePatterns, gitInfoExclude] = await Promise.all([
    getIgnorePatterns(rootDir, config),
    getIgnoreFilePatterns(config),
    config.ignore.useGitignore ? loadGitInfoExclude(rootDir, confineToBaseDir) : undefined,
  ]);

  // Keep ignore-control files visible to globby so their rules are loaded, then filter them from final file lists.
  // Deferred patterns are kept in canonical POSIX form, except the output patterns: they are
  // POSIX already, and their glob escapes (`out\(1\)/.gitignore`) are not separators.
  const outputPatterns = new Set(getOutputIgnorePatterns(rootDir, config));
  const deferredIgnorePatterns: string[] = [];
  const adjustedIgnorePatterns: string[] = [];
  const isWorktree = await isGitWorktreeRef(path.join(rootDir, '.git'), deps);
  const absoluteInclude = config.include.some(path.isAbsolute);
  for (const pattern of ignorePatterns) {
    if (pattern === '.git/**' && isWorktree) {
      adjustedIgnorePatterns.push(
        absoluteInclude ? escapeGlobLiteralPath(path.resolve(rootDir, '.git').split(path.sep).join('/')) : '.git',
      );
    } else if (pattern.endsWith('/**')) {
      // Require the separator: fast-glob matches `x/**` against a file called x too.
      // pruneDirectoryReads skips the actual directory before reading its contents.
      if (!absoluteInclude || path.isAbsolute(pattern)) {
        adjustedIgnorePatterns.push(`${pattern.slice(0, -2)}@(*)/**`);
      }
    } else if (isIgnoreControlFilePattern(pattern)) {
      deferredIgnorePatterns.push(outputPatterns.has(pattern) ? pattern : toPosixIgnorePattern(pattern));
    } else if (isDirectoryOnlyGlob(pattern) && !/^\/\.{1,2}\//.test(pattern)) {
      // Globby expands literal directories and absolute globstars itself. Keep escapes
      // and internal `/./` or `/../` segments intact for fast-glob. At the start of an
      // absolute path these segments still resolve to the filesystem root. Fast-glob tests directories
      // with a trailing slash. `x/@(*)/**` matches `x/` and all descendants but not a file x.
      // A plain `x/*/**` misses direct children.
      if (/[\\*?[{]|\/\.{1,2}\//.test(pattern) && !(path.isAbsolute(pattern) && pattern.includes('/**/'))) {
        const descendants = `${pattern}@(*)/**`;
        adjustedIgnorePatterns.push(descendants);
      } else {
        adjustedIgnorePatterns.push(pattern);
      }
    } else {
      adjustedIgnorePatterns.push(...expandIgnorePattern(pattern));
    }
  }

  const globbyFs = await pruneDirectoryReads(rootDir, ignorePatterns, gitInfoExclude?.fs);
  return { config, adjustedIgnorePatterns, ignoreFilePatterns, deferredIgnorePatterns, gitInfoExclude, globbyFs };
};

/**
 * Creates base globby options with common ignore patterns.
 * Returns options that can be extended with specific settings like onlyFiles or onlyDirectories.
 */
const createBaseGlobbyOptions = (
  rootDir: string,
  config: RepomixConfigMerged,
  ignorePatterns: string[],
  ignoreFilePatterns: string[],
  globbyFs: GlobbyOptions['fs'],
): Omit<GlobbyOptions, 'onlyFiles' | 'onlyDirectories'> => ({
  cwd: rootDir,
  ignore: ignorePatterns,
  gitignore: config.ignore.useGitignore,
  ignoreFiles: ignoreFilePatterns,
  absolute: false,
  dot: true,
  followSymbolicLinks: false,
  ...(globbyFs && { fs: globbyFs }),
});

export const getIgnoreFilePatterns = async (config: RepomixConfigMerged): Promise<string[]> => {
  const ignoreFilePatterns: string[] = [];

  // Note: When ignore files are found in nested directories, files in deeper
  // directories have higher priority, following the behavior of ripgrep and fd.
  // For example, `src/.ignore` patterns override `./.ignore` patterns.
  //
  // Multiple ignore files in the same directory (.gitignore, .ignore, .repomixignore)
  // are all merged together. The order in this array does not affect priority.
  //
  // .gitignore files are handled by globby's gitignore option (not ignoreFiles)
  // to properly respect parent directory .gitignore files, matching Git's behavior.
  //
  // These ignore files apply whether or not customPatterns is defined in the config.

  if (config.ignore.useDotIgnore) {
    ignoreFilePatterns.push('**/.ignore');
  }

  ignoreFilePatterns.push('**/.repomixignore');

  return ignoreFilePatterns;
};

/**
 * Ignore patterns for the output file (and its split parts), already in POSIX glob form.
 * They may contain glob escapes, so they must not go through backslash normalization.
 */
const getOutputIgnorePatterns = (rootDir: string, config: RepomixConfigMerged): string[] => {
  if (!config.output.filePath) {
    return [];
  }
  const patterns: string[] = [];
  const absoluteOutputPath = path.resolve(config.cwd, config.output.filePath);
  // Normalize to POSIX separators: globby matches ignore patterns against
  // forward-slash paths, so a nested output path (e.g. `docs/out.xml`) would
  // stay as `docs\out.xml` on Windows and fail to self-ignore the output file.
  const relativeToTargetPath = toPosixPath(path.relative(rootDir, absoluteOutputPath));

  // The output path is a literal file name, not a glob: unescaped, `out(1).xml` or
  // `notes{a,b}.xml` would not ignore the previous output, and `[R]EADME.md` would ignore
  // README.md instead.
  patterns.push(escapeGlobLiteralPath(relativeToTargetPath));

  if (config.output.splitOutput) {
    const extension = path.posix.extname(relativeToTargetPath);
    const outputBasePath = extension ? relativeToTargetPath.slice(0, -extension.length) : relativeToTargetPath;
    // Part numbers start at 1 with no zero padding (buildSplitOutputFilePath), so names
    // such as `out.0.xml` or `out.01.xml` are user files and must stay packed.
    // The base and extension are literal text, like the output path itself. They are escaped
    // as one path, with a NUL standing in for the part number, because some escapes depend on
    // the whole pattern (a backtick needs a group when the pattern has braces anywhere).
    const splitOutputPattern = escapeGlobLiteralPath(`${outputBasePath}.\0${extension}`).replace('\0', '[1-9]*([0-9])');
    patterns.push(splitOutputPattern);
  }
  return patterns;
};

export const getIgnorePatterns = async (rootDir: string, config: RepomixConfigMerged): Promise<string[]> => {
  const ignorePatterns = new Set<string>();
  const absoluteInclude = config.include.some(path.isAbsolute);

  // Add default ignore patterns
  if (config.ignore.useDefaultPatterns) {
    logger.trace('Adding default ignore patterns');
    // Escape the root as a directory, leaving the glob in the final segment intact.
    const prefix = absoluteInclude ? escapeGlobLiteralPath(rootPrefix(rootDir)) : '';
    for (const pattern of defaultIgnoreList) {
      ignorePatterns.add(pattern);
      // Fast-glob tests absolute includes against the full path. Plain names and
      // globs apply only at the root, unlike the same patterns in custom ignores.
      if (prefix && !pattern.includes('/')) {
        ignorePatterns.add(prefix + pattern);
      }
    }
  }

  // Add repomix output file
  for (const pattern of getOutputIgnorePatterns(rootDir, config)) {
    logger.trace('Adding output file to ignore patterns:', pattern);
    ignorePatterns.add(pattern);
  }

  // Add custom ignore patterns
  const { customPatterns } = config.ignore;
  logger.trace('Adding custom ignore patterns:', customPatterns);
  const orderedCount = countOrderedPatterns(config);
  let hasExclusion = false;
  for (const [index, pattern] of customPatterns.entries()) {
    if (isNegatedIgnorePattern(pattern)) {
      if (!hasExclusion) {
        warnNegatedIgnorePatternOnce(pattern);
      }
      continue;
    }
    hasExclusion = true;
    // fast-glob also matches absolute paths itself
    if (hasLoosePipe(pattern) || (path.isAbsolute(pattern) && !coversRoot(pattern, rootDir))) {
      ignorePatterns.add(pattern);
    }
    if (index >= orderedCount && !hasLoosePipe(pattern)) {
      for (const glob of toIgnoreGlobs(pattern)) {
        // For absolute includes, only keep the contents globs for pruning reads.
        if (!absoluteInclude || glob.endsWith('/**')) {
          ignorePatterns.add(glob);
        }
      }
    }
  }

  return Array.from(ignorePatterns);
};

/**
 * Lists all directories in the given root directory, respecting ignore patterns.
 * This function does not apply include patterns - it returns the full directory set subject to ignore rules.
 *
 * @param rootDir The root directory to scan
 * @param inputConfig The merged configuration
 * @returns Array of directory paths relative to rootDir
 */
export const listDirectories = async (
  rootDir: string,
  inputConfig: RepomixConfigMerged,
  deps: FileSearchDeps = defaultFileSearchDeps,
): Promise<string[]> => {
  const { config, adjustedIgnorePatterns, ignoreFilePatterns, globbyFs } = await prepareIgnoreContext(
    rootDir,
    inputConfig,
    deps,
  );

  const directories = await deps.globby(['**/*'], {
    ...createBaseGlobbyOptions(rootDir, config, adjustedIgnorePatterns, ignoreFilePatterns, globbyFs),
    onlyDirectories: true,
  });

  return sortPaths(filterOrderedDirectories(rootDir, directories, config));
};

/**
 * Lists all files in the given root directory, respecting ignore patterns.
 * This function does not apply include patterns - it returns the full file set subject to ignore rules.
 *
 * @param rootDir The root directory to scan
 * @param inputConfig The merged configuration
 * @returns Array of file paths relative to rootDir
 */
export const listFiles = async (
  rootDir: string,
  inputConfig: RepomixConfigMerged,
  deps: FileSearchDeps = defaultFileSearchDeps,
): Promise<string[]> => {
  const { config, adjustedIgnorePatterns, ignoreFilePatterns, deferredIgnorePatterns, gitInfoExclude, globbyFs } =
    await prepareIgnoreContext(rootDir, inputConfig, deps);

  const files = await deps.globby(['**/*'], {
    ...createBaseGlobbyOptions(rootDir, config, adjustedIgnorePatterns, ignoreFilePatterns, globbyFs),
    onlyFiles: true,
  });

  return sortPaths(filterDeferredIgnoredFiles(rootDir, files, deferredIgnorePatterns, gitInfoExclude, config));
};
