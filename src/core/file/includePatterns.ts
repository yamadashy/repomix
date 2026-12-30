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
  // A parent search can also reach files inside the root. Keep their absolute
  // paths so root-relative ignore rules still apply to them.
  if (isPathWithin(base, root, paths)) return pattern;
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
  const aliases = new Map<string, string>();
  const patterns = await Promise.all(
    include.map(async (pattern) => {
      const relative = relativeOutsideInclude(root, pattern);
      if (relative === pattern || isPathWithin(realRoot, pattern)) return pattern;
      // A different spelling of the root (e.g. /tmp on macOS) is still inside.
      const base = literalBase(asGlob(pattern), path.resolve(root).split(path.sep).join('/'));
      const resolved = await realpath(base).catch(() => base);
      if (isPathWithin(resolved, realRoot)) {
        // Use the root's spelling for both ignore prefixes and duplicate detection.
        const parent = path.resolve(root, path.relative(realRoot, resolved));
        if ((await realpath(parent).catch(() => parent)) !== resolved) return pattern;
        aliases.set(base.replace(/\/$/, ''), parent.split(path.sep).join('/'));
        return pattern;
      }
      return isPathWithin(realRoot, resolved) ? pattern : relative;
    }),
  );
  if (!aliases.size) return patterns;
  // Use the same spelling for every pattern under a rewritten parent,
  // including negations and later re-inclusions in their original order.
  return include.map((pattern, index) => {
    const glob = asGlob(pattern.replace(/^!/, ''));
    for (const [alias, parent] of aliases) {
      if (glob !== alias && !glob.startsWith(`${alias}/`)) continue;
      const target = parent + glob.slice(alias.length);
      return pattern.startsWith('!') ? `!${target}` : relativeOutsideInclude(root, target);
    }
    return patterns[index];
  });
};

// Globby prefixes **/ exclusions only when all positives share a parent
// prefix. Keep every negation in order in each search, including re-includes.
export const searchByBase = async <T extends string | { path: string }>(
  root: string,
  patterns: string[],
  search: (group: string[]) => Promise<T[]>,
): Promise<T[]> => {
  const bases = patterns.map((pattern) => {
    if (/^!(?!\()/.test(pattern)) return undefined;
    if (path.isAbsolute(pattern)) return '/';
    return pattern.match(/^(?:\.\.(?:\/|$))+/)?.[0].replace(/\/$/, '') ?? '';
  });
  const groups = new Set(bases);
  groups.delete(undefined);
  if (groups.size === 0 || (groups.size === 1 && (groups.has('') || groups.has('/')))) return search(patterns);

  const results = await Promise.all(
    Array.from(groups, (base) => {
      const group = patterns.filter((_, i) => bases[i] === undefined || bases[i] === base);
      if (!base || base === '/') return search(group);
      // Globby strips one slash from negations after a relative positive.
      // Keep absolute exclusions too, including a parent shared by two searches.
      return search(
        group.flatMap((pattern) =>
          pattern.startsWith('!/') && literalBase(pattern) !== '!/' ? [pattern, `!/${pattern.slice(1)}`] : [pattern],
        ),
      );
    }),
  );
  if (results.length === 1) return results[0];
  const unique = new Map<string, T>();
  for (const group of results) {
    for (const entry of group) {
      const key = path.resolve(root, typeof entry === 'string' ? entry : entry.path);
      if (!unique.has(key)) unique.set(key, entry);
    }
  }
  return [...unique.values()];
};
