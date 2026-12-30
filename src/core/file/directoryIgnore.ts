import nodeFs from 'node:fs';
import path from 'node:path';
import { callbackify } from 'node:util';
import type { FileSystemAdapter, GlobEntry } from 'globby';
import { Minimatch } from 'minimatch';
import { isPathWithin } from '../../shared/pathUtils.js';

type ReadCallback<T> = (error: NodeJS.ErrnoException | null, entries: T[]) => void;
type ReadArgs = [ReadCallback<string>] | [{ withFileTypes: true }, ReadCallback<GlobEntry['dirent']>];

// Fast-glob skips ENOENT for literal paths (lstat) and globs (readdir). A file in place of a directory also cannot match.
const lookupError = (error: NodeJS.ErrnoException | null) =>
  error?.code === 'ENOTDIR' ? { ...error, code: 'ENOENT' } : error;

// A globstar cannot consume `..`. Stand in for each parent segment without exposing
// the names of ancestors above the search root to relative rules.
export const hideParents = (value: string): string => value.replace(/(^|\/)\.\.(?=\/|$)/g, '$1\0');

// fast-glob tests the same bare path for a file and for deciding whether to descend
// into a directory. An ignore glob that spares the file therefore cannot also stop
// the walk. Check the directory at readdir, including globby's search for ignore files.
export const pruneDirectoryReads = async (
  rootDir: string,
  patterns: string[],
  fs: FileSystemAdapter | undefined,
): Promise<FileSystemAdapter> => {
  const directories = patterns
    .filter((pattern) => pattern.endsWith('/**') || pattern.endsWith('/'))
    // Preserve internal `../` segments as fast-glob does.
    .map((pattern) => new Minimatch(pattern, { dot: true, nonegate: true, nocomment: true, optimizationLevel: 0 }));
  // Globby discovers ignore files at the real path, even for a symlinked root.
  const realRoot = directories.length ? await nodeFs.promises.realpath(rootDir).catch(() => rootDir) : rootDir;
  const read: NonNullable<FileSystemAdapter['readdir']> = fs?.readdir ?? nodeFs.readdir;
  const lstat = fs?.lstat ?? (fs?.promises?.lstat ? callbackify(fs.promises.lstat) : nodeFs.lstat);
  return {
    ...fs,
    lstat: (file, done) => lstat(file, (error, stats) => done(lookupError(error), stats)),
    readdir(directory: string, ...args: ReadArgs) {
      const base = realRoot !== rootDir && !isPathWithin(rootDir, directory) ? realRoot : rootDir;
      const relative = path.relative(base, directory).split(path.sep).join('/');
      const absolute = `${directory.split(path.sep).join('/')}/`;
      const candidate = `${relative}/`;
      const outside = relative.startsWith('../') ? hideParents(candidate) : undefined;
      const ignored =
        relative &&
        directories.some((matcher) => {
          if (path.isAbsolute(matcher.pattern)) return matcher.match(absolute);
          return matcher.match(outside && matcher.pattern.startsWith('**/') ? outside : candidate);
        });
      if (ignored) {
        const done = args.length === 1 ? args[0] : args[1];
        queueMicrotask(() => done(null, []));
      } else if (args.length === 1) {
        read(directory, (error, entries) => args[0](lookupError(error), entries));
      } else {
        read(directory, args[0], (error, entries) => args[1](lookupError(error), entries));
      }
    },
  };
};
