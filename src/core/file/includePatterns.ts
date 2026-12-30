import path from 'node:path';
import { isPathWithin, toPosixPath } from '../../shared/pathUtils.js';

const asGlob = (pattern: string, paths = path) =>
  paths.sep === '\\' && !pattern.includes('/') ? toPosixPath(pattern) : pattern;

const literalBase = (pattern: string, root = '') => {
  // A glob character in the shared root prefix is part of its literal name.
  let start = 0;
  while (start < root.length && root[start] === pattern[start]) start++;
  const index = pattern.slice(start).search(/[\\*?{]/);
  return index === -1 ? pattern : pattern.slice(0, pattern.lastIndexOf('/', start + index) + 1);
};

export const relativeOutsideInclude = (root: string, pattern: string, paths = path): string => {
  if (!paths.isAbsolute(pattern) || isPathWithin(root, pattern, paths)) return pattern;

  // Windows cannot cross drive letters or UNC shares with a parent traversal.
  const volume = (value: string) => paths.parse(paths.resolve(value)).root.toLowerCase();
  if (volume(root) !== volume(pattern)) return pattern;

  // path.relative would collapse wildcard/.. and drop the trailing slash of **/.
  const glob = asGlob(pattern, paths);
  const base = literalBase(glob, paths.resolve(root).split(paths.sep).join('/'));
  const relative = paths.relative(root, base).split(paths.sep).join('/');
  return [relative, glob.slice(base.length)].filter(Boolean).join('/');
};

// Fast-glob can merge a relative search and an absolute search into a single
// walk below the root. A leading ../ gives the outside search its own base.
export const includesForRoot = async (
  root: string,
  include: string[],
  realpath: (file: string) => Promise<string>,
): Promise<string[]> => {
  if (!include.some(path.isAbsolute)) return include;
  const realRoot = await realpath(root).catch(() => root);
  const patterns = await Promise.all(
    include.map(async (pattern) => {
      const relative = relativeOutsideInclude(root, pattern);
      if (relative === pattern || isPathWithin(realRoot, pattern)) return pattern;
      // A different spelling of the root (e.g. /tmp on macOS) is still inside.
      const base = literalBase(asGlob(pattern));
      const resolved = await realpath(base).catch(() => base);
      return isPathWithin(realRoot, resolved) ? pattern : relative;
    }),
  );
  // After a relative positive globby strips one slash from negations. Also
  // pass a literal absolute prefix so a parent glob can still exclude both
  // searches. A leading glob like !/** is always anchored at the search root.
  const first = patterns.findIndex((pattern, i) => pattern !== include[i]);
  if (first < 0) return patterns;
  return patterns.flatMap((pattern, i) =>
    i > first && pattern.startsWith('!/') && literalBase(pattern) !== '!/'
      ? [pattern, `!/${pattern.slice(1)}`]
      : [pattern],
  );
};
