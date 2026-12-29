import { getErrorMessage } from '../../shared/errorHandle.js';
import { logger } from '../../shared/logger.js';
import { execGitLogFilenames, execGitRevParse, execGitVersion } from './gitCommand.js';

export const getFileChangeCount = async (
  directory: string,
  maxCommits = 100,
  deps = {
    execGitLogFilenames,
    isGitRepository,
  },
): Promise<Record<string, number> | null> => {
  try {
    // Older Git ignores safe.bareRepository. Only count changes inside a worktree.
    if (!(await deps.isGitRepository(directory))) return Object.create(null);
    // Missing objects must not count as zero changes.
    const filenames = await deps.execGitLogFilenames(directory, maxCommits);
    if (!filenames) return null;

    // Null prototype: names like `constructor` must not read inherited members.
    const fileChangeCounts: Record<string, number> = Object.create(null);

    for (const filename of filenames) {
      fileChangeCounts[filename] = (fileChangeCounts[filename] || 0) + 1;
    }

    return fileChangeCounts;
  } catch (error) {
    logger.trace('Failed to get file change counts:', getErrorMessage(error));
    return Object.create(null);
  }
};

export const isGitRepository = async (
  directory: string,
  deps = {
    execGitRevParse,
  },
): Promise<boolean> => {
  try {
    return (await deps.execGitRevParse(directory)).trim() === 'true';
  } catch {
    return false;
  }
};

export const isGitInstalled = async (
  deps = {
    execGitVersion,
  },
): Promise<boolean> => {
  try {
    const result = await deps.execGitVersion();
    return !result.includes('error') && result.includes('git version');
  } catch (error) {
    logger.trace('Git is not installed:', getErrorMessage(error));
    return false;
  }
};
