import { describe, expect, it } from 'vitest';
import { generateOutput } from '../../../src/core/output/outputGenerate.js';
import {
  buildOutputSplitGroups,
  buildSplitOutputFilePath,
  generateSplitOutputParts,
  getRootEntry,
  subdivideSplitGroup,
} from '../../../src/core/output/outputSplit.js';
import { createMockConfig as createMergedConfig } from '../../testing/testUtils.js';

describe('outputSplit', () => {
  describe('getRootEntry', () => {
    it('returns the top-level folder for nested paths', () => {
      expect(getRootEntry('src/a.ts')).toBe('src');
      expect(getRootEntry('src/nested/b.ts')).toBe('src');
    });

    it('returns the file itself for root files', () => {
      expect(getRootEntry('README.md')).toBe('README.md');
    });

    it('handles edge cases: empty string and paths with leading separators', () => {
      // Empty string returns empty string (fallback to normalized)
      expect(getRootEntry('')).toBe('');

      // Path with leading separator - first element is empty, so returns normalized path
      expect(getRootEntry('/absolute/path.ts')).toBe('/absolute/path.ts');

      // Just a separator
      expect(getRootEntry('/')).toBe('/');
    });
  });

  describe('buildOutputSplitGroups', () => {
    it('groups by root entry and does not split within a folder', () => {
      const processedFiles = [
        { path: 'src/a.ts', content: 'a' },
        { path: 'src/b.ts', content: 'b' },
        { path: 'README.md', content: 'readme' },
      ];
      const allFilePaths = ['src/a.ts', 'src/b.ts', 'README.md', 'src/ignored.txt'];

      const groups = buildOutputSplitGroups(processedFiles, allFilePaths);

      const readme = groups.find((g) => g.rootEntry === 'README.md');
      const src = groups.find((g) => g.rootEntry === 'src');

      expect(readme?.processedFiles.map((f) => f.path)).toEqual(['README.md']);
      expect(src?.processedFiles.map((f) => f.path).sort()).toEqual(['src/a.ts', 'src/b.ts']);
      expect(src?.allFilePaths.sort()).toEqual(['src/a.ts', 'src/b.ts', 'src/ignored.txt']);
    });
  });

  describe('subdivideSplitGroup', () => {
    it('splits a root-entry group one directory level deeper', () => {
      const group = {
        rootEntry: 'src',
        processedFiles: [
          { path: 'src/a.ts', content: 'a' },
          { path: 'src/sub/b.ts', content: 'b' },
          { path: 'src/sub/c.ts', content: 'c' },
        ],
        allFilePaths: ['src/a.ts', 'src/sub/b.ts', 'src/sub/c.ts', 'src/sub/ignored.txt'],
      };

      const children = subdivideSplitGroup(group);

      expect(children?.map((c) => c.rootEntry)).toEqual(['src/a.ts', 'src/sub']);
      const sub = children?.find((c) => c.rootEntry === 'src/sub');
      expect(sub?.processedFiles.map((f) => f.path).sort()).toEqual(['src/sub/b.ts', 'src/sub/c.ts']);
      expect(sub?.allFilePaths.sort()).toEqual(['src/sub/b.ts', 'src/sub/c.ts', 'src/sub/ignored.txt']);
    });

    it('returns null for a single indivisible file', () => {
      expect(
        subdivideSplitGroup({
          rootEntry: 'README.md',
          processedFiles: [{ path: 'README.md', content: 'readme' }],
          allFilePaths: ['README.md'],
        }),
      ).toBeNull();

      expect(
        subdivideSplitGroup({
          rootEntry: 'src/large.ts',
          processedFiles: [{ path: 'src/large.ts', content: 'large' }],
          allFilePaths: ['src/large.ts'],
        }),
      ).toBeNull();
    });
  });

  describe('buildSplitOutputFilePath', () => {
    it('inserts part index before extension', () => {
      expect(buildSplitOutputFilePath('repomix-output.xml', 1)).toBe('repomix-output.1.xml');
      expect(buildSplitOutputFilePath('out.tar.xml', 2)).toBe('out.tar.2.xml');
    });

    it('appends part index when no extension exists', () => {
      expect(buildSplitOutputFilePath('output', 3)).toBe('output.3');
    });
  });

  describe('generateSplitOutputParts', () => {
    const createMockConfig = () =>
      ({
        output: {
          filePath: 'repomix-output.xml',
          git: {
            includeDiffs: false,
            includeLogs: false,
          },
        },
      }) as Parameters<typeof generateSplitOutputParts>[0]['baseConfig'];

    const createMockDeps = (outputSize: number) => ({
      generateOutput: async () => 'x'.repeat(outputSize),
    });

    const getDirectoryTree = (content: string): string => {
      const match = content.match(/Directory Structure\n=+\n([\s\S]*?)\n\n=+\nFiles/);
      expect(match).not.toBeNull();
      return match?.[1].trim() ?? '';
    };

    it('scopes each part directory tree to the files in that part', async () => {
      const processedFiles = ['a/file.txt', 'b/file.txt', 'c/file.txt'].map((filePath, index) => ({
        path: filePath,
        content: String.fromCharCode(65 + index).repeat(2000),
      }));
      const allFilePaths = processedFiles.map((file) => file.path);
      const baseConfig = createMergedConfig({
        output: {
          filePath: 'repomix-output.txt',
          style: 'plain',
          git: { sortByChanges: false, includeDiffs: false, includeLogs: false },
        },
      });

      const result = await generateSplitOutputParts({
        rootDirs: ['/repo'],
        baseConfig,
        processedFiles,
        allFilePaths,
        maxBytesPerPart: 5000,
        gitDiffResult: undefined,
        gitLogResult: undefined,
        progressCallback: () => {},
        filePathsByRoot: [{ rootLabel: 'repo', files: allFilePaths }],
        deps: { generateOutput },
      });

      expect(result).toHaveLength(3);
      expect(result.map((part) => getDirectoryTree(part.content))).toEqual([
        'a/\n  file.txt',
        'b/\n  file.txt',
        'c/\n  file.txt',
      ]);
    });

    it('preserves multi-root labels while scoping split directory trees', async () => {
      const processedFiles = ['root-a/file.txt', 'root-b/file.txt'].map((filePath, index) => ({
        path: filePath,
        content: String.fromCharCode(65 + index).repeat(2000),
      }));
      const allFilePaths = processedFiles.map((file) => file.path);
      const baseConfig = createMergedConfig({
        output: {
          filePath: 'repomix-output.txt',
          style: 'plain',
          git: { sortByChanges: false, includeDiffs: false, includeLogs: false },
        },
      });

      const result = await generateSplitOutputParts({
        rootDirs: ['/root-a', '/root-b'],
        baseConfig,
        processedFiles,
        allFilePaths,
        maxBytesPerPart: 5000,
        gitDiffResult: undefined,
        gitLogResult: undefined,
        progressCallback: () => {},
        filePathsByRoot: [
          { rootLabel: 'root-a', files: ['file.txt'] },
          { rootLabel: 'root-b', files: ['file.txt'] },
        ],
        deps: { generateOutput },
      });

      expect(result).toHaveLength(2);
      expect(result.map((part) => getDirectoryTree(part.content))).toEqual([
        '[root-a]/\n  file.txt',
        '[root-b]/\n  file.txt',
      ]);
    });

    it('throws error when a single indivisible file exceeds maxBytesPerPart', async () => {
      // A lone file cannot be split across parts, so once subdivision bottoms out at it the
      // output still cannot be produced.
      const processedFiles = [{ path: 'src/large.ts', content: 'large content' }];
      const allFilePaths = ['src/large.ts'];

      await expect(
        generateSplitOutputParts({
          rootDirs: ['/test'],
          baseConfig: createMockConfig(),
          processedFiles,
          allFilePaths,
          maxBytesPerPart: 10, // Very small limit
          gitDiffResult: undefined,
          gitLogResult: undefined,
          progressCallback: () => {},
          deps: createMockDeps(100), // Output larger than limit
        }),
      ).rejects.toThrow(/exceeds max size/);
    });

    it('subdivides a single oversized root entry into multiple parts instead of throwing', async () => {
      // All files live under one root entry 'src', so the whole group is far larger than the
      // limit. Previously this threw "root entry 'src' exceeds max size" (issue #1134); now the
      // group is split one level deeper until each part fits.
      const processedFiles = [
        { path: 'src/a.ts', content: 'a' },
        { path: 'src/b.ts', content: 'b' },
        { path: 'src/sub/c.ts', content: 'c' },
        { path: 'src/sub/d.ts', content: 'd' },
      ];
      const allFilePaths = processedFiles.map((f) => f.path);

      // Size grows with the number of processed files in the chunk, so one file fits but the
      // full 'src' group does not.
      const mockGenerateOutput = async (_rootDirs: string[], _config: unknown, files: Array<{ path: string }>) =>
        'x'.repeat(30 + files.length * 50);

      const result = await generateSplitOutputParts({
        rootDirs: ['/test'],
        baseConfig: createMockConfig(),
        processedFiles,
        allFilePaths,
        maxBytesPerPart: 100, // fits one file (80), not two (130)
        gitDiffResult: undefined,
        gitLogResult: undefined,
        progressCallback: () => {},
        deps: { generateOutput: mockGenerateOutput as ReturnType<typeof createMockDeps>['generateOutput'] },
      });

      expect(result.length).toBeGreaterThan(1);
      for (const part of result) {
        expect(part.byteLength).toBeLessThanOrEqual(100);
      }

      // Every file is covered exactly once across all parts, none dropped or duplicated.
      const packedFiles = result.flatMap((p) => p.groups.flatMap((g) => g.processedFiles.map((f) => f.path)));
      expect(packedFiles.sort()).toEqual(['src/a.ts', 'src/b.ts', 'src/sub/c.ts', 'src/sub/d.ts']);
    });

    it('throws error for invalid maxBytesPerPart', async () => {
      await expect(
        generateSplitOutputParts({
          rootDirs: ['/test'],
          baseConfig: createMockConfig(),
          processedFiles: [],
          allFilePaths: [],
          maxBytesPerPart: 0,
          gitDiffResult: undefined,
          gitLogResult: undefined,
          progressCallback: () => {},
          deps: createMockDeps(0),
        }),
      ).rejects.toThrow(/Invalid maxBytesPerPart/);

      await expect(
        generateSplitOutputParts({
          rootDirs: ['/test'],
          baseConfig: createMockConfig(),
          processedFiles: [],
          allFilePaths: [],
          maxBytesPerPart: -1,
          gitDiffResult: undefined,
          gitLogResult: undefined,
          progressCallback: () => {},
          deps: createMockDeps(0),
        }),
      ).rejects.toThrow(/Invalid maxBytesPerPart/);
    });

    it('returns empty array when no files provided', async () => {
      const result = await generateSplitOutputParts({
        rootDirs: ['/test'],
        baseConfig: createMockConfig(),
        processedFiles: [],
        allFilePaths: [],
        maxBytesPerPart: 1000,
        gitDiffResult: undefined,
        gitLogResult: undefined,
        progressCallback: () => {},
        deps: createMockDeps(0),
      });

      expect(result).toEqual([]);
    });

    it('successfully splits output into multiple parts when content exceeds limit', async () => {
      // Create files in different root entries
      const processedFiles = [
        { path: 'src/a.ts', content: 'source a' },
        { path: 'src/b.ts', content: 'source b' },
        { path: 'tests/test.ts', content: 'test content' },
        { path: 'docs/readme.md', content: 'documentation' },
      ];
      const allFilePaths = ['src/a.ts', 'src/b.ts', 'tests/test.ts', 'docs/readme.md'];

      // Mock that returns different sizes based on number of groups
      // Each group adds ~50 bytes, so 2 groups = ~100 bytes
      const mockGenerateOutput = async (_rootDirs: string[], _config: unknown, files: Array<{ path: string }>) => {
        // Generate output proportional to number of files + some base overhead
        const baseSize = 30;
        const perFileSize = 40;
        return 'x'.repeat(baseSize + files.length * perFileSize);
      };

      const result = await generateSplitOutputParts({
        rootDirs: ['/test'],
        baseConfig: createMockConfig(),
        processedFiles,
        allFilePaths,
        maxBytesPerPart: 120, // Force split after ~2 files worth
        gitDiffResult: undefined,
        gitLogResult: undefined,
        progressCallback: () => {},
        deps: { generateOutput: mockGenerateOutput as ReturnType<typeof createMockDeps>['generateOutput'] },
      });

      // Root entries are sorted (docs, src, tests); each pair would exceed 120 bytes, so each lands in its own part.
      // Sizes follow the mock: 30 + 40 * fileCount.
      expect(
        result.map((part) => ({
          index: part.index,
          filePath: part.filePath,
          content: part.content,
          byteLength: part.byteLength,
          rootEntries: part.groups.map((g) => g.rootEntry),
        })),
      ).toEqual([
        { index: 1, filePath: 'repomix-output.1.xml', content: 'x'.repeat(70), byteLength: 70, rootEntries: ['docs'] },
        { index: 2, filePath: 'repomix-output.2.xml', content: 'x'.repeat(110), byteLength: 110, rootEntries: ['src'] },
        { index: 3, filePath: 'repomix-output.3.xml', content: 'x'.repeat(70), byteLength: 70, rootEntries: ['tests'] },
      ]);

      // All groups should be distributed across parts (no duplicates)
      const allGroupRootEntries = result.flatMap((p) => p.groups.map((g) => g.rootEntry));
      const uniqueRootEntries = [...new Set(allGroupRootEntries)];
      expect(allGroupRootEntries.length).toBe(uniqueRootEntries.length);

      // Should cover all root entries: docs, src, tests
      expect(uniqueRootEntries.sort()).toEqual(['docs', 'src', 'tests']);
    });

    it('fills space in earlier parts without repeating git data or leaving gaps in part numbers', async () => {
      const processedFiles = ['aaaaa', 'bbbbbbbbb', 'cccc', 'dddddddd'].map((content) => ({
        path: content[0],
        content,
      }));
      const result = await generateSplitOutputParts({
        rootDirs: ['/repo'],
        baseConfig: createMockConfig(),
        processedFiles,
        allFilePaths: processedFiles.map((file) => file.path),
        maxBytesPerPart: 10,
        gitDiffResult: { workTreeDiffContent: '+', stagedDiffContent: '' },
        gitLogResult: undefined,
        progressCallback: () => {},
        deps: {
          generateOutput: async (_roots, _config, files, _paths, diff) =>
            (diff?.workTreeDiffContent ?? '') + files.map((file) => file.content).join(''),
        },
      });

      expect(result.map(({ index, filePath, content, byteLength }) => [index, filePath, content, byteLength])).toEqual([
        [1, 'repomix-output.1.xml', '+aaaaacccc', 10],
        [2, 'repomix-output.2.xml', 'bbbbbbbbb', 9],
        [3, 'repomix-output.3.xml', 'dddddddd', 8],
      ]);
    });

    it('includes git diff/log only in first part', async () => {
      const processedFiles = [
        { path: 'src/a.ts', content: 'source a' },
        { path: 'tests/test.ts', content: 'test content' },
      ];
      const allFilePaths = ['src/a.ts', 'tests/test.ts'];

      const gitDiffResult = { workTreeDiffContent: 'diff content', stagedDiffContent: '' };
      const gitLogResult = { logContent: 'log content', commits: [] };

      // Track what gitDiffResult/gitLogResult were passed for each call
      const callArgs: Array<{
        partIndex: number;
        gitDiffResult: unknown;
        gitLogResult: unknown;
      }> = [];

      const mockGenerateOutput = async (
        _rootDirs: string[],
        config: { output: { git?: { includeDiffs?: boolean; includeLogs?: boolean } } },
        files: Array<{ path: string }>,
        _allFilePaths: string[],
        passedGitDiffResult: unknown,
        passedGitLogResult: unknown,
      ) => {
        // Determine part index based on config (part 1 has includeDiffs/includeLogs true)
        const isFirstPart = config.output.git?.includeDiffs !== false;
        callArgs.push({
          partIndex: isFirstPart ? 1 : callArgs.filter((c) => !c.gitDiffResult).length + 2,
          gitDiffResult: passedGitDiffResult,
          gitLogResult: passedGitLogResult,
        });

        // Return size that forces split
        return 'x'.repeat(100 + files.length * 50);
      };

      await generateSplitOutputParts({
        rootDirs: ['/test'],
        baseConfig: {
          ...createMockConfig(),
          output: {
            ...createMockConfig().output,
            git: {
              includeDiffs: true,
              includeLogs: true,
            },
          },
        } as Parameters<typeof generateSplitOutputParts>[0]['baseConfig'],
        processedFiles,
        allFilePaths,
        maxBytesPerPart: 150, // Force split
        gitDiffResult: gitDiffResult as Parameters<typeof generateSplitOutputParts>[0]['gitDiffResult'],
        gitLogResult: gitLogResult as Parameters<typeof generateSplitOutputParts>[0]['gitLogResult'],
        progressCallback: () => {},
        deps: { generateOutput: mockGenerateOutput as ReturnType<typeof createMockDeps>['generateOutput'] },
      });

      // Find calls where git data was passed (should only be for part 1)
      const callsWithGitData = callArgs.filter((c) => c.gitDiffResult !== undefined);
      const callsWithoutGitData = callArgs.filter((c) => c.gitDiffResult === undefined);

      // Part 1 is rendered twice (src alone, then src + tests, which overflows), both with git data
      expect(callsWithGitData).toHaveLength(2);

      // All calls with git data should have the correct values
      for (const call of callsWithGitData) {
        expect(call.gitDiffResult).toEqual(gitDiffResult);
        expect(call.gitLogResult).toEqual(gitLogResult);
      }

      // Part 2 (tests) is rendered once without git data
      expect(callsWithoutGitData).toHaveLength(1);
    });
  });
});
