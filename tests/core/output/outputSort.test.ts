import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { beforeEach, describe, expect, onTestFinished, test, vi } from 'vitest';
import type { ProcessedFile } from '../../../src/core/file/fileTypes.js';
import { prefetchSortData, sortOutputFiles } from '../../../src/core/output/outputSort.js';
import { createTempDir } from '../../testing/tempDir.js';
import { createMockConfig } from '../../testing/testUtils.js';

describe('outputSort', () => {
  // outputSort caches git results per root directory, so a fresh temp directory per
  // test keeps those caches isolated.
  let repoDir: string;

  beforeEach(async () => {
    repoDir = await createTempDir('repomix-output-sort-');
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
        { path: `src/utils/file1.ts`, content: 'content1' },
        { path: `src/utils/file2.ts`, content: 'content2' },
        { path: `src/utils/file3.ts`, content: 'content3' },
      ];

      const mockGetFileChangeCount = vi.fn().mockResolvedValue({
        [`src/utils/file1.ts`]: 5,
        [`src/utils/file2.ts`]: 10,
        [`src/utils/file3.ts`]: 2,
      });

      const mockIsGitInstalled = vi.fn().mockResolvedValue(true);

      const expected = [
        { path: `src/utils/file3.ts`, content: 'content3' }, // 2 changes
        { path: `src/utils/file1.ts`, content: 'content1' }, // 5 changes
        { path: `src/utils/file2.ts`, content: 'content2' }, // 10 changes
      ];

      expect(
        await sortOutputFiles(input, mockConfig, [repoDir], {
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
      const result = await sortOutputFiles(input, mockConfig, [repoDir], {
        getFileChangeCount: vi.fn().mockResolvedValue({ 'a.ts': 1 }),
        isGitInstalled: vi.fn().mockResolvedValue(true),
      });

      expect(result.map((file) => file.path)).toEqual(['constructor', 'b.ts', 'a.ts']);
    });

    test('should return original order when git is not installed', async () => {
      const input: ProcessedFile[] = [
        { path: `src/utils/file1.ts`, content: 'content1' },
        { path: `src/utils/file2.ts`, content: 'content2' },
      ];

      const mockGetFileChangeCount = vi.fn();
      const mockIsGitInstalled = vi.fn().mockResolvedValue(false);

      const result = await sortOutputFiles(input, mockConfig, [repoDir], {
        getFileChangeCount: mockGetFileChangeCount,
        isGitInstalled: mockIsGitInstalled,
      });

      expect(result).toEqual(input);
      expect(mockGetFileChangeCount).not.toHaveBeenCalled();
    });

    test('should return original order when git command fails', async () => {
      const input: ProcessedFile[] = [
        { path: `src/utils/file1.ts`, content: 'content1' },
        { path: `src/utils/file2.ts`, content: 'content2' },
      ];

      const mockGetFileChangeCount = vi.fn().mockRejectedValue(new Error('git command failed'));
      const mockIsGitInstalled = vi.fn().mockResolvedValue(true);

      const result = await sortOutputFiles(input, mockConfig, [repoDir], {
        getFileChangeCount: mockGetFileChangeCount,
        isGitInstalled: mockIsGitInstalled,
      });

      expect(result).toEqual(input);
    });

    test('should return original order when git sort is disabled', async () => {
      const input: ProcessedFile[] = [
        { path: `src/utils/file1.ts`, content: 'content1' },
        { path: `src/utils/file2.ts`, content: 'content2' },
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

      const result = await sortOutputFiles(input, config, [repoDir], {
        getFileChangeCount: mockGetFileChangeCount,
        isGitInstalled: mockIsGitInstalled,
      });

      expect(result).toEqual(input);
      expect(mockGetFileChangeCount).not.toHaveBeenCalled();
      expect(mockIsGitInstalled).not.toHaveBeenCalled();
    });

    test('should cache git file change counts for repeated calls', async () => {
      const input1: ProcessedFile[] = [
        { path: `src/file1.ts`, content: 'content1' },
        { path: `src/file2.ts`, content: 'content2' },
      ];
      const input2: ProcessedFile[] = [{ path: `src/file3.ts`, content: 'content3' }];

      const mockGetFileChangeCount = vi.fn().mockResolvedValue({
        [`src/file1.ts`]: 5,
        [`src/file2.ts`]: 10,
        [`src/file3.ts`]: 2,
      });
      const mockIsGitInstalled = vi.fn().mockResolvedValue(true);

      // First call - should call getFileChangeCount
      await sortOutputFiles(input1, mockConfig, [repoDir], {
        getFileChangeCount: mockGetFileChangeCount,
        isGitInstalled: mockIsGitInstalled,
      });

      expect(mockGetFileChangeCount).toHaveBeenCalledTimes(1);
      expect(mockIsGitInstalled).toHaveBeenCalledTimes(1);

      // Second call with same config - should use cache
      await sortOutputFiles(input2, mockConfig, [repoDir], {
        getFileChangeCount: mockGetFileChangeCount,
        isGitInstalled: mockIsGitInstalled,
      });

      // getFileChangeCount should NOT be called again (cached)
      expect(mockGetFileChangeCount).toHaveBeenCalledTimes(1);
      // isGitInstalled should also be cached
      expect(mockIsGitInstalled).toHaveBeenCalledTimes(1);
    });

    test('should refresh cached change counts when a new pack prefetches them', async () => {
      // A long-lived process (MCP server) packs the same directory again after new commits.
      const input: ProcessedFile[] = [
        { path: `src/a.ts`, content: 'a' },
        { path: `src/b.ts`, content: 'b' },
      ];
      const mockGetFileChangeCount = vi
        .fn()
        .mockResolvedValueOnce({ [`src/a.ts`]: 1, [`src/b.ts`]: 5 })
        .mockResolvedValueOnce({ [`src/a.ts`]: 9, [`src/b.ts`]: 5 });
      const deps = { getFileChangeCount: mockGetFileChangeCount, isGitInstalled: vi.fn().mockResolvedValue(true) };

      await prefetchSortData(mockConfig, [repoDir], deps);
      const first = await sortOutputFiles(input, mockConfig, [repoDir], deps);
      await prefetchSortData(mockConfig, [repoDir], deps);
      const second = await sortOutputFiles(input, mockConfig, [repoDir], deps);

      expect(first.map((file) => file.path)).toEqual([`src/a.ts`, `src/b.ts`]);
      expect(second.map((file) => file.path)).toEqual([`src/b.ts`, `src/a.ts`]);
      expect(mockGetFileChangeCount).toHaveBeenCalledTimes(2);
    });

    test('should keep the newer counts when an older read finishes last', async () => {
      // Two packs of the same root overlap: the first pack's git log read is still
      // running when the second pack starts a fresh read after new commits.
      const input: ProcessedFile[] = [
        { path: 'src/a.ts', content: 'a' },
        { path: 'src/b.ts', content: 'b' },
      ];
      let finishOlderRead: (counts: Record<string, number>) => void = () => {};
      const mockGetFileChangeCount = vi
        .fn()
        .mockImplementationOnce(() => new Promise((resolve) => (finishOlderRead = resolve)))
        .mockResolvedValueOnce({ 'src/a.ts': 9, 'src/b.ts': 5 });
      const deps = { getFileChangeCount: mockGetFileChangeCount, isGitInstalled: vi.fn().mockResolvedValue(true) };

      const olderPrefetch = prefetchSortData(mockConfig, [repoDir], deps);
      await vi.waitFor(() => expect(mockGetFileChangeCount).toHaveBeenCalledTimes(1));
      await prefetchSortData(mockConfig, [repoDir], deps);
      finishOlderRead({ 'src/a.ts': 1, 'src/b.ts': 5 });
      await olderPrefetch;

      const result = await sortOutputFiles(input, mockConfig, [repoDir], deps);

      expect(result.map((file) => file.path)).toEqual(['src/b.ts', 'src/a.ts']);
    });
  });

  describe('display paths', () => {
    // getFileChangeCount returns paths relative to the root it is given (git log
    // --relative). The sort must map them to the display path of each file.
    const sortConfig = (filePathStyle: 'target-relative' | 'cwd-relative') =>
      createMockConfig({ output: { filePathStyle, git: { sortByChanges: true } }, cwd: repoDir });
    const countsByRoot = (counts: Record<string, Record<string, number>>) => ({
      getFileChangeCount: vi.fn(async (rootDir: string) => counts[rootDir] ?? {}),
      isGitInstalled: vi.fn().mockResolvedValue(true),
    });
    const paths = (files: ProcessedFile[]) => files.map((file) => file.path);

    test.skipIf(process.platform === 'win32')('keeps POSIX backslashes distinct from path separators', async () => {
      const input = ['a/b.txt', 'z.txt', 'a\\b.txt'].map((filePath) => ({ path: filePath, content: '' }));
      const deps = countsByRoot({ [repoDir]: { 'a/b.txt': 3, 'a\\b.txt': 1, 'z.txt': 2 } });

      const result = await sortOutputFiles(input, sortConfig('target-relative'), [repoDir], deps);

      expect(paths(result)).toEqual(['a\\b.txt', 'z.txt', 'a/b.txt']);
    });

    test('matches target-relative paths of a subdirectory target', async () => {
      const sub = path.join(repoDir, 'sub');
      const input: ProcessedFile[] = [
        { path: 'a.txt', content: '' },
        { path: 'b.txt', content: '' },
        { path: 'c.txt', content: '' },
      ];
      const deps = countsByRoot({ [sub]: { 'a.txt': 6, 'b.txt': 3, 'c.txt': 1 } });

      const result = await sortOutputFiles(input, sortConfig('target-relative'), [sub], deps);

      expect(paths(result)).toEqual(['c.txt', 'b.txt', 'a.txt']);
      expect(deps.getFileChangeCount).toHaveBeenCalledWith(sub, 100);
    });

    test('matches cwd-relative paths of a subdirectory target', async () => {
      const sub = path.join(repoDir, 'sub');
      const input: ProcessedFile[] = [
        { path: 'sub/a.txt', content: '' },
        { path: 'sub/b.txt', content: '' },
      ];
      const deps = countsByRoot({ [sub]: { 'a.txt': 6, 'b.txt': 3 } });

      const result = await sortOutputFiles(input, sortConfig('cwd-relative'), [sub], deps);

      expect(paths(result)).toEqual(['sub/b.txt', 'sub/a.txt']);
    });

    test('matches labelled paths of multiple target-relative roots', async () => {
      const rootA = path.join(repoDir, 'pkg-a');
      const rootB = path.join(repoDir, 'pkg-b');
      const input: ProcessedFile[] = [
        { path: 'pkg-a/index.ts', content: '' },
        { path: 'pkg-b/index.ts', content: '' },
        { path: 'pkg-b/util.ts', content: '' },
      ];
      const deps = countsByRoot({
        [rootA]: { 'index.ts': 4 },
        [rootB]: { 'index.ts': 1, 'util.ts': 9 },
      });

      const result = await sortOutputFiles(input, sortConfig('target-relative'), [rootA, rootB], deps);

      expect(paths(result)).toEqual(['pkg-b/index.ts', 'pkg-a/index.ts', 'pkg-b/util.ts']);
    });

    test('matches cwd-relative paths of multiple roots', async () => {
      const rootA = path.join(repoDir, 'pkg-a');
      const rootB = path.join(repoDir, 'pkg-b');
      const input: ProcessedFile[] = [
        { path: 'pkg-a/index.ts', content: '' },
        { path: 'pkg-b/index.ts', content: '' },
      ];
      const deps = countsByRoot({ [rootA]: { 'index.ts': 4 }, [rootB]: { 'index.ts': 1 } });

      const result = await sortOutputFiles(input, sortConfig('cwd-relative'), [rootA, rootB], deps);

      expect(paths(result)).toEqual(['pkg-b/index.ts', 'pkg-a/index.ts']);
    });

    test('sorts a subdirectory target by its real git history', async () => {
      // End to end with git: the target is a subdirectory of the repository, and the
      // repository root (cwd) is not one of the roots.
      // Inherited repository-location variables (GIT_DIR, GIT_WORK_TREE, ... as set
      // inside a git hook) would point git, here and in the code under test, at
      // another checkout instead of repoDir.
      for (const name of Object.keys(process.env).filter((key) => key.startsWith('GIT_'))) {
        vi.stubEnv(name, undefined);
      }
      onTestFinished(() => {
        vi.unstubAllEnvs();
      });
      const git = (...args: string[]) => execFileSync('git', ['-C', repoDir, ...args], { stdio: 'pipe' });
      const sub = path.join(repoDir, 'sub');
      await fs.mkdir(sub);
      git('init', '-q');
      git('config', 'user.email', 'a@b.c');
      git('config', 'user.name', 'a');
      git('config', 'commit.gpgsign', 'false');
      const commitTo = async (file: string, times: number) => {
        for (let i = 0; i < times; i++) {
          await fs.appendFile(path.join(sub, file), `${i}\n`);
          git('add', '-A');
          git('commit', '-q', '-m', `${file} ${i}`);
        }
      };
      await commitTo('a.txt', 3);
      await commitTo('b.txt', 1);
      await commitTo('c.txt', 2);
      const input: ProcessedFile[] = [
        { path: 'a.txt', content: '' },
        { path: 'b.txt', content: '' },
        { path: 'c.txt', content: '' },
      ];

      const result = await sortOutputFiles(input, sortConfig('target-relative'), [sub]);

      expect(paths(result)).toEqual(['b.txt', 'c.txt', 'a.txt']);
    });
  });
});
