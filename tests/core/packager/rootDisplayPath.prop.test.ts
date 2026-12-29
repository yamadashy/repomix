import path from 'node:path';
import * as fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import { buildFileDisplayPath, buildRootLabels } from '../../../src/core/packager/rootDisplayPath.js';

// Absolute paths from a resolved virtual base keep the test deterministic and cross-platform.
const base = path.resolve('virtual-root-for-rootDisplayPath-prop-test');
const cwd = path.join(base, 'work');

// A tiny alphabet so roots and files often share names, nest, or look like suffixed labels.
const segmentArb = fc
  .oneof(
    { weight: 4, arbitrary: fc.constantFrom('pkg', 'sub', 'pkg-2') },
    { weight: 1, arbitrary: fc.string({ unit: 'grapheme', minLength: 1, maxLength: 3 }) },
  )
  // Separators and `:` (a Windows drive marker) would change the path structure.
  .filter((segment) => segment !== '.' && segment !== '..' && !/[/\\:]/.test(segment));
const segmentsArb = fc.array(segmentArb, { minLength: 1, maxLength: 2 });
// Roots inside cwd, outside cwd, or cwd itself.
const rootDirArb = fc.oneof(
  segmentsArb.map((segments) => path.join(cwd, ...segments)),
  segmentsArb.map((segments) => path.join(base, 'outside', ...segments)),
  fc.constant(cwd),
);
const filePathArb = segmentsArb.map((segments) => segments.join('/'));

describe('buildRootLabels (property)', () => {
  test('distinct (root, file) pairs never share a target-relative display path', async () => {
    await fc.assert(
      fc.property(
        fc.uniqueArray(rootDirArb, { minLength: 2, maxLength: 4 }),
        fc.uniqueArray(filePathArb, { maxLength: 8 }),
        (rootDirs, filePaths) => {
          const labels = buildRootLabels(rootDirs, cwd);
          const owners = new Map<string, string>();
          // Every file path is tried in every root.
          for (const [rootIndex, filePath] of rootDirs.flatMap((_, index) =>
            filePaths.map((p) => [index, p] as const),
          )) {
            const displayPath = buildFileDisplayPath({
              rootDir: rootDirs[rootIndex],
              filePath,
              cwd,
              filePathStyle: 'target-relative',
              rootLabel: labels[rootIndex],
            });
            const owner = `${rootIndex}:${filePath}`;
            expect(owners.get(displayPath) ?? owner).toBe(owner);
            owners.set(displayPath, owner);
          }
        },
      ),
    );
  });
});
