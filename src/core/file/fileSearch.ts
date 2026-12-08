import type { Stats } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { type Options as GlobbyOptions, type GlobEntry, globby } from 'globby';
import { minimatch } from 'minimatch';
import type { RepomixConfigMerged } from '../../config/configSchema.js';
import { defaultIgnoreList } from '../../config/defaultIgnore.js';
import { mapWithConcurrency } from '../../shared/asyncMap.js';
import { RepomixError } from '../../shared/errorHandle.js';
import { logger } from '../../shared/logger.js';
import { toPosixPath } from '../../shared/pathUtils.js';
import { redactUrl } from '../../shared/urlRedact.js';
import { sortPaths } from './filePathSort.js';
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
    `Negated ignore pattern "${pattern}" is not supported yet and was skipped. See https://github.com/yamadashy/repomix/issues/400`,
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

/**
 * Normalizes glob patterns by removing trailing slashes and ensuring consistent directory pattern handling.
 * Makes "**\/folder", "**\/folder/", and "**\/folder/**\/*" behave identically.
 *
 * @param pattern The glob pattern to normalize
 * @returns The normalized pattern
 */
export const normalizeGlobPattern = (pattern: string): string => {
  // Remove trailing slash but preserve patterns that end with "**/"
  if (pattern.endsWith('/') && !pattern.endsWith('**/')) {
    return pattern.slice(0, -1);
  }

  // Convert **/folder to **/folder/** for consistent ignore pattern behavior
  if (pattern.startsWith('**/') && !pattern.includes('/**')) {
    return `${pattern}/**`;
  }

  return pattern;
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
  const normalized = normalizeGlobPattern(pattern);
  const lastSegment = pattern.slice(pattern.lastIndexOf('/') + 1);
  if (normalized === `${pattern}/**` && /[*?[{]/.test(lastSegment)) {
    return [pattern, normalized];
  }
  return [normalized];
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

const filterDeferredIgnoredFiles = (filePaths: string[], deferredIgnorePatterns: string[]): string[] => {
  if (deferredIgnorePatterns.length === 0) {
    return filePaths;
  }
  return filePaths.filter((filePath) => {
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
  config: RepomixConfigMerged,
  explicitFiles?: string[],
  confineToBaseDir = false,
  deps: FileSearchDeps = defaultFileSearchDeps,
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
    const { adjustedIgnorePatterns, ignoreFilePatterns, deferredIgnorePatterns } = await prepareIgnoreContext(
      rootDir,
      config,
      deps,
    );

    logger.trace('Ignore patterns:', adjustedIgnorePatterns);
    logger.trace('Ignore file patterns:', ignoreFilePatterns);
    logger.trace('Deferred ignore patterns:', deferredIgnorePatterns);

    // Start with configured include patterns
    let includePatterns = config.include.map((pattern) => escapeGlobPattern(pattern));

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

    // If no include patterns at all, default to all files
    if (includePatterns.length === 0) {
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
      const entries: GlobEntry[] = await deps
        .globby(includePatterns, {
          ...createBaseGlobbyOptions(rootDir, config, adjustedIgnorePatterns, ignoreFilePatterns),
          onlyFiles: false,
          objectMode: true,
        })
        .catch(handleGlobbyError);

      const files: string[] = [];
      const directories: string[] = [];
      for (const entry of entries) {
        if (entry.dirent.isFile()) {
          files.push(entry.path);
        } else if (entry.dirent.isDirectory()) {
          directories.push(entry.path);
        }
      }
      filePaths = filterDeferredIgnoredFiles(files, deferredIgnorePatterns);

      const globbyElapsedTime = Date.now() - globbyStartTime;
      logger.debug(
        `[globby] Completed in ${globbyElapsedTime}ms, found ${filePaths.length} files and ${directories.length} directories`,
      );

      const filterStartTime = Date.now();
      emptyDirPaths = await findEmptyDirectories(rootDir, directories, deps);
      const filterTime = Date.now() - filterStartTime;
      logger.debug(`[empty dirs] Filtered to ${emptyDirPaths.length} empty directories in ${filterTime}ms`);
    } else {
      filePaths = filterDeferredIgnoredFiles(
        await deps
          .globby(includePatterns, {
            ...createBaseGlobbyOptions(rootDir, config, adjustedIgnorePatterns, ignoreFilePatterns),
            onlyFiles: true,
          })
          .catch(handleGlobbyError),
        deferredIgnorePatterns,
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

export const parseIgnoreContent = (content: string): string[] => {
  if (!content) return [];

  return content.split('\n').reduce<string[]>((acc, line) => {
    const trimmedLine = line.trim();
    if (trimmedLine && !trimmedLine.startsWith('#')) {
      acc.push(trimmedLine);
    }
    return acc;
  }, []);
};

// Git matches an exclude pattern that has no slash in it against names at any depth,
// whereas globby matches a bare pattern only at the top level of `cwd`. Without this,
// `secret.txt` in .git/info/exclude leaves `sub/secret.txt` packed, even though the
// identical pattern in .gitignore is respected at depth by globby's gitignore support.
// Negations are skipped by the caller and never reach here.
export const gitExcludePatternToGlob = (pattern: string): string => {
  // A leading or inner slash anchors the pattern to the repository root. The exclude
  // file is only read from `rootDir/.git`, so that root is globby's base: an inner-slash
  // pattern already matches as-is, and a leading slash only needs dropping.
  if (pattern.startsWith('/')) {
    return pattern.slice(1);
  }

  const name = pattern.endsWith('/') ? pattern.slice(0, -1) : pattern;

  return name.includes('/') ? pattern : `**/${pattern}`;
};

/**
 * Prepares ignore context including patterns and file patterns with git worktree handling.
 * This logic is shared across searchFiles, listDirectories, and listFiles.
 *
 * @param rootDir The root directory to search
 * @param config The merged configuration
 * @returns Object containing adjusted ignore patterns and ignore file patterns
 */
const prepareIgnoreContext = async (
  rootDir: string,
  config: RepomixConfigMerged,
  deps: FileSearchDeps,
): Promise<{ adjustedIgnorePatterns: string[]; ignoreFilePatterns: string[]; deferredIgnorePatterns: string[] }> => {
  const [ignorePatterns, ignoreFilePatterns] = await Promise.all([
    getIgnorePatterns(rootDir, config, deps),
    getIgnoreFilePatterns(config),
  ]);

  // Keep ignore-control files visible to globby so their rules are loaded, then filter them from final file lists.
  // Deferred patterns are kept in canonical POSIX form, except the output patterns: they are
  // POSIX already, and their glob escapes (`out\(1\)/.gitignore`) are not separators.
  const outputPatterns = new Set(getOutputIgnorePatterns(rootDir, config));
  const deferredIgnorePatterns: string[] = [];
  const globbyIgnorePatterns: string[] = [];
  for (const pattern of ignorePatterns) {
    if (isIgnoreControlFilePattern(pattern)) {
      deferredIgnorePatterns.push(outputPatterns.has(pattern) ? pattern : toPosixIgnorePattern(pattern));
    } else {
      globbyIgnorePatterns.push(pattern);
    }
  }

  // Normalize ignore patterns to handle trailing slashes consistently
  const normalizedIgnorePatterns = globbyIgnorePatterns.flatMap(expandIgnorePattern);

  // Check if .git is a worktree reference
  const gitPath = path.join(rootDir, '.git');
  const isWorktree = await isGitWorktreeRef(gitPath, deps);

  // Modify ignore patterns for git worktree
  const adjustedIgnorePatterns = [...normalizedIgnorePatterns];
  if (isWorktree) {
    // Remove '.git/**' pattern and add '.git' to ignore the reference file
    const gitIndex = adjustedIgnorePatterns.indexOf('.git/**');
    if (gitIndex !== -1) {
      adjustedIgnorePatterns.splice(gitIndex, 1);
      adjustedIgnorePatterns.push('.git');
    }
  }

  return { adjustedIgnorePatterns, ignoreFilePatterns, deferredIgnorePatterns };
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
): Omit<GlobbyOptions, 'onlyFiles' | 'onlyDirectories'> => ({
  cwd: rootDir,
  ignore: ignorePatterns,
  gitignore: config.ignore.useGitignore,
  ignoreFiles: ignoreFilePatterns,
  absolute: false,
  dot: true,
  followSymbolicLinks: false,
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

export const getIgnorePatterns = async (
  rootDir: string,
  config: RepomixConfigMerged,
  deps: Pick<FileSearchDeps, 'readFile'> = defaultFileSearchDeps,
): Promise<string[]> => {
  const ignorePatterns = new Set<string>();

  // Add default ignore patterns
  if (config.ignore.useDefaultPatterns) {
    logger.trace('Adding default ignore patterns');
    for (const pattern of defaultIgnoreList) {
      ignorePatterns.add(pattern);
    }
  }

  // Add repomix output file
  for (const pattern of getOutputIgnorePatterns(rootDir, config)) {
    logger.trace('Adding output file to ignore patterns:', pattern);
    ignorePatterns.add(pattern);
  }

  // Add custom ignore patterns
  if (config.ignore.customPatterns) {
    logger.trace('Adding custom ignore patterns:', config.ignore.customPatterns);
    for (const pattern of config.ignore.customPatterns) {
      // fast-glob does not treat a leading `!` in its ignore list as re-inclusion and would
      // exclude the matching files instead. Skip negations until proper support lands (#400).
      if (isNegatedIgnorePattern(pattern)) {
        warnNegatedIgnorePatternOnce(pattern);
        continue;
      }
      ignorePatterns.add(pattern);
    }
  }

  // Add patterns from .git/info/exclude if useGitignore is enabled
  if (config.ignore.useGitignore) {
    // Read .git/info/exclude file
    const excludeFilePath = path.join(rootDir, '.git', 'info', 'exclude');
    try {
      const excludeFileContent = await deps.readFile(excludeFilePath, 'utf8');
      const excludePatterns = parseIgnoreContent(excludeFileContent);

      for (const pattern of excludePatterns) {
        // Skipped for the same reason as custom negations above. Git has no extglob, so
        // every leading `!` here is a negation, `!(...)` included.
        if (pattern.startsWith('!')) {
          warnNegatedIgnorePatternOnce(pattern);
          continue;
        }
        ignorePatterns.add(gitExcludePatternToGlob(pattern));
      }
    } catch (error) {
      // File might not exist or might not be accessible, which is fine
      logger.trace('Could not read .git/info/exclude file:', error instanceof Error ? error.message : String(error));
    }
  }

  return Array.from(ignorePatterns);
};

/**
 * Lists all directories in the given root directory, respecting ignore patterns.
 * This function does not apply include patterns - it returns the full directory set subject to ignore rules.
 *
 * @param rootDir The root directory to scan
 * @param config The merged configuration
 * @returns Array of directory paths relative to rootDir
 */
export const listDirectories = async (
  rootDir: string,
  config: RepomixConfigMerged,
  deps: FileSearchDeps = defaultFileSearchDeps,
): Promise<string[]> => {
  const { adjustedIgnorePatterns, ignoreFilePatterns } = await prepareIgnoreContext(rootDir, config, deps);

  const directories = await deps.globby(['**/*'], {
    ...createBaseGlobbyOptions(rootDir, config, adjustedIgnorePatterns, ignoreFilePatterns),
    onlyDirectories: true,
  });

  return sortPaths(directories);
};

/**
 * Lists all files in the given root directory, respecting ignore patterns.
 * This function does not apply include patterns - it returns the full file set subject to ignore rules.
 *
 * @param rootDir The root directory to scan
 * @param config The merged configuration
 * @returns Array of file paths relative to rootDir
 */
export const listFiles = async (
  rootDir: string,
  config: RepomixConfigMerged,
  deps: FileSearchDeps = defaultFileSearchDeps,
): Promise<string[]> => {
  const { adjustedIgnorePatterns, ignoreFilePatterns, deferredIgnorePatterns } = await prepareIgnoreContext(
    rootDir,
    config,
    deps,
  );

  const files = await deps.globby(['**/*'], {
    ...createBaseGlobbyOptions(rootDir, config, adjustedIgnorePatterns, ignoreFilePatterns),
    onlyFiles: true,
  });

  return sortPaths(filterDeferredIgnoredFiles(files, deferredIgnorePatterns));
};
