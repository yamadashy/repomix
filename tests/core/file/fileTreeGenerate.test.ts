import { describe, expect, test } from 'vitest';
import {
  type FilesByRoot,
  generateDisplayTreeString,
  generateTreeString,
  generateTreeStringWithLineCounts,
  generateTreeStringWithRoots,
  generateTreeStringWithRootsAndLineCounts,
} from '../../../src/core/file/fileTreeGenerate.js';

describe('fileTreeGenerate', () => {
  describe('generateTreeString', () => {
    test('generates a flat tree for single directory files', () => {
      const files = ['file1.txt', 'file2.txt', 'subdir/nested.txt'];
      const result = generateTreeString(files);

      expect(result).toContain('file1.txt');
      expect(result).toContain('file2.txt');
      expect(result).toContain('subdir/');
      expect(result).toContain('nested.txt');
    });

    // The public tree helper also accepts Windows paths on a POSIX host.
    test('nests paths independently of the OS separator', () => {
      const files = ['src\\index.ts', 'src\\utils\\helper.ts'];
      const result = generateTreeString(files);

      expect(result).toBe('src/\n  utils/\n    helper.ts\n  index.ts');
    });
  });

  describe('generateTreeStringWithRoots', () => {
    test('returns standard flat tree for single root', () => {
      const filesByRoot: FilesByRoot[] = [{ rootLabel: 'project', files: ['file1.txt', 'file2.txt'] }];

      const result = generateTreeStringWithRoots(filesByRoot);

      // Should not have root label for single root
      expect(result).not.toContain('[project]');
      expect(result).toContain('file1.txt');
      expect(result).toContain('file2.txt');
    });

    test('generates labeled sections for multiple roots', () => {
      const filesByRoot: FilesByRoot[] = [
        { rootLabel: 'cli', files: ['cliRun.ts', 'types.ts'] },
        { rootLabel: 'config', files: ['configLoad.ts', 'configSchema.ts'] },
      ];

      const result = generateTreeStringWithRoots(filesByRoot);

      // Should have root labels
      expect(result).toContain('[cli]/');
      expect(result).toContain('[config]/');

      // Should have files under each label
      expect(result).toContain('cliRun.ts');
      expect(result).toContain('types.ts');
      expect(result).toContain('configLoad.ts');
      expect(result).toContain('configSchema.ts');
    });

    test('generates labeled sections with nested directories', () => {
      const filesByRoot: FilesByRoot[] = [
        { rootLabel: 'src', files: ['index.ts', 'utils/helper.ts', 'utils/format.ts'] },
        { rootLabel: 'tests', files: ['index.test.ts'] },
      ];

      const result = generateTreeStringWithRoots(filesByRoot);

      expect(result).toContain('[src]/');
      expect(result).toContain('[tests]/');
      expect(result).toContain('utils/');
      expect(result).toContain('helper.ts');
    });

    test('skips empty root sections', () => {
      const filesByRoot: FilesByRoot[] = [
        { rootLabel: 'cli', files: ['cliRun.ts'] },
        { rootLabel: 'empty', files: [] },
        { rootLabel: 'config', files: ['configLoad.ts'] },
      ];

      const result = generateTreeStringWithRoots(filesByRoot);

      expect(result).toContain('[cli]/');
      expect(result).not.toContain('[empty]/');
      expect(result).toContain('[config]/');
    });

    test('handles single root falling back to standard behavior', () => {
      const filesByRoot: FilesByRoot[] = [{ rootLabel: 'project', files: ['a.txt', 'b/c.txt'] }];

      const singleRootResult = generateTreeStringWithRoots(filesByRoot);
      const standardResult = generateTreeString(['a.txt', 'b/c.txt']);

      // Should be identical
      expect(singleRootResult).toBe(standardResult);
    });
  });

  describe('generateTreeStringWithRootsAndLineCounts', () => {
    test.each(['', 'app/'])('keeps literal backslashes in file paths with prefix "%s"', (prefix) => {
      const nested = `${prefix}a/b.txt`;
      const literal = `${prefix}a\\b.txt`;
      expect(generateDisplayTreeString([nested, literal])).toContain('a\\b.txt');
      const result = generateTreeStringWithLineCounts([nested, literal], { [nested]: 3, [literal]: 7 });

      expect(result).toContain('b.txt (3 lines)');
      expect(result).toContain('a\\b.txt (7 lines)');
    });

    test('keeps the matching line count under each root label', () => {
      const result = generateTreeStringWithRootsAndLineCounts(
        [
          { rootLabel: 'app', files: ['a\\b.txt'] },
          { rootLabel: 'other', files: ['a\\b.txt'] },
        ],
        { 'app/a\\b.txt': 7, 'other/a\\b.txt': 11 },
      );

      expect(result).toContain('a\\b.txt (7 lines)');
      expect(result).toContain('a\\b.txt (11 lines)');
    });

    test('matches generateTreeStringWithLineCounts for a single root', () => {
      const files = ['src/index.ts', 'README.md'];
      const lineCounts = { 'src/index.ts': 10, 'README.md': 3 };
      const filesByRoot: FilesByRoot[] = [{ rootLabel: 'project', files }];

      expect(generateTreeStringWithRootsAndLineCounts(filesByRoot, lineCounts)).toBe(
        generateTreeStringWithLineCounts(files, lineCounts),
      );
    });

    test('labels each root and looks up line counts by root-prefixed path', () => {
      const filesByRoot: FilesByRoot[] = [
        { rootLabel: 'app', files: ['README.md', 'src/index.ts'] },
        { rootLabel: 'packages/lib', files: ['README.md'] },
      ];
      const lineCounts = { 'app/README.md': 3, 'app/src/index.ts': 10, 'packages/lib/README.md': 7 };

      const result = generateTreeStringWithRootsAndLineCounts(filesByRoot, lineCounts);

      expect(result).toBe(
        [
          '[app]/',
          '  src/',
          '    index.ts (10 lines)',
          '  README.md (3 lines)',
          '',
          '[packages/lib]/',
          '  README.md (7 lines)',
        ].join('\n'),
      );
    });
  });
});
