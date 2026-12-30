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

export const relativeInclude = (root: string, pattern: string, paths = path): string => {
  if (!paths.isAbsolute(pattern)) return pattern;

  // Windows cannot cross drive letters or UNC shares with a parent traversal.
  const volume = (value: string) => paths.parse(paths.resolve(value)).root.toLowerCase();
  if (volume(root) !== volume(pattern)) return pattern;

  // path.relative would collapse wildcard/.. and drop the trailing slash of **/.
  const glob = asGlob(pattern, paths);
  const prefix = paths.resolve(root).split(paths.sep).join('/').replace(/\/?$/, '/');
  const within = paths.sep === '\\' ? glob.toLowerCase().startsWith(prefix.toLowerCase()) : glob.startsWith(prefix);
  const base = within ? prefix : literalBase(glob, prefix);
  // A parent search can also reach files inside the root. Keep their absolute
  // paths so root-relative ignore rules still apply to them.
  const relative = paths.relative(root, base).split(paths.sep).join('/');
  if (relative && isPathWithin(base, root, paths)) return pattern;
  const result = [relative, glob.slice(base.length)].filter(Boolean).join('/');
  // A leading ! in the file name must not become a negation.
  return result.startsWith('!') ? `./\\${result}` : result || '.';
};

// Resolve spelling before assigning a pattern to a root. Relative patterns
// apply to every root, absolute patterns to the deepest containing root.
export const includesForRoot = async (
  root: string,
  include: string[],
  realpath: (file: string) => Promise<string>,
  roots = [root],
): Promise<string[]> => {
  const globs = include.map((pattern) => asGlob(pattern.replace(/^!/, '')));
  if (!globs.some(path.isAbsolute)) return include;

  const resolve = (file: string) => realpath(file).catch(() => file);
  const candidates = await Promise.all(roots.map(async (dir) => ({ dir, real: await resolve(dir) })));
  candidates.sort((a, b) => b.real.length - a.real.length);
  const owner = (glob: string) => candidates.find(({ dir }) => isPathWithin(dir, glob));

  // Keep links inside a root in their original spelling. For aliases of the
  // root or a parent, use the same prefix for positives and exclusions.
  const aliases = new Map<string, string>();
  await Promise.all(
    globs.map(async (glob) => {
      if (!path.isAbsolute(glob) || owner(glob)) return;
      const base =
        candidates.find(({ real }) => isPathWithin(real, glob))?.real ??
        literalBase(glob, path.resolve(root).split(path.sep).join('/'));
      const resolved = await resolve(base);
      const match = candidates.find(({ real }) => isPathWithin(real, resolved) || isPathWithin(resolved, real));
      if (!match) return;
      const target = path.resolve(match.dir, path.relative(match.real, resolved));
      if (target !== path.resolve(base) && (await resolve(target)) === resolved) {
        aliases.set(base.split(path.sep).join('/').replace(/\/$/, ''), target.split(path.sep).join('/'));
      }
    }),
  );

  const patterns = globs.flatMap((glob, index) => {
    if (!path.isAbsolute(glob)) return [include[index]];
    for (const [alias, target] of aliases) {
      if (glob === alias || glob.startsWith(`${alias}/`)) {
        glob = target + glob.slice(alias.length);
        break;
      }
    }
    // Keep exclusions absolute. !/root/**/*.ts must not exclude sibling files.
    if (include[index].startsWith('!')) return [`!${glob}`];
    return (owner(glob)?.dir ?? roots[0]) === root ? [relativeInclude(root, glob)] : [];
  });
  // Globby expands a list of only exclusions to all files.
  const positive = (pattern: string) => !pattern.startsWith('!');
  return include.some(positive) && !patterns.some(positive) ? [] : patterns;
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
  if (groups.size === 0) groups.add(''); // Only exclusions imply a search from the root.
  if (groups.size === 1 && !patterns.some((pattern) => pattern.startsWith('!/'))) return search(patterns);

  const results = await Promise.all(
    Array.from(groups, (base) => {
      const group = patterns.filter((_, i) => bases[i] === undefined || bases[i] === base);
      if (base === '/') return search(group);
      // Globby strips one slash from negations in relative searches, including the implicit one.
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
