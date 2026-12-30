import nodeFs from 'node:fs';
import path from 'node:path';
import type { FileSystemAdapter, GlobEntry } from 'globby';
import { Minimatch } from 'minimatch';
import { isPathWithin } from '../../shared/pathUtils.js';

type ReadCallback<T> = (error: NodeJS.ErrnoException | null, entries: T[]) => void;
type ReadArgs = [ReadCallback<string>] | [{ withFileTypes: true }, ReadCallback<GlobEntry['dirent']>];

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
): Promise<FileSystemAdapter | undefined> => {
  const directories = patterns
    .filter((pattern) => pattern.endsWith('/**') || pattern.endsWith('/'))
    // Preserve internal `../` segments as fast-glob does.
    .map((pattern) => new Minimatch(pattern, { dot: true, nonegate: true, nocomment: true, optimizationLevel: 0 }));
  if (directories.length === 0) {
    return fs;
  }

  // Globby discovers ignore files at the real path, even for a symlinked root.
  const realRoot = await nodeFs.promises.realpath(rootDir).catch(() => rootDir);
  const read: NonNullable<FileSystemAdapter['readdir']> = fs?.readdir ?? nodeFs.readdir;
  return {
    ...fs,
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
        read(directory, args[0]);
      } else {
        read(directory, args[0], args[1]);
      }
    },
  };
};
