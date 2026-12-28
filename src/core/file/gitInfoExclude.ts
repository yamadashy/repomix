import type { Stats } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { Options as GlobbyOptions } from 'globby';

export interface GitInfoExclude {
  /** File system for globby that reads the exclude rules as the first lines of the root .gitignore. */
  fs: NonNullable<GlobbyOptions['fs']>;
  /** False for the root .gitignore in globby's results when only that file system has it. */
  isOnDisk: (filePath: string) => boolean;
}

const statOrUndefined = (filePath: string): Promise<Stats | undefined> => fs.stat(filePath).catch(() => undefined);
// Reading a named pipe would wait forever, so only regular files are opened
const readOrUndefined = async (filePath: string): Promise<string | undefined> =>
  (await statOrUndefined(filePath))?.isFile() ? fs.readFile(filePath, 'utf8').catch(() => undefined) : undefined;

// The nearest directory with a `.git` entry, which is how globby finds the repository too.
const findGitRoot = async (directory: string): Promise<string | undefined> => {
  const stats = await statOrUndefined(path.join(directory, '.git'));
  if (stats?.isDirectory() || stats?.isFile()) {
    return directory;
  }
  const parent = path.dirname(directory);
  return parent === directory ? undefined : findGitRoot(parent);
};

// Worktrees and submodules have a `.git` file that points to the real directory, and a worktree
// shares info/exclude with the main checkout through `commondir`.
const resolveGitDirectory = async (gitRoot: string): Promise<string> => {
  const gitPath = path.join(gitRoot, '.git');
  const reference = await readOrUndefined(gitPath);
  if (!reference?.startsWith('gitdir:')) {
    return gitPath;
  }
  const gitDirectory = path.resolve(gitRoot, reference.slice('gitdir:'.length).trim());
  const commonDirectory = await readOrUndefined(path.join(gitDirectory, 'commondir'));
  return path.resolve(gitDirectory, commonDirectory?.trim() ?? '');
};

/**
 * Makes globby apply `.git/info/exclude`, which it does not read itself.
 *
 * Git reads that file relative to the repository root and gives it less precedence than any
 * .gitignore, so its lines are put in front of the root .gitignore. globby then parses, orders and
 * prunes with them like any other rule, including `!` lines.
 *
 * @param confineToRootDir Only use `rootDir/.git/info/exclude` itself, for callers that do not trust
 *   `rootDir`. A `.git` file or a symbolic link could name any path on the machine.
 * @returns undefined when there is no repository or no exclude rule, so globby uses the real file system
 */
export const loadGitInfoExclude = async (
  rootDir: string,
  confineToRootDir = false,
): Promise<GitInfoExclude | undefined> => {
  const realRootDir = await fs.realpath(rootDir).catch(() => undefined);
  const gitRoot = realRootDir && (confineToRootDir ? realRootDir : await findGitRoot(realRootDir));
  if (!gitRoot) {
    return undefined;
  }

  const gitDirectory = confineToRootDir ? path.join(gitRoot, '.git') : await resolveGitDirectory(gitRoot);
  const excludePath = path.join(gitDirectory, 'info', 'exclude');
  if (confineToRootDir && (await fs.realpath(excludePath).catch(() => undefined)) !== excludePath) {
    return undefined;
  }
  const excludeContent = await readOrUndefined(excludePath);
  // `git init` creates the file with comments only
  if (!excludeContent?.split('\n').some((line) => line.trim() && !line.startsWith('#'))) {
    return undefined;
  }

  const gitignorePath = path.join(gitRoot, '.gitignore');
  // Neither Git nor globby follows a symbolic link here
  const hasGitignore = await fs.lstat(gitignorePath).then(
    (stats) => stats.isFile(),
    () => false,
  );
  const isRootGitignore = (filePath: string): boolean => path.resolve(filePath) === gitignorePath;

  return {
    fs: {
      promises: {
        lstat: (filePath) => (isRootGitignore(filePath) && !hasGitignore ? fs.stat(excludePath) : fs.lstat(filePath)),
        readFile: async (filePath, encoding) => {
          if (!isRootGitignore(filePath)) {
            return fs.readFile(filePath, encoding);
          }
          const gitignoreContent = hasGitignore ? await fs.readFile(filePath, encoding) : '';
          // A byte order mark is only dropped at the start of a file
          return `${excludeContent}\n${gitignoreContent.replace(/^\uFEFF/, '')}`;
        },
      },
    },
    // A `../` result starts at `rootDir` as given, which can be a symbolic link
    isOnDisk: (filePath) =>
      hasGitignore || ![rootDir, realRootDir].some((base) => isRootGitignore(path.resolve(base, filePath))),
  };
};
