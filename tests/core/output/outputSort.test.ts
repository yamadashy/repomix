import fs from 'node:fs/promises';
import path from 'node:path';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import type { ProcessedFile } from '../../../src/core/file/fileTypes.js';
import { sortOutputFiles } from '../../../src/core/output/outputSort.js';
import { createTempDir } from '../../testing/tempDir.js';
import { createMockConfig } from '../../testing/testUtils.js';

describe('outputSort', () => {
  const sep = path.sep;

  // sortOutputFiles only consults git when `<cwd>/.git` exists, so run against a
  // real temp directory that contains an empty `.git` folder. outputSort caches git
  // results per cwd, so a fresh directory per test also keeps those caches isolated.
  let repoDir: string;

  beforeEach(async () => {
    repoDir = await createTempDir('repomix-output-sort-');
    await fs.mkdir(path.join(repoDir, '.git'));
  });

  describe('sort by git changes', () => {
    let mockConfig: ReturnType<typeof createMockConfig>;

    beforeEach(() => {
      mockConfig = createMockConfig({
        output: {
          git: {
            sortByChanges: true,
            sortByChangesMaxCommits: 150,
          },
        },
        cwd: repoDir,
      });
    });

    test('should sort files by git change count', async () => {
      const input: ProcessedFile[] = [
        { path: `src${sep}utils${sep}file1.ts`, content: 'content1' },
        { path: `src${sep}utils${sep}file2.ts`, content: 'content2' },
        { path: `src${sep}utils${sep}file3.ts`, content: 'content3' },
      ];

      const mockGetFileChangeCount = vi.fn().mockResolvedValue({
        [`src${sep}utils${sep}file1.ts`]: 5,
        [`src${sep}utils${sep}file2.ts`]: 10,
        [`src${sep}utils${sep}file3.ts`]: 2,
      });

      const mockIsGitInstalled = vi.fn().mockResolvedValue(true);

      const expected = [
        { path: `src${sep}utils${sep}file3.ts`, content: 'content3' }, // 2 changes
        { path: `src${sep}utils${sep}file1.ts`, content: 'content1' }, // 5 changes
        { path: `src${sep}utils${sep}file2.ts`, content: 'content2' }, // 10 changes
      ];

      expect(
        await sortOutputFiles(input, mockConfig, {
          getFileChangeCount: mockGetFileChangeCount,
          isGitInstalled: mockIsGitInstalled,
        }),
      ).toEqual(expected);

      expect(mockGetFileChangeCount).toHaveBeenCalledWith(expect.any(String), 150);
      expect(mockIsGitInstalled).toHaveBeenCalled();
    });

    test('should treat files named after Object.prototype members as unchanged', async () => {
      const input: ProcessedFile[] = [
        { path: 'a.ts', content: '' },
        { path: 'constructor', content: '' },
        { path: 'b.ts', content: '' },
      ];

      // A plain object, as an injected getFileChangeCount may return, inherits `constructor`.
      const result = await sortOutputFiles(input, mockConfig, {
        getFileChangeCount: vi.fn().mockResolvedValue({ 'a.ts': 1 }),
        isGitInstalled: vi.fn().mockResolvedValue(true),
      });

      expect(result.map((file) => file.path)).toEqual(['constructor', 'b.ts', 'a.ts']);
    });

    test('should return original order when git is not installed', async () => {
      const input: ProcessedFile[] = [
        { path: `src${sep}utils${sep}file1.ts`, content: 'content1' },
        { path: `src${sep}utils${sep}file2.ts`, content: 'content2' },
      ];

      const mockGetFileChangeCount = vi.fn();
      const mockIsGitInstalled = vi.fn().mockResolvedValue(false);

      const result = await sortOutputFiles(input, mockConfig, {
        getFileChangeCount: mockGetFileChangeCount,
        isGitInstalled: mockIsGitInstalled,
      });

      expect(result).toEqual(input);
      expect(mockGetFileChangeCount).not.toHaveBeenCalled();
    });

    test('should return original order when git command fails', async () => {
      const input: ProcessedFile[] = [
        { path: `src${sep}utils${sep}file1.ts`, content: 'content1' },
        { path: `src${sep}utils${sep}file2.ts`, content: 'content2' },
      ];

      const mockGetFileChangeCount = vi.fn().mockRejectedValue(new Error('git command failed'));
      const mockIsGitInstalled = vi.fn().mockResolvedValue(true);

      const result = await sortOutputFiles(input, mockConfig, {
        getFileChangeCount: mockGetFileChangeCount,
        isGitInstalled: mockIsGitInstalled,
      });

      expect(result).toEqual(input);
    });

    test('should return original order when git sort is disabled', async () => {
      const input: ProcessedFile[] = [
        { path: `src${sep}utils${sep}file1.ts`, content: 'content1' },
        { path: `src${sep}utils${sep}file2.ts`, content: 'content2' },
      ];

      const config = createMockConfig({
        output: {
          git: {
            sortByChanges: false,
          },
        },
        cwd: '/test',
      });

      const mockGetFileChangeCount = vi.fn();
      const mockIsGitInstalled = vi.fn();

      const result = await sortOutputFiles(input, config, {
        getFileChangeCount: mockGetFileChangeCount,
        isGitInstalled: mockIsGitInstalled,
      });

      expect(result).toEqual(input);
      expect(mockGetFileChangeCount).not.toHaveBeenCalled();
      expect(mockIsGitInstalled).not.toHaveBeenCalled();
    });

    test('should cache git file change counts for repeated calls', async () => {
      const input1: ProcessedFile[] = [
        { path: `src${sep}file1.ts`, content: 'content1' },
        { path: `src${sep}file2.ts`, content: 'content2' },
      ];
      const input2: ProcessedFile[] = [{ path: `src${sep}file3.ts`, content: 'content3' }];

      const mockGetFileChangeCount = vi.fn().mockResolvedValue({
        [`src${sep}file1.ts`]: 5,
        [`src${sep}file2.ts`]: 10,
        [`src${sep}file3.ts`]: 2,
      });
      const mockIsGitInstalled = vi.fn().mockResolvedValue(true);

      // First call - should call getFileChangeCount
      await sortOutputFiles(input1, mockConfig, {
        getFileChangeCount: mockGetFileChangeCount,
        isGitInstalled: mockIsGitInstalled,
      });

      expect(mockGetFileChangeCount).toHaveBeenCalledTimes(1);
      expect(mockIsGitInstalled).toHaveBeenCalledTimes(1);

      // Second call with same config - should use cache
      await sortOutputFiles(input2, mockConfig, {
        getFileChangeCount: mockGetFileChangeCount,
        isGitInstalled: mockIsGitInstalled,
      });

      // getFileChangeCount should NOT be called again (cached)
      expect(mockGetFileChangeCount).toHaveBeenCalledTimes(1);
      // isGitInstalled should also be cached
      expect(mockIsGitInstalled).toHaveBeenCalledTimes(1);
    });
  });
});
