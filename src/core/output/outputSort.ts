import fs from 'node:fs/promises';
import path from 'node:path';
import type { RepomixConfigMerged } from '../../config/configSchema.js';
import { logger } from '../../shared/logger.js';
import type { ProcessedFile } from '../file/fileTypes.js';
import { getFileChangeCount, isGitInstalled } from '../git/gitRepositoryHandle.js';

// Cache for git file change counts to avoid repeated git operations
// Key format: `${cwd}:${maxCommits}`
const fileChangeCountsCache = new Map<string, Record<string, number>>();

// Cache for git availability check per cwd
const gitAvailabilityCache = new Map<string, boolean>();

const buildCacheKey = (cwd: string, maxCommits: number | undefined): string => {
  return `${cwd}:${maxCommits ?? 'default'}`;
};

export interface SortDeps {
  getFileChangeCount: typeof getFileChangeCount;
  isGitInstalled: typeof isGitInstalled;
}

/**
 * Get file change counts from cache or git log.
 * Returns null if git is not available or the command fails.
 */
const getFileChangeCounts = async (
  cwd: string,
  maxCommits: number | undefined,
  deps: SortDeps,
): Promise<Record<string, number> | null> => {
  const cacheKey = buildCacheKey(cwd, maxCommits);

  // Check cache first
  const cached = fileChangeCountsCache.get(cacheKey);
  if (cached) {
    logger.trace('Using cached git file change counts');
    return cached;
  }

  // Check git availability (cached per cwd)
  const gitAvailable = await checkGitAvailability(cwd, deps);
  if (!gitAvailable) {
    return null;
  }

  // Fetch from git log
  try {
    const fileChangeCounts = await deps.getFileChangeCount(cwd, maxCommits);
    fileChangeCountsCache.set(cacheKey, fileChangeCounts);

    logger.trace('Git File change counts max commits:', maxCommits);
    logger.trace('Git File change counts:', fileChangeCounts);

    return fileChangeCounts;
  } catch {
    return null;
  }
};

/**
 * Check if git is available in the given directory.
 * Results are cached per cwd.
 */
const checkGitAvailability = async (cwd: string, deps: SortDeps): Promise<boolean> => {
  const cached = gitAvailabilityCache.get(cwd);
  if (cached !== undefined) {
    return cached;
  }

  // Check if Git is installed
  const gitInstalled = await deps.isGitInstalled();
  if (!gitInstalled) {
    logger.trace('Git is not installed');
    gitAvailabilityCache.set(cwd, false);
    return false;
  }

  // Check if .git directory exists
  const gitFolderPath = path.resolve(cwd, '.git');
  try {
    await fs.access(gitFolderPath);
    gitAvailabilityCache.set(cwd, true);
    return true;
  } catch {
    logger.trace('Git folder not found');
    gitAvailabilityCache.set(cwd, false);
    return false;
  }
};

// Sort files by git change count for output
export const sortOutputFiles = async (
  files: ProcessedFile[],
  config: RepomixConfigMerged,
  deps: SortDeps = {
    getFileChangeCount,
    isGitInstalled,
  },
): Promise<ProcessedFile[]> => {
  if (!config.output.git?.sortByChanges) {
    logger.trace('Git sort is not enabled');
    return files;
  }

  const fileChangeCounts = await getFileChangeCounts(config.cwd, config.output.git?.sortByChangesMaxCommits, deps);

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
  deps: SortDeps = {
    getFileChangeCount,
    isGitInstalled,
  },
): Promise<void> => {
  if (!config.output.git?.sortByChanges) return;
  const maxCommits = config.output.git?.sortByChangesMaxCommits;
  fileChangeCountsCache.delete(buildCacheKey(config.cwd, maxCommits));
  await getFileChangeCounts(config.cwd, maxCommits, deps);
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
