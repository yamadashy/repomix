// fast-check generators for path lists.
import fc from 'fast-check';

// Segments are drawn mostly from a small pool so that paths share directories and the
// comparator has to walk deep, plus random strings for variety. The pool mixes case,
// digits, dots, dashes, underscores and some NFC-composed non-ASCII characters.
const segmentPool = [
  'a', 'b', 'c', 'A', 'B', 'src', 'Src', 'lib', 'index.ts', 'index.js', 'a.ts', 'b.ts',
  '_x', '-y', '.hidden', '10', '2', 'z9', 'é', 'ü', 'ß', 'あ', 'ア', '中', 'file name',
];
const segmentChars = [...'abcABC019._- éüあ'];

export const segmentArb = fc.oneof(
  { weight: 4, arbitrary: fc.constantFrom(...segmentPool) },
  {
    weight: 2,
    arbitrary: fc.array(fc.constantFrom(...segmentChars), { minLength: 1, maxLength: 4 }).map((cs) => cs.join('')),
  },
  // Rare empty segment: models "a//b", a leading "/" or a trailing "/".
  { weight: 1, arbitrary: fc.constant('') },
);

/** A path as a segment list plus the separators used to join it ("/" or "\\"). */
const rawPathArb = fc
  .array(segmentArb, { minLength: 1, maxLength: 4 })
  .chain((segs) =>
    fc
      .array(fc.constantFrom('/', '/', '/', '\\'), { minLength: segs.length - 1, maxLength: segs.length - 1 })
      .map((seps) => ({ segs, seps })),
  );

const joinPath = ({ segs, seps }: { segs: string[]; seps: string[] }): string =>
  segs.map((s, i) => (i === 0 ? s : seps[i - 1] + s)).join('');

const isProperPrefix = (p: string[], q: string[]) => p.length < q.length && p.every((s, i) => s === q[i]);

/** Any list of paths: may contain duplicates and paths that are prefixes of others. */
export const anyPathsArb = fc.array(rawPathArb, { maxLength: 40, size: 'medium' }).map((ps) => ps.map(joinPath));

/** Prefix-free path lists (the precondition of the Lean theorems). We generate freely and
 * then drop every path that is a proper prefix of another one. Duplicates are kept. */
export const prefixFreePathsArb = fc.array(rawPathArb, { maxLength: 40, size: 'medium' }).map((ps) => {
  const segLists = ps.map((p) => p.segs);
  return ps.filter((_, i) => !segLists.some((q) => isProperPrefix(segLists[i], q))).map(joinPath);
});
