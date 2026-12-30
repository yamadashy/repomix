import * as fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import { sortPaths } from '../../../src/core/file/filePathSort.js';
import { generateTreeString } from '../../../src/core/file/fileTreeGenerate.js';

// Segments are drawn mostly from a small pool so that paths share directories and the
// comparator has to walk deep. Everything is NFC and has no leading or trailing space.
// Expected orders are never hardcoded: localeCompare depends on the ICU build, so the
// properties only compare sortPaths against its own rules and against the tree.
const segmentPool = [
  'a',
  'b',
  'A',
  'B',
  'src',
  'Src',
  'lib',
  'index.ts',
  'index.js',
  'a.ts',
  '_x',
  '-y',
  '.hidden',
  '10',
  '2',
  'é',
  'ü',
  'ß',
  'あ',
  'ア',
  '中',
  'file name',
];
const segmentChars = [...'abcABC019._-éあ'];

const segmentArb = fc.oneof(
  { weight: 4, arbitrary: fc.constantFrom(...segmentPool) },
  {
    weight: 2,
    arbitrary: fc.array(fc.constantFrom(...segmentChars), { minLength: 1, maxLength: 4 }).map((cs) => cs.join('')),
  },
);

const segmentsArb = fc.array(segmentArb, { minLength: 1, maxLength: 4 });

// sortPaths accepts both separators (toPosixPath), and empty segments ("a//b").
const anyPathArb = fc
  .array(fc.oneof({ weight: 6, arbitrary: segmentArb }, { weight: 1, arbitrary: fc.constant('') }), {
    minLength: 1,
    maxLength: 4,
  })
  .chain((segs) =>
    fc
      .array(fc.constantFrom('/', '/', '/', '\\'), { minLength: segs.length - 1, maxLength: segs.length - 1 })
      .map((seps) => segs.map((s, i) => (i === 0 ? s : seps[i - 1] + s)).join('')),
  );

const anyPathsArb = fc.array(anyPathArb, { maxLength: 40 });

const splitPath = (p: string): string[] => p.replaceAll('\\', '/').split('/');

const isProperPrefix = (p: string[], q: string[]) => p.length < q.length && p.every((s, i) => s === q[i]);

// The pairwise rule only holds when no path is a proper prefix of another. A file list
// from the filesystem always satisfies this, since a name cannot be both a file and a
// directory. With prefixes the comparator is not transitive: for ["a", "a/a", "10"],
// "a" < "a/a" (shorter first), "a/a" < "10" (directory first), "10" < "a" (localeCompare).
const prefixFreePathsArb = anyPathsArb.map((paths) => {
  const parts = paths.map(splitPath);
  return paths.filter((_, i) => !parts.some((q) => isProperPrefix(parts[i], q)));
});

// Two different strings that localeCompare as equal (e.g. NFC vs NFD spellings) make the
// comparator non-transitive, so no order can satisfy the pairwise rule. Skip such inputs.
const hasLocaleTie = (paths: string[]): boolean => {
  const segments = [...new Set(paths.flatMap(splitPath))];
  for (let i = 0; i < segments.length; i++) {
    for (let j = i + 1; j < segments.length; j++) {
      if (segments[i].localeCompare(segments[j]) === 0) return true;
    }
  }
  return false;
};

// The ordering rule sortPaths documents, checked for one pair (a before b).
const isInOrder = (a: string[], b: string[]): boolean => {
  const n = Math.min(a.length, b.length);
  for (let k = 0; k < n; k++) {
    if (a[k] !== b[k]) {
      const aIsFile = k === a.length - 1;
      const bIsFile = k === b.length - 1;
      if (aIsFile !== bIsFile) return bIsFile; // directory before file
      return a[k].localeCompare(b[k]) <= 0;
    }
  }
  return a.length <= b.length;
};

// Distinct file paths where no path is a directory of another, so every path is a
// tree leaf. Duplicates and prefixes are dropped after generation.
const treeFilesArb = fc.array(segmentsArb, { maxLength: 40 }).map((lists) => {
  const unique = [...new Map(lists.map((segs) => [segs.join('/'), segs])).values()];
  return unique.filter((p) => !unique.some((q) => isProperPrefix(p, q))).map((segs) => segs.join('/'));
});

// Rebuild file paths from generateTreeString output in display order. Each level is
// indented by two spaces and directories end with "/".
const filesInTreeOrder = (tree: string): string[] => {
  const stack: string[] = [];
  const files: string[] = [];
  for (const line of tree.split('\n')) {
    if (line === '') continue;
    const name = line.trimStart();
    const depth = (line.length - name.length) / 2;
    stack.length = depth;
    if (name.endsWith('/')) {
      stack.push(name.slice(0, -1));
    } else {
      files.push([...stack, name].join('/'));
    }
  }
  return files;
};

describe('sortPaths (property)', () => {
  test('output is a permutation of the input', async () => {
    await fc.assert(
      fc.property(anyPathsArb, (input) => {
        const output = sortPaths([...input]);
        expect([...output].sort()).toEqual([...input].sort());
      }),
    );
  });

  test('every pair follows the rule: directories before files, then localeCompare, then shorter first', async () => {
    await fc.assert(
      fc.property(prefixFreePathsArb, (input) => {
        fc.pre(!hasLocaleTie(input));
        const output = sortPaths(input).map(splitPath);
        for (let i = 0; i < output.length; i++) {
          for (let j = i + 1; j < output.length; j++) {
            if (!isInOrder(output[i], output[j])) {
              throw new Error(`out of order: ${output[i].join('/')} before ${output[j].join('/')}`);
            }
          }
        }
      }),
    );
  });

  test('generateTreeString lists files in the same order as sortPaths', async () => {
    await fc.assert(
      fc.property(treeFilesArb, (files) => {
        fc.pre(!hasLocaleTie(files));
        expect(filesInTreeOrder(generateTreeString(files))).toEqual(sortPaths(files));
      }),
    );
  });
});
