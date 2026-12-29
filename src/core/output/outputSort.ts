import type { RepomixConfigMerged } from '../../config/configSchema.js';
import { logger } from '../../shared/logger.js';
import type { ProcessedFile } from '../file/fileTypes.js';
import { getFileChangeCount, isGitInstalled } from '../git/gitRepositoryHandle.js';
import { buildFileDisplayPath, buildRootLabels, usesRootLabels } from '../packager/rootDisplayPath.js';

// Cache for git file change counts to avoid repeated git operations.
// Counts are keyed by path relative to the root directory.
// Key format: `${rootDir}:${maxCommits}`
const fileChangeCountsCache = new Map<string, Record<string, number>>();

// The latest git log read started per cache key. A read that finishes after a
// newer one started must not replace the newer counts in the cache.
const latestFetchByCacheKey = new Map<string, symbol>();

// Cache for the git installation check per root directory
const gitAvailabilityCache = new Map<string, boolean>();

const buildCacheKey = (rootDir: string, maxCommits: number | undefined): string => {
  return `${rootDir}:${maxCommits ?? 'default'}`;
};

export interface SortDeps {
  getFileChangeCount: typeof getFileChangeCount;
  isGitInstalled: typeof isGitInstalled;
}

/**
 * Get file change counts from cache or git log.
 * Returns null only for missing objects in a partial clone.
 */
const getFileChangeCounts = async (
  rootDir: string,
  maxCommits: number | undefined,
  deps: SortDeps,
): Promise<Record<string, number> | null> => {
  const cacheKey = buildCacheKey(rootDir, maxCommits);

  // Check cache first
  const cached = fileChangeCountsCache.get(cacheKey);
  if (cached) {
    logger.trace('Using cached git file change counts');
    return cached;
  }

  // Check git availability (cached per root directory)
  const gitAvailable = await checkGitAvailability(rootDir, deps);
  if (!gitAvailable) {
    return Object.create(null);
  }

  // Fetch from git log
  const fetchToken = Symbol(cacheKey);
  latestFetchByCacheKey.set(cacheKey, fetchToken);
  try {
    const fileChangeCounts = await deps.getFileChangeCount(rootDir, maxCommits);
    if (fileChangeCounts && latestFetchByCacheKey.get(cacheKey) === fetchToken) {
      fileChangeCountsCache.set(cacheKey, fileChangeCounts);
    }

    logger.trace('Git File change counts max commits:', maxCommits);
    logger.trace('Git File change counts:', fileChangeCounts);

    return fileChangeCounts;
  } catch {
    return Object.create(null);
  }
};

/**
 * Check if git is installed. Results are cached per root directory.
 * getFileChangeCount checks for a worktree before reading history.
 */
const checkGitAvailability = async (rootDir: string, deps: SortDeps): Promise<boolean> => {
  const cached = gitAvailabilityCache.get(rootDir);
  if (cached !== undefined) {
    return cached;
  }

  const gitInstalled = await deps.isGitInstalled();
  if (!gitInstalled) {
    logger.trace('Git is not installed');
  }
  gitAvailabilityCache.set(rootDir, gitInstalled);
  return gitInstalled;
};

/**
 * Collect the change counts of every root, keyed by the display path the
 * packager gives each file (see buildFileDisplayPath), so the counts match
 * ProcessedFile.path for any filePathStyle and any number of roots.
 */
const getDisplayPathChangeCounts = async (
  rootDirs: string[],
  config: RepomixConfigMerged,
  deps: SortDeps,
): Promise<Record<string, number> | null> => {
  const maxCommits = config.output.git?.sortByChangesMaxCommits;
  const countsByRoot = await Promise.all(rootDirs.map((rootDir) => getFileChangeCounts(rootDir, maxCommits, deps)));
  if (countsByRoot.some((counts) => counts === null)) {
    return null;
  }

  const filePathStyle = config.output.filePathStyle;
  const rootLabels =
    usesRootLabels(filePathStyle) && rootDirs.length > 1 ? buildRootLabels(rootDirs, config.cwd) : undefined;

  // Null prototype: names like `constructor` must not read inherited members.
  const displayPathCounts: Record<string, number> = Object.create(null);
  countsByRoot.forEach((counts, index) => {
    if (!counts) return;
    for (const [filePath, count] of Object.entries(counts)) {
      const displayPath = buildFileDisplayPath({
        rootDir: rootDirs[index],
        filePath,
        cwd: config.cwd,
        filePathStyle,
        rootLabel: rootLabels?.[index],
      });
      displayPathCounts[displayPath] = count;
    }
  });
  return displayPathCounts;
};

// Sort files by git change count for output
export const sortOutputFiles = async (
  files: ProcessedFile[],
  config: RepomixConfigMerged,
  rootDirs: string[],
  deps: SortDeps = {
    getFileChangeCount,
    isGitInstalled,
  },
): Promise<ProcessedFile[]> => {
  if (!config.output.git?.sortByChanges) {
    logger.trace('Git sort is not enabled');
    return files;
  }

  const fileChangeCounts = await getDisplayPathChangeCounts(rootDirs, config, deps);

  if (!fileChangeCounts) {
    return files;
  }

  return sortFilesByChangeCounts(files, fileChangeCounts);
};

/**
 * Pre-fetch git file change counts so that a later `sortOutputFiles` call
 * hits the in-memory cache instead of spawning git subprocesses on the
 * critical path.
 *
 * The packager calls this once at the start of every pack, so it always reads
 * git log afresh. Otherwise a long-lived process (the MCP server, library use)
 * would keep sorting by the counts from its first pack after new commits.
 */
export const prefetchSortData = async (
  config: RepomixConfigMerged,
  rootDirs: string[],
  deps: SortDeps = {
    getFileChangeCount,
    isGitInstalled,
  },
): Promise<boolean> => {
  if (!config.output.git?.sortByChanges) return false;
  const maxCommits = config.output.git?.sortByChangesMaxCommits;
  const counts = await Promise.all(
    rootDirs.map((rootDir) => {
      fileChangeCountsCache.delete(buildCacheKey(rootDir, maxCommits));
      return getFileChangeCounts(rootDir, maxCommits, deps);
    }),
  );
  return counts.every((entry) => entry !== null);
};

const sortFilesByChangeCounts = (files: ProcessedFile[], fileChangeCounts: Record<string, number>): ProcessedFile[] => {
  // Sort files by change count (files with more changes go to the bottom)
  return [...files].sort((a, b) => {
    // Own keys only: the counts may come from an injected plain object.
    const countA = Object.hasOwn(fileChangeCounts, a.path) ? fileChangeCounts[a.path] : 0;
    const countB = Object.hasOwn(fileChangeCounts, b.path) ? fileChangeCounts[b.path] : 0;
    return countA - countB;
  });
};
