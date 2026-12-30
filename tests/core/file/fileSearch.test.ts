import type { Stats } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { minimatch } from 'minimatch';
import { beforeEach, describe, expect, type MockedFunction, test, vi } from 'vitest';
import { defaultIgnoreList } from '../../../src/config/defaultIgnore.js';
import {
  escapeGlobPattern,
  expandIgnorePattern,
  getIgnoreFilePatterns,
  getIgnorePatterns,
  listDirectories,
  listFiles,
  normalizeGlobPattern,
  searchFiles,
} from '../../../src/core/file/fileSearch.js';
import { PermissionError } from '../../../src/core/file/permissionCheck.js';
import { RepomixError } from '../../../src/shared/errorHandle.js';
import { toPosixPath } from '../../../src/shared/pathUtils.js';
import { createTempDir } from '../../testing/tempDir.js';
import { createMockConfig, isWindows, writeFixture } from '../../testing/testUtils.js';

type FileSearchDeps = NonNullable<Parameters<typeof searchFiles>[4]>;

const deps = {
  stat: vi.fn<FileSearchDeps['stat']>(),
  readdir: vi.fn<FileSearchDeps['readdir']>(),
  readFile: vi.fn<FileSearchDeps['readFile']>(),
  realpath: vi.fn<FileSearchDeps['realpath']>(),
  // globby is overloaded; MockedFunction keeps the call signatures so deps stays assignable.
  globby: vi.fn() as unknown as MockedFunction<FileSearchDeps['globby']>,
  checkDirectoryPermissions: vi.fn<FileSearchDeps['checkDirectoryPermissions']>(),
};

describe('fileSearch', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    // Default mock for fs.stat to assume directory exists and is a directory
    deps.stat.mockResolvedValue({
      isDirectory: () => true,
      isFile: () => false,
    } as Stats);
    // Default mock for checkDirectoryPermissions
    deps.checkDirectoryPermissions.mockResolvedValue({
      hasAllPermission: true,
      details: { read: true, write: true, execute: true },
    });
    // Default mock for globby
    deps.globby.mockResolvedValue([]);
  });

  describe('getIgnoreFilePaths', () => {
    test('should return correct paths when .ignore and .repomixignore are enabled (.gitignore handled by gitignore option)', async () => {
      const mockConfig = createMockConfig({
        ignore: {
          useGitignore: true,
          useDotIgnore: true,
          useDefaultPatterns: true,
          customPatterns: [],
        },
      });
      const filePatterns = await getIgnoreFilePatterns(mockConfig);
      // .gitignore is not included because it's handled by globby's gitignore option
      expect(filePatterns).toEqual(['**/.ignore', '**/.repomixignore']);
    });

    test('should not include .gitignore when useGitignore is false', async () => {
      const mockConfig = createMockConfig({
        ignore: {
          useGitignore: false,
          useDotIgnore: true,
          useDefaultPatterns: true,
          customPatterns: [],
        },
      });
      const filePatterns = await getIgnoreFilePatterns(mockConfig);
      expect(filePatterns).toEqual(['**/.ignore', '**/.repomixignore']);
    });

    test('should not include .ignore when useDotIgnore is false', async () => {
      const mockConfig = createMockConfig({
        ignore: {
          useGitignore: true,
          useDotIgnore: false,
          useDefaultPatterns: true,
          customPatterns: [],
        },
      });
      const filePatterns = await getIgnoreFilePatterns(mockConfig);
      // .gitignore is not included because it's handled by globby's gitignore option
      expect(filePatterns).toEqual(['**/.repomixignore']);
    });

    test('should handle empty directories when enabled', async () => {
      const mockConfig = createMockConfig({
        output: {
          includeEmptyDirectories: true,
        },
      });

      const mockFilePaths = ['src/file1.js', 'src/file2.js'];
      const mockEmptyDirs = ['src/empty', 'empty-root'];

      deps.globby.mockImplementation(async (_: unknown, options: unknown) => {
        const opts = options as Record<string, unknown>;
        // New single-call path: files and directories are returned together in objectMode
        if (opts?.objectMode) {
          const fileEntries = mockFilePaths.map((p) => ({
            path: p,
            name: p.split('/').pop() ?? p,
            dirent: { isFile: () => true, isDirectory: () => false } as unknown,
          }));
          const dirEntries = mockEmptyDirs.map((p) => ({
            path: p,
            name: p.split('/').pop() ?? p,
            dirent: { isFile: () => false, isDirectory: () => true } as unknown,
          }));
          return [...fileEntries, ...dirEntries] as never;
        }
        return mockFilePaths;
      });

      deps.readdir.mockResolvedValue([]);

      const result = await searchFiles('/mock/root', mockConfig, undefined, false, deps);

      expect(result.filePaths).toEqual(mockFilePaths);
      expect(result.emptyDirPaths.sort()).toEqual(mockEmptyDirs.sort());
      // One globby call (objectMode) returns files+directories together.
      expect(deps.globby).toHaveBeenCalledTimes(1);
      const callOptions = deps.globby.mock.calls[0][1] as Record<string, unknown>;
      expect(callOptions.objectMode).toBe(true);
      expect(callOptions.onlyFiles).toBe(false);
    });

    test('should not collect empty directories when disabled', async () => {
      const mockConfig = createMockConfig({
        output: {
          includeEmptyDirectories: false,
        },
      });

      const mockFilePaths = ['src/file1.js', 'src/file2.js'];

      deps.globby.mockImplementation(async (_: unknown, options: unknown) => {
        if ((options as Record<string, unknown>)?.onlyDirectories) {
          throw new Error('Should not search for directories when disabled');
        }
        return mockFilePaths;
      });

      const result = await searchFiles('/mock/root', mockConfig, undefined, false, deps);

      expect(result.filePaths).toEqual(mockFilePaths);
      expect(result.emptyDirPaths).toEqual([]);
      expect(deps.globby).toHaveBeenCalledTimes(1);
    });

    test('searches each parent depth once and keeps negations in order', async () => {
      const include = ['../a/**', 'src/**', '!**/skip.ts', '../b/**', '../../c/**'];
      await searchFiles('/mock/root', createMockConfig({ include }), undefined, false, deps);
      expect(deps.globby.mock.calls.map(([patterns]) => patterns)).toEqual([
        ['../a/**', '!**/skip.ts', '../b/**'],
        ['src/**', '!**/skip.ts'],
        ['!**/skip.ts', '../../c/**'],
      ]);
    });

    test('confineToBaseDir drops matches that resolve outside rootDir', async () => {
      // A glob pattern (absolute, brace-expanded, extglob, …) can make fast-glob
      // return paths outside rootDir regardless of cwd. With confineToBaseDir=true
      // (set by the MCP sandbox) searchFiles must drop them so no pattern trick can
      // surface a file outside the searched directory — the syntax-agnostic backstop
      // behind the sandbox's pattern guard.
      const mockConfig = createMockConfig({ output: { includeEmptyDirectories: false } });
      deps.globby.mockResolvedValue(['src/a.ts', '/etc/passwd', '../sibling/secret.txt'] as never);
      // Identity realpath (no symlinks in this fixture): the confine check compares
      // canonical paths, so a mock that returns its input models a symlink-free tree.
      // The symlink-escape case is covered by a real-filesystem test elsewhere.
      deps.realpath.mockImplementation(async (p: string) => p);

      const result = await searchFiles('/mock/root', mockConfig, undefined, true, deps);

      expect(result.filePaths).toEqual(['src/a.ts']);
    });

    test('confineToBaseDir keeps children when the root is the filesystem root', async () => {
      // A root that already ends in the separator ("/" on POSIX, "C:\\" on Windows)
      // must not build a "//" prefix that rejects every child. --sandbox / is
      // degenerate but must still return its files rather than silently nothing.
      const mockConfig = createMockConfig({ output: { includeEmptyDirectories: false } });
      deps.globby.mockResolvedValue(['etc/hosts', 'srv/app.ts'] as never);
      deps.realpath.mockImplementation(async (p: string) => p);

      const result = await searchFiles('/', mockConfig, undefined, true, deps);

      expect(result.filePaths).toEqual(['etc/hosts', 'srv/app.ts']);
    });

    test('without confineToBaseDir, out-of-root matches are preserved (default CLI/library behavior)', async () => {
      // confineToBaseDir defaults to false so the documented ../ / absolute
      // include-pattern behavior is unchanged for normal CLI and library callers.
      const mockConfig = createMockConfig({ output: { includeEmptyDirectories: false } });
      deps.globby.mockResolvedValue(['src/a.ts', '../sibling/secret.txt'] as never);

      const result = await searchFiles('/mock/root', mockConfig, undefined, false, deps);

      expect(result.filePaths).toEqual(['../sibling/secret.txt', 'src/a.ts']);
    });
  });

  test('ignores dotenv files, local overrides and keys at every depth while keeping mode files and examples', async () => {
    const cwd = await createTempDir('repomix-dotenv-');
    const atBothLevels = (names: string[]) => names.flatMap((name) => [name, `pkg/${name}`]);
    const ignored = atBothLevels(['.env', '.env.local', '.env.production.local', '.env.keys']);
    const kept = atBothLevels([
      '.env.example',
      '.env.sample',
      '.env.template',
      '.env.production',
      '.env.development',
      '.env.test',
      '.env.vault',
      '.env.d.ts',
      '.envrc',
      'prod.env',
    ]);
    const files = [...ignored, ...kept, 'tools/.env/child.ts'];
    await writeFixture(cwd, Object.fromEntries(files.map((file) => [file, 'x'])));

    const defaults = await searchFiles(cwd, createMockConfig({ cwd }));
    expect(defaults.filePaths.sort()).toEqual(kept.sort());
    const all = await searchFiles(cwd, createMockConfig({ cwd, ignore: { useDefaultPatterns: false } }));
    expect(all.filePaths.sort()).toEqual(files.sort());
  });

  describe('default ignore patterns with absolute includes', () => {
    test('matches the relative include at the root and below it for every default pattern', async () => {
      const root = await createTempDir('repomix-defaults-', { realpath: true });
      // Share one tree and two searches across the list. Put a file inside each directory rule.
      const files = defaultIgnoreList.flatMap((pattern) => {
        const file = pattern
          .replace(/^\*\*\//, '')
          .replace(/\/\*\*$/, '/child.ts')
          .replaceAll('*', 'sample')
          .replace(/\[(.)[^\]]*\]/g, '$1');
        expect(minimatch(file, pattern, { dot: true }), pattern).toBe(true);
        return [file, `nested/${file}`];
      });
      await writeFixture(root, Object.fromEntries(files.map((file) => [file, 'x'])));

      const relative = await searchFiles(root, createMockConfig({ cwd: root, include: ['**/*'] }));
      const absolute = await searchFiles(root, createMockConfig({ cwd: root, include: [`${toPosixPath(root)}/**/*`] }));
      expect(relative.filePaths).toContain('nested/sample.cache');
      expect(absolute.filePaths.sort()).toEqual(relative.filePaths.sort());
    });

    test('preserves how plain names and globs match directories and explicit files', async () => {
      const root = path.join(await createTempDir('repomix-defaults-', { realpath: true }), 'pkg[x]');
      const files = ['.hgignore/child.ts', 'sample.cache/child.ts', 'nested/.hgignore/child.ts', 'sample.pid'];
      await writeFixture(root, Object.fromEntries(files.map((file) => [file, 'x'])));
      const include = files.map((file) => `${toPosixPath(root)}/${file}`);
      const search = async (useDefaultPatterns: boolean) => {
        const config = createMockConfig({ cwd: root, include, ignore: { useDefaultPatterns } });
        const { filePaths } = await searchFiles(root, config);
        return filePaths.sort();
      };
      expect(await search(true)).toEqual(['nested/.hgignore/child.ts', 'sample.cache/child.ts']);
      expect(await search(false)).toEqual(files.sort());
    });
  });

  describe('getIgnorePatterns', () => {
    test('should return default patterns when useDefaultPatterns is true', async () => {
      const mockConfig = createMockConfig({
        ignore: {
          useGitignore: true,
          useDefaultPatterns: true,
          customPatterns: [],
        },
      });

      const patterns = await getIgnorePatterns(process.cwd(), mockConfig);

      // Default list first, then the default output file
      expect(patterns).toEqual([...defaultIgnoreList, 'repomix-output.xml']);
      expect(patterns).toContain('**/node_modules/**');
    });

    test('should include custom patterns', async () => {
      const mockConfig = createMockConfig({
        ignore: {
          useGitignore: true,
          useDefaultPatterns: false,
          customPatterns: ['*.custom', 'temp/'],
        },
      });

      const patterns = await getIgnorePatterns(process.cwd(), mockConfig);

      expect(patterns).toEqual(['repomix-output.xml', '**/*.custom', '**/*.custom/**', '**/temp/']);
    });

    test('should combine default and custom patterns', async () => {
      const mockConfig = createMockConfig({
        ignore: {
          useGitignore: true,
          useDefaultPatterns: true,
          customPatterns: ['*.custom', 'temp/'],
        },
      });

      const patterns = await getIgnorePatterns(process.cwd(), mockConfig);

      expect(patterns).toContain('**/node_modules/**');
      expect(patterns).toContain('**/*.custom');
      expect(patterns).toContain('**/temp/');
    });

    test('should ignore split output parts of a name with glob syntax literally', async () => {
      const rootDir = await createTempDir('repomix-split-literal-');
      const files = ['notes{a,b}.xml', 'notes{a,b}.1.xml', 'notesa.1.xml', 'notesb.1.xml', 'notes{a,b}.0.xml'];
      for (const filePath of files) {
        await fs.writeFile(path.join(rootDir, filePath), 'x');
      }
      const config = createMockConfig({
        cwd: rootDir,
        output: { filePath: 'notes{a,b}.xml', splitOutput: 9216 },
        ignore: { useGitignore: false, useDotIgnore: false, useDefaultPatterns: false, customPatterns: [] },
      });

      const { filePaths } = await searchFiles(rootDir, config);
      expect(filePaths.sort()).toEqual(['notes{a,b}.0.xml', 'notesa.1.xml', 'notesb.1.xml'].sort());
    });

    test('should ignore split output parts when only the extension has braces', async () => {
      // Brace expansion strips a backtick anywhere in the pattern, so the directory escape must
      // know about the braces in the extension
      const rootDir = await createTempDir('repomix-split-backtick-');
      await fs.mkdir(path.join(rootDir, '`x'));
      for (const filePath of ['`x/n.{a,b}', '`x/n.1.{a,b}', '`x/n.0.{a,b}']) {
        await fs.writeFile(path.join(rootDir, filePath), 'x');
      }
      const config = createMockConfig({
        cwd: rootDir,
        output: { filePath: '`x/n.{a,b}', splitOutput: 9216 },
        ignore: { useGitignore: false, useDotIgnore: false, useDefaultPatterns: false, customPatterns: [] },
      });

      const { filePaths } = await searchFiles(rootDir, config);
      expect(filePaths).toEqual(['`x/n.0.{a,b}']);
    });

    test('should ignore numbered split output files without excluding similarly named files', async () => {
      const mockConfig = createMockConfig({
        cwd: '/mock/root',
        output: { filePath: 'docs/mycustom.xml', splitOutput: 9216 },
        ignore: {
          useGitignore: true,
          useDefaultPatterns: false,
          customPatterns: [],
        },
      });

      const patterns = await getIgnorePatterns('/mock/root', mockConfig);
      const splitPartPattern = patterns.find((pattern) => minimatch('docs/mycustom.1.xml', pattern));

      expect(patterns).toEqual(['docs/mycustom.xml', 'docs/mycustom.[1-9]*([0-9]).xml']);
      expect(splitPartPattern).toBe('docs/mycustom.[1-9]*([0-9]).xml');
      if (!splitPartPattern) return;
      expect(minimatch('docs/mycustom.notes.xml', splitPartPattern)).toBe(false);
      expect(minimatch('docs/mycustom.10.xml', splitPartPattern)).toBe(true);
      // Never generated: parts start at 1 and are not zero-padded.
      expect(minimatch('docs/mycustom.0.xml', splitPartPattern)).toBe(false);
      expect(minimatch('docs/mycustom.01.xml', splitPartPattern)).toBe(false);
    });

    test.each([
      ['out(1).xml', ['out1.xml']],
      ['notes{a,b}.xml', ['notesa.xml', 'notesb.xml']],
      ['@(z).xml', ['z.xml']],
      ['[R]EADME.md', ['README.md', 'R.md']],
      ['docs/[x]/out(2).xml', ['docs/x/out2.xml', 'docs/[x]/out2.xml']],
      // Named like an ignore-control file, so it is filtered after globby instead of by it
      ['out(1)/.gitignore', ['out1/.gitignore']],
    ])('should ignore the output file %s literally, not as a glob', async (outputPath, otherPaths) => {
      const rootDir = await createTempDir('repomix-output-literal-');
      for (const filePath of [outputPath, ...otherPaths]) {
        await fs.mkdir(path.dirname(path.join(rootDir, filePath)), { recursive: true });
        await fs.writeFile(path.join(rootDir, filePath), 'x');
      }
      const config = createMockConfig({
        cwd: rootDir,
        output: { filePath: outputPath },
        ignore: { useGitignore: false, useDotIgnore: false, useDefaultPatterns: false, customPatterns: [] },
      });

      const { filePaths } = await searchFiles(rootDir, config);
      expect(filePaths.sort()).toEqual([...otherPaths].sort());

      // Watch mode evaluates the same pattern with minimatch.
      const patterns = await getIgnorePatterns(rootDir, config);
      expect(patterns).toHaveLength(1);
      expect(minimatch(outputPath, patterns[0], { dot: true })).toBe(true);
      for (const otherPath of otherPaths) {
        expect(minimatch(otherPath, patterns[0], { dot: true })).toBe(false);
      }
    });

    // A leading `@(...)` group would make fast-glob start at `.`, where followSymbolicLinks: false
    // does not enter the symlinked directory
    (isWindows ? test.skip : test)('should select an explicit file below a symlinked [dir] on POSIX', async () => {
      const rootDir = await createTempDir('repomix-explicit-symlink-');
      await fs.mkdir(path.join(rootDir, 'real'));
      await fs.writeFile(path.join(rootDir, 'real', 'a.ts'), 'x');
      await fs.symlink(path.join(rootDir, 'real'), path.join(rootDir, '[link]'), 'dir');
      const config = createMockConfig({
        cwd: rootDir,
        ignore: { useGitignore: false, useDotIgnore: false, useDefaultPatterns: false, customPatterns: [] },
      });

      const { filePaths } = await searchFiles(rootDir, config, [path.join(rootDir, '[link]', 'a.ts')]);
      expect(filePaths).toEqual(['[link]/a.ts']);
    });

    test('should use POSIX separators for a nested output file path (Windows)', async () => {
      const mockConfig = createMockConfig({
        cwd: '/mock/root',
        output: { filePath: 'docs/repomix-output.xml' },
        ignore: {
          useGitignore: true,
          useDefaultPatterns: false,
          customPatterns: [],
        },
      });

      // Simulate Windows: path.relative returns backslash-separated paths there.
      // globby matches ignore patterns against forward-slash paths, so the raw
      // value would never match the output file and it would leak into itself.
      vi.spyOn(path, 'relative').mockReturnValueOnce('docs\\repomix-output.xml');

      const patterns = await getIgnorePatterns('/mock/root', mockConfig);

      expect(patterns).toContain('docs/repomix-output.xml');
      expect(patterns).not.toContain('docs\\repomix-output.xml');
    });
  });

  describe('filterFiles', () => {
    beforeEach(() => {
      vi.resetAllMocks();
      // Re-establish default mocks after reset
      deps.stat.mockResolvedValue({
        isDirectory: () => true,
        isFile: () => false,
      } as Stats);
      deps.checkDirectoryPermissions.mockResolvedValue({
        hasAllPermission: true,
        details: { read: true, write: true, execute: true },
      });
    });

    test.each(['src/**', 'src/*', 'src/a.ts'])('treats %s as a non-match when src is a file', async (pattern) => {
      const cwd = await createTempDir('repomix-include-');
      await writeFixture(cwd, { src: 'file', 'lib/b.ts': 'keep' });
      const search = (include: string[]) => searchFiles(cwd, createMockConfig({ cwd, include }));

      expect((await search([pattern])).filePaths).toEqual([]);
      expect((await search([pattern, 'lib/**', 'src'])).filePaths.sort()).toEqual(['lib/b.ts', 'src']);
    });

    test('should call globby with correct parameters', async () => {
      const mockConfig = createMockConfig({
        include: ['**/*.js'],
        ignore: {
          useGitignore: true,
          useDefaultPatterns: false,
          customPatterns: ['*.custom'],
        },
      });

      deps.globby.mockResolvedValue(['file1.js', 'file2.js']);

      await searchFiles('/mock/root', mockConfig, undefined, false, deps);

      expect(deps.globby).toHaveBeenCalledWith(
        ['**/*.js'],
        expect.objectContaining({
          cwd: '/mock/root',
          ignore: expect.arrayContaining(['**/*.custom']),
          gitignore: true,
          ignoreFiles: expect.arrayContaining(['**/.repomixignore']),
          onlyFiles: true,
          absolute: false,
          dot: true,
          followSymbolicLinks: false,
        }),
      );
    });

    (isWindows ? test.skip : test)('Honor .gitignore files in subdirectories', async () => {
      const mockConfig = createMockConfig({
        include: ['**/*.js'],
        ignore: {
          useGitignore: true,
          useDefaultPatterns: false,
          customPatterns: [],
        },
      });

      const mockFileStructure = [
        'root/file1.js',
        'root/subdir/file2.js',
        'root/subdir/ignored.js',
        'root/another/file3.js',
      ];

      const mockGitignoreContent = {
        '/mock/root/.gitignore': '*.log',
        '/mock/root/subdir/.gitignore': 'ignored.js',
      };

      deps.globby.mockImplementation(async () => {
        // Simulate filtering files based on .gitignore
        return mockFileStructure.filter((file) => {
          const relativePath = file.replace('root/', '');
          const dir = path.dirname(relativePath);
          const gitignorePath = path.join('/mock/root', dir, '.gitignore');
          const gitignoreContent = mockGitignoreContent[gitignorePath as keyof typeof mockGitignoreContent];
          if (gitignoreContent && minimatch(path.basename(file), gitignoreContent)) {
            return false;
          }
          return true;
        });
      });

      deps.readFile.mockImplementation(async (filePath) => {
        return mockGitignoreContent[filePath as keyof typeof mockGitignoreContent] || '';
      });

      const result = await searchFiles('/mock/root', mockConfig, undefined, false, deps);
      expect(result.filePaths).toEqual(['root/another/file3.js', 'root/subdir/file2.js', 'root/file1.js']);
      expect(result.filePaths).not.toContain('root/subdir/ignored.js');
      expect(result.emptyDirPaths).toEqual([]);
    });

    (isWindows ? test.skip : test)('should respect parent directory .gitignore patterns (v16 behavior)', async () => {
      // This test verifies globby v16's key improvement: respecting parent directory .gitignore files.
      // In v15, only .gitignore files in the cwd and below were checked.
      // In v16, .gitignore files in parent directories (up to the git root) are also respected,
      // matching Git's standard behavior. This makes Repomix's file filtering align with Git's expectations.
      const mockConfig = createMockConfig({
        include: ['**/*.js'],
        ignore: {
          useGitignore: true,
          useDefaultPatterns: false,
          customPatterns: [],
        },
      });

      // Simulate parent .gitignore pattern applying to subdirectory files
      const mockFileStructure = [
        'root/file1.js',
        'root/subdir/file2.js',
        'root/subdir/nested/file3.js',
        // 'root/subdir/nested/ignored-by-parent.js' - filtered by parent .gitignore
      ];

      const mockGitignoreContent = {
        '/mock/root/.gitignore': 'ignored-by-parent.js',
      };

      deps.globby.mockImplementation(async () => {
        // Simulate globby v16 behavior: parent .gitignore patterns apply to all subdirectories
        return mockFileStructure.filter((file) => {
          const basename = path.basename(file);
          const parentGitignore = mockGitignoreContent['/mock/root/.gitignore'];
          if (minimatch(basename, parentGitignore)) {
            return false;
          }
          return true;
        });
      });

      deps.readFile.mockImplementation(async (filePath) => {
        return mockGitignoreContent[filePath as keyof typeof mockGitignoreContent] || '';
      });

      const result = await searchFiles('/mock/root', mockConfig, undefined, false, deps);

      // Verify parent .gitignore pattern filtered out the file
      expect(result.filePaths).toHaveLength(3);
      expect(result.filePaths).toContain('root/file1.js');
      expect(result.filePaths).toContain('root/subdir/file2.js');
      expect(result.filePaths).toContain('root/subdir/nested/file3.js');
      expect(result.filePaths).not.toContain('root/subdir/nested/ignored-by-parent.js');
      expect(result.emptyDirPaths).toEqual([]);

      // Verify gitignore option was passed to globby
      expect(deps.globby).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          gitignore: true,
        }),
      );
    });

    (isWindows ? test.skip : test)('should respect parent directory .ignore patterns', async () => {
      // This test verifies that .ignore files in parent directories are respected,
      // similar to .gitignore behavior in v16.
      const mockConfig = createMockConfig({
        include: ['**/*.js'],
        ignore: {
          useGitignore: false,
          useDotIgnore: true,
          useDefaultPatterns: false,
          customPatterns: [],
        },
      });

      // Simulate parent .ignore pattern applying to subdirectory files
      const mockFileStructure = [
        'root/file1.js',
        'root/subdir/file2.js',
        'root/subdir/nested/file3.js',
        // 'root/subdir/nested/ignored-by-parent.js' - filtered by parent .ignore
      ];

      const mockIgnoreContent = {
        '/mock/root/.ignore': 'ignored-by-parent.js',
      };

      deps.globby.mockImplementation(async () => {
        // Simulate parent .ignore patterns applying to all subdirectories
        return mockFileStructure.filter((file) => {
          const basename = path.basename(file);
          const parentIgnore = mockIgnoreContent['/mock/root/.ignore'];
          if (minimatch(basename, parentIgnore)) {
            return false;
          }
          return true;
        });
      });

      deps.readFile.mockImplementation(async (filePath) => {
        return mockIgnoreContent[filePath as keyof typeof mockIgnoreContent] || '';
      });

      const result = await searchFiles('/mock/root', mockConfig, undefined, false, deps);

      // Verify parent .ignore pattern filtered out the file
      expect(result.filePaths).toHaveLength(3);
      expect(result.filePaths).toContain('root/file1.js');
      expect(result.filePaths).toContain('root/subdir/file2.js');
      expect(result.filePaths).toContain('root/subdir/nested/file3.js');
      expect(result.filePaths).not.toContain('root/subdir/nested/ignored-by-parent.js');
      expect(result.emptyDirPaths).toEqual([]);

      // Verify ignoreFiles option includes .ignore
      expect(deps.globby).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          ignoreFiles: expect.arrayContaining(['**/.ignore']),
        }),
      );
    });

    (isWindows ? test.skip : test)('should respect parent directory .repomixignore patterns', async () => {
      // This test verifies that .repomixignore files in parent directories are respected.
      // .repomixignore is always enabled by default.
      const mockConfig = createMockConfig({
        include: ['**/*.js'],
        ignore: {
          useGitignore: false,
          useDotIgnore: false,
          useDefaultPatterns: false,
          customPatterns: [],
        },
      });

      // Simulate parent .repomixignore pattern applying to subdirectory files
      const mockFileStructure = [
        'root/file1.js',
        'root/subdir/file2.js',
        'root/subdir/nested/file3.js',
        // 'root/subdir/nested/ignored-by-repomix.js' - filtered by parent .repomixignore
      ];

      const mockIgnoreContent = {
        '/mock/root/.repomixignore': 'ignored-by-repomix.js',
      };

      deps.globby.mockImplementation(async () => {
        // Simulate parent .repomixignore patterns applying to all subdirectories
        return mockFileStructure.filter((file) => {
          const basename = path.basename(file);
          const parentIgnore = mockIgnoreContent['/mock/root/.repomixignore'];
          if (minimatch(basename, parentIgnore)) {
            return false;
          }
          return true;
        });
      });

      deps.readFile.mockImplementation(async (filePath) => {
        return mockIgnoreContent[filePath as keyof typeof mockIgnoreContent] || '';
      });

      const result = await searchFiles('/mock/root', mockConfig, undefined, false, deps);

      // Verify parent .repomixignore pattern filtered out the file
      expect(result.filePaths).toHaveLength(3);
      expect(result.filePaths).toContain('root/file1.js');
      expect(result.filePaths).toContain('root/subdir/file2.js');
      expect(result.filePaths).toContain('root/subdir/nested/file3.js');
      expect(result.filePaths).not.toContain('root/subdir/nested/ignored-by-repomix.js');
      expect(result.emptyDirPaths).toEqual([]);

      // Verify ignoreFiles option includes .repomixignore
      expect(deps.globby).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          ignoreFiles: expect.arrayContaining(['**/.repomixignore']),
        }),
      );
    });

    test('should not apply .gitignore when useGitignore is false', async () => {
      const mockConfig = createMockConfig({
        include: ['**/*.js'],
        ignore: {
          useGitignore: false,
          useDefaultPatterns: false,
          customPatterns: [],
        },
      });

      const sep = path.sep;
      const mockFileStructure = [
        `root${sep}file1.js`,
        `root${sep}another${sep}file3.js`,
        `root${sep}subdir${sep}file2.js`,
        `root${sep}subdir${sep}ignored.js`,
      ];

      deps.globby.mockResolvedValue(mockFileStructure);

      const result = await searchFiles('/mock/root', mockConfig, undefined, false, deps);

      expect(result.filePaths).toEqual([
        `root${sep}another${sep}file3.js`,
        `root${sep}subdir${sep}file2.js`,
        `root${sep}subdir${sep}ignored.js`,
        `root${sep}file1.js`,
      ]);
      expect(result.filePaths).toContain(`root${sep}subdir${sep}ignored.js`);
      expect(result.emptyDirPaths).toEqual([]);
    });

    test('should handle git worktree correctly', async () => {
      // Mock .git file content for worktree
      const gitWorktreeContent = 'gitdir: /path/to/main/repo/.git/worktrees/feature-branch';

      // Mock fs.stat - first call for rootDir, subsequent calls for .git file
      deps.stat
        .mockResolvedValueOnce({
          isDirectory: () => true,
          isFile: () => false,
        } as Stats)
        .mockResolvedValue({
          isFile: () => true,
          isDirectory: () => false,
        } as Stats);
      deps.readFile.mockResolvedValue(gitWorktreeContent);

      // Override checkDirectoryPermissions mock for this test
      deps.checkDirectoryPermissions.mockResolvedValue({
        hasAllPermission: true,
        details: { read: true, write: true, execute: true },
      });

      // Mock globby to return some test files
      deps.globby.mockResolvedValue(['file1.js', 'file2.js']);

      const mockConfig = createMockConfig({
        ignore: {
          useGitignore: true,
          useDefaultPatterns: true,
          customPatterns: [],
        },
      });

      const result = await searchFiles('/test/dir', mockConfig, undefined, false, deps);

      // Check that globby was called with correct ignore patterns
      const executeGlobbyCall = deps.globby.mock.calls[0];
      const ignorePatterns = executeGlobbyCall[1]?.ignore as string[];

      // Verify .git file (not directory) is in ignore patterns
      expect(ignorePatterns).toContain('.git');
      // Verify .git/** is not in ignore patterns
      expect(ignorePatterns).not.toContain('.git/**');

      // Verify the files were returned correctly
      expect(result.filePaths).toEqual(['file1.js', 'file2.js']);
    });

    (isWindows ? test.skip : test)('should handle git worktree with parent .gitignore correctly', async () => {
      // This test verifies that git worktree environments correctly handle parent directory .gitignore files.
      // It combines worktree detection with parent .gitignore pattern application.

      // Mock .git file content for worktree
      const gitWorktreeContent = 'gitdir: /path/to/main/repo/.git/worktrees/feature-branch';

      // Mock fs.stat - first call for rootDir, subsequent calls for .git file
      deps.stat
        .mockResolvedValueOnce({
          isDirectory: () => true,
          isFile: () => false,
        } as Stats)
        .mockResolvedValue({
          isFile: () => true,
          isDirectory: () => false,
        } as Stats);

      // Override checkDirectoryPermissions mock for this test
      deps.checkDirectoryPermissions.mockResolvedValue({
        hasAllPermission: true,
        details: { read: true, write: true, execute: true },
      });

      // Simulate parent .gitignore pattern in worktree environment
      const mockFileStructure = [
        'file1.js',
        'file2.js',
        'subdir/file3.js',
        // 'subdir/ignored-in-worktree.js' - filtered by parent .gitignore
      ];

      const mockGitignoreContent = {
        '/test/worktree/.gitignore': 'ignored-in-worktree.js',
      };

      // Mock globby to return filtered file structure
      const filteredFiles = mockFileStructure.filter((file) => {
        const basename = path.basename(file);
        const parentGitignore = mockGitignoreContent['/test/worktree/.gitignore'];
        if (minimatch(basename, parentGitignore)) {
          return false;
        }
        return true;
      });
      deps.globby.mockResolvedValue(filteredFiles);

      deps.readFile.mockImplementation(async (filePath) => {
        // Return worktree content for .git file, gitignore content for .gitignore
        if ((filePath as string).endsWith('.git')) {
          return gitWorktreeContent;
        }
        return mockGitignoreContent[filePath as keyof typeof mockGitignoreContent] || '';
      });

      const mockConfig = createMockConfig({
        include: ['**/*.js'],
        ignore: {
          useGitignore: true,
          useDefaultPatterns: true, // Enable default patterns to trigger worktree detection
          customPatterns: [],
        },
      });

      const result = await searchFiles('/test/worktree', mockConfig, undefined, false, deps);

      // Verify parent .gitignore pattern filtered out the file in worktree
      expect(result.filePaths).toHaveLength(3);
      expect(result.filePaths).toContain('file1.js');
      expect(result.filePaths).toContain('file2.js');
      expect(result.filePaths).toContain('subdir/file3.js');
      expect(result.filePaths).not.toContain('subdir/ignored-in-worktree.js');

      // Verify .git file (not directory) is in ignore patterns (worktree-specific behavior)
      // When .git is a worktree reference file, it should be ignored as a file, not as .git/**
      const executeGlobbyCall = deps.globby.mock.calls[0];
      const ignorePatterns = executeGlobbyCall[1]?.ignore as string[];
      expect(ignorePatterns).toContain('.git');
      expect(ignorePatterns).not.toContain('.git/**');

      // Verify gitignore option was passed (enables parent .gitignore handling)
      expect(deps.globby).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          gitignore: true,
        }),
      );
    });

    test('should handle regular git repository correctly', async () => {
      // Mock .git as a directory
      deps.stat
        .mockResolvedValueOnce({
          isDirectory: () => true,
          isFile: () => false,
        } as Stats)
        .mockResolvedValue({
          isFile: () => false,
          isDirectory: () => true,
        } as Stats);

      // Override checkDirectoryPermissions mock for this test
      deps.checkDirectoryPermissions.mockResolvedValue({
        hasAllPermission: true,
        details: { read: true, write: true, execute: true },
      });

      // Mock globby to return some test files
      deps.globby.mockResolvedValue(['file1.js', 'file2.js']);

      const mockConfig = createMockConfig({
        ignore: {
          useGitignore: true,
          useDefaultPatterns: true,
          customPatterns: [],
        },
      });

      const result = await searchFiles('/test/dir', mockConfig, undefined, false, deps);

      // Check that globby was called with correct ignore patterns
      const executeGlobbyCall = deps.globby.mock.calls[0];
      const ignorePatterns = executeGlobbyCall[1]?.ignore as string[];

      // Require a directory separator for the regular repository's metadata.
      expect(ignorePatterns).toContain('.git/@(*)/**');
      // Verify just .git is not in ignore patterns
      expect(ignorePatterns).not.toContain('.git');

      // Verify the files were returned correctly
      expect(result.filePaths).toEqual(['file1.js', 'file2.js']);
    });

    describe('globby error handling', () => {
      // Errors thrown by globby flow through handleGlobbyError → outer catch.
      // We exercise both layers explicitly so refactors can't silently lose
      // PermissionError translation or the friendly RepomixError wrapper.
      test('translates EPERM into PermissionError', async () => {
        const epermError = Object.assign(new Error('boom'), { code: 'EPERM' });
        deps.globby.mockRejectedValue(epermError);

        await expect(searchFiles('/mock/root', createMockConfig({}), undefined, false, deps)).rejects.toBeInstanceOf(
          PermissionError,
        );
      });

      test('translates EACCES into PermissionError', async () => {
        const eaccesError = Object.assign(new Error('boom'), { code: 'EACCES' });
        deps.globby.mockRejectedValue(eaccesError);

        await expect(searchFiles('/mock/root', createMockConfig({}), undefined, false, deps)).rejects.toBeInstanceOf(
          PermissionError,
        );
      });

      test('wraps generic Error from globby with directory context', async () => {
        deps.globby.mockRejectedValue(new Error('disk read failed'));

        await expect(searchFiles('/mock/root', createMockConfig({}), undefined, false, deps)).rejects.toThrow(
          /Failed to filter files in directory \/mock\/root\. Reason: disk read failed/,
        );
      });

      test('throws a generic message for non-Error throws', async () => {
        deps.globby.mockRejectedValue({ unexpected: 'shape' });

        await expect(searchFiles('/mock/root', createMockConfig({}), undefined, false, deps)).rejects.toThrow(
          'An unexpected error occurred while filtering files.',
        );
      });
    });
  });

  describe('escapeGlobPattern', () => {
    test('should escape parentheses in pattern', () => {
      const pattern = 'src/(categories)/**/*.ts';
      expect(escapeGlobPattern(pattern)).toBe('src/\\(categories\\)/**/*.ts');
    });

    test('should handle nested brackets', () => {
      const pattern = 'src/(auth)/([id])/**/*.ts';
      expect(escapeGlobPattern(pattern)).toBe('src/\\(auth\\)/\\(\\[id\\]\\)/**/*.ts');
    });

    test('should handle empty string', () => {
      expect(escapeGlobPattern('')).toBe('');
    });

    test('should not modify patterns without special characters', () => {
      const pattern = 'src/components/**/*.ts';
      expect(escapeGlobPattern(pattern)).toBe(pattern);
    });

    test('should handle multiple occurrences of the same bracket type', () => {
      const pattern = 'src/(auth)/(settings)/**/*.ts';
      expect(escapeGlobPattern(pattern)).toBe('src/\\(auth\\)/\\(settings\\)/**/*.ts');
    });
  });

  test('should escape backslashes in pattern', () => {
    const pattern = 'src\\temp\\(categories)';
    expect(escapeGlobPattern(pattern)).toBe('src\\\\temp\\\\\\(categories\\)');
  });

  test('should handle patterns with already escaped special characters', () => {
    const pattern = 'src\\\\(categories)';
    expect(escapeGlobPattern(pattern)).toBe('src\\\\\\\\\\(categories\\)');
  });

  describe('normalizeGlobPattern', () => {
    test('should remove trailing slash from simple directory pattern', () => {
      expect(normalizeGlobPattern('bin/')).toBe('bin');
    });

    test('should remove trailing slash from nested directory pattern', () => {
      expect(normalizeGlobPattern('src/components/')).toBe('src/components');
    });

    test('should preserve patterns without trailing slash', () => {
      expect(normalizeGlobPattern('bin')).toBe('bin');
    });

    test('should preserve patterns ending with **/', () => {
      expect(normalizeGlobPattern('src/**/')).toBe('src/**/');
    });

    test('should preserve patterns with file extensions', () => {
      expect(normalizeGlobPattern('*.ts')).toBe('*.ts');
    });

    test('should handle patterns with special characters', () => {
      expect(normalizeGlobPattern('src/(components)/')).toBe('src/(components)');
    });

    test('should convert **/folder pattern to **/folder/** for consistency', () => {
      expect(normalizeGlobPattern('**/bin')).toBe('**/bin/**');
    });

    test('should convert **/nested/folder pattern to **/nested/folder/**', () => {
      expect(normalizeGlobPattern('**/nested/folder')).toBe('**/nested/folder/**');
    });

    test('should not convert patterns that already have /**', () => {
      expect(normalizeGlobPattern('**/folder/**')).toBe('**/folder/**');
    });

    test('should not convert patterns that already have /**/*', () => {
      expect(normalizeGlobPattern('**/folder/**/*')).toBe('**/folder/**/*');
    });

    test('should convert **/folder/ pattern to **/folder/**', () => {
      expect(normalizeGlobPattern('**/folder/')).toBe('**/folder/**');
      expect(normalizeGlobPattern('**/folder/')).toBe(normalizeGlobPattern('**/folder'));
    });
  });

  describe('expandIgnorePattern', () => {
    test('keeps the bare form of **/ patterns whose last segment has a wildcard', () => {
      expect(expandIgnorePattern('**/npm-debug.log*')).toEqual(['**/npm-debug.log*', '**/npm-debug.log*/**']);
      expect(expandIgnorePattern('**/.*')).toEqual(['**/.*', '**/.*/**']);
      expect(expandIgnorePattern('**/file?.txt')).toEqual(['**/file?.txt', '**/file?.txt/**']);
    });

    test('returns only the normalized form for literal names and other patterns', () => {
      expect(expandIgnorePattern('**/node_modules')).toEqual(['**/node_modules/**']);
      expect(expandIgnorePattern('**/*.log/**')).toEqual(['**/*.log/**']);
      expect(expandIgnorePattern('*.log')).toEqual(['*.log']);
      expect(expandIgnorePattern('bin/')).toEqual(['bin']);
    });

    test('keeps the previous file match when adding a directory glob for a trailing slash', () => {
      expect(expandIgnorePattern('**/folder/')).toEqual(['**/folder', '**/folder/**']);
      expect(expandIgnorePattern('**/assets\\/')).toEqual(['**/assets\\', '**/assets\\/**']);
    });
  });

  describe('trailing-slash ignore patterns', () => {
    test('keeps files excluded by a negative extglob when adding the directory glob', async () => {
      const rootDir = await createTempDir('repomix-trailing-slash-');
      await writeFixture(rootDir, { package: 'keep', 'package.json': '{}' });
      const config = createMockConfig({
        ignore: {
          useGitignore: false,
          useDotIgnore: false,
          useDefaultPatterns: false,
          customPatterns: ['**/!(package)/'],
        },
      });

      const { filePaths } = await searchFiles(rootDir, config);

      expect(filePaths).toEqual(['package']);
    });

    test('excludes directory contents for a custom **/cmake-build-*/ pattern', async () => {
      const rootDir = await createTempDir('repomix-trailing-slash-');
      await writeFixture(rootDir, {
        'keep.ts': 'export {};\n',
        'cmake-build-debug/secret.txt': 'secret\n',
        'nested/cmake-build-release/secret.txt': 'secret\n',
      });

      const config = createMockConfig({
        ignore: {
          useGitignore: false,
          useDotIgnore: false,
          useDefaultPatterns: false,
          customPatterns: ['**/cmake-build-*/'],
        },
      });

      const { filePaths } = await searchFiles(rootDir, config);

      expect(filePaths).toEqual(['keep.ts']);
    });

    test('excludes directory contents for an *.egg-info/ line in .git/info/exclude', async () => {
      const rootDir = await createTempDir('repomix-trailing-slash-exclude-');
      await writeFixture(rootDir, {
        'keep.ts': 'export {};\n',
        '.git/info/exclude': '*.egg-info/\n',
        'pkg.egg-info/PKG.txt': 'secret\n',
      });

      const config = createMockConfig({
        ignore: { useGitignore: true, useDotIgnore: false, useDefaultPatterns: false, customPatterns: [] },
      });

      const { filePaths } = await searchFiles(rootDir, config);

      expect(filePaths).toEqual(expect.arrayContaining(['keep.ts']));
      expect(filePaths).not.toContain('pkg.egg-info/PKG.txt');
    });
  });

  describe('searchFiles path validation', () => {
    test('should throw error when target path does not exist', async () => {
      const error = new Error('ENOENT') as Error & { code: string };
      error.code = 'ENOENT';
      deps.stat.mockRejectedValue(error);

      const mockConfig = createMockConfig();

      await expect(searchFiles('/nonexistent/path', mockConfig, undefined, false, deps)).rejects.toThrow(RepomixError);
      await expect(searchFiles('/nonexistent/path', mockConfig, undefined, false, deps)).rejects.toThrow(
        'Target path does not exist: /nonexistent/path',
      );
    });

    test('should throw PermissionError when access is denied', async () => {
      const error = new Error('EPERM') as Error & { code: string };
      error.code = 'EPERM';
      deps.stat.mockRejectedValue(error);

      const mockConfig = createMockConfig();

      await expect(searchFiles('/forbidden/path', mockConfig, undefined, false, deps)).rejects.toThrow(PermissionError);
    });

    test('should throw error when target path is a file, not a directory', async () => {
      deps.stat.mockResolvedValue({
        isDirectory: () => false,
        isFile: () => true,
      } as Stats);

      const mockConfig = createMockConfig();

      await expect(searchFiles('/path/to/file.txt', mockConfig, undefined, false, deps)).rejects.toThrow(RepomixError);
      await expect(searchFiles('/path/to/file.txt', mockConfig, undefined, false, deps)).rejects.toThrow(
        'Target path is not a directory: /path/to/file.txt. Please specify a directory path, not a file path.',
      );
    });

    test('should succeed when target path is a valid directory', async () => {
      deps.globby.mockResolvedValue(['test.js']);

      const mockConfig = createMockConfig();

      const result = await searchFiles('/valid/directory', mockConfig, undefined, false, deps);

      expect(result.filePaths).toEqual(['test.js']);
      expect(result.emptyDirPaths).toEqual([]);
    });

    test('should filter explicit files based on include and ignore patterns', async () => {
      const mockConfig = createMockConfig({
        include: ['**/*.ts'],
        ignore: {
          useGitignore: false,
          useDefaultPatterns: false,
          customPatterns: ['**/*.test.ts'],
        },
      });

      const explicitFiles = [
        '/test/src/file1.ts',
        '/test/src/file1.test.ts',
        '/test/src/file2.js',
        '/test/src/file3.ts',
      ];

      // Mock globby to return the expected filtered files
      deps.globby.mockResolvedValue(['src/file1.ts', 'src/file3.ts']);

      const result = await searchFiles('/test', mockConfig, explicitFiles, false, deps);

      expect(result.filePaths).toEqual(['src/file1.ts', 'src/file3.ts']);
      expect(result.emptyDirPaths).toEqual([]);
    });

    test('should handle explicit files with ignore patterns only', async () => {
      const mockConfig = createMockConfig({
        include: [],
        ignore: {
          useGitignore: false,
          useDefaultPatterns: false,
          customPatterns: ['tests/**'],
        },
      });

      const explicitFiles = ['/test/src/main.ts', '/test/tests/unit.test.ts', '/test/lib/utils.ts'];

      // Mock globby to return the expected filtered files
      deps.globby.mockResolvedValue(['src/main.ts', 'lib/utils.ts']);

      const result = await searchFiles('/test', mockConfig, explicitFiles, false, deps);

      expect(result.filePaths).toEqual(['lib/utils.ts', 'src/main.ts']);
      expect(result.emptyDirPaths).toEqual([]);
    });
  });

  describe('createBaseGlobbyOptions consistency', () => {
    test('should use consistent base options across all globby calls', async () => {
      const mockConfig = createMockConfig({
        include: ['**/*.ts'],
        ignore: {
          useGitignore: true,
          useDefaultPatterns: false,
          customPatterns: ['*.test.ts'],
        },
      });

      deps.globby.mockResolvedValue(['file1.ts', 'file2.ts']);

      // Call all functions that use globby
      await searchFiles('/test/root', mockConfig, undefined, false, deps);
      await listDirectories('/test/root', mockConfig, deps);
      await listFiles('/test/root', mockConfig, deps);

      // searchFiles calls globby once: `onlyFiles: true` when `includeEmptyDirectories` is
      // disabled (the case here), or `onlyFiles: false, objectMode: true` when enabled to
      // return files and directories in a single traversal.
      // listDirectories calls globby once (onlyDirectories: true)
      // listFiles calls globby once (onlyFiles: true)
      const calls = deps.globby.mock.calls;
      expect(calls).toHaveLength(3);

      // Verify all calls have consistent base options
      for (const call of calls) {
        const options = call[1];

        // toMatchObject fails on a missing options object; the guard below only narrows the type.
        expect(options).toMatchObject({
          cwd: '/test/root',
          gitignore: true,
          ignoreFiles: expect.arrayContaining(['**/.repomixignore']),
          absolute: false,
          dot: true,
          followSymbolicLinks: false,
        });
        if (!options) continue;

        // A call must target a recognised entry kind: onlyFiles, onlyDirectories,
        // or objectMode (the combined files+directories path). A call may not
        // set both onlyFiles and onlyDirectories.
        const hasOnlyFiles = 'onlyFiles' in options && options.onlyFiles === true;
        const hasOnlyDirectories = 'onlyDirectories' in options && options.onlyDirectories === true;
        const hasObjectMode = 'objectMode' in options && options.objectMode === true;
        expect(hasOnlyFiles || hasOnlyDirectories || hasObjectMode).toBe(true);
        expect(hasOnlyFiles && hasOnlyDirectories).toBe(false);
      }
    });

    test('should respect gitignore config consistently across all functions', async () => {
      const mockConfigWithoutGitignore = createMockConfig({
        ignore: {
          useGitignore: false,
          useDefaultPatterns: false,
          customPatterns: [],
        },
      });

      deps.globby.mockResolvedValue([]);

      // Call all functions
      await searchFiles('/test/root', mockConfigWithoutGitignore, undefined, false, deps);
      await listDirectories('/test/root', mockConfigWithoutGitignore, deps);
      await listFiles('/test/root', mockConfigWithoutGitignore, deps);

      // Verify all calls have gitignore: false
      const calls = deps.globby.mock.calls;
      expect(calls).toHaveLength(3);
      for (const call of calls) {
        const options = call[1];

        expect(options).toMatchObject({
          gitignore: false,
        });
      }
    });

    test('should apply custom ignore patterns consistently across all functions', async () => {
      const customPatterns = ['*.custom', 'temp/**'];
      const mockConfig = createMockConfig({
        ignore: {
          useGitignore: true,
          useDefaultPatterns: false,
          customPatterns,
        },
      });

      deps.globby.mockResolvedValue([]);

      // Call all functions
      await searchFiles('/test/root', mockConfig, undefined, false, deps);
      await listDirectories('/test/root', mockConfig, deps);
      await listFiles('/test/root', mockConfig, deps);

      // Verify all calls include custom patterns in ignore array
      const calls = deps.globby.mock.calls;
      expect(calls).toHaveLength(3);
      for (const call of calls) {
        const options = call[1];

        const ignorePatterns = options?.ignore as string[];
        expect(ignorePatterns).toEqual(expect.arrayContaining(['**/*.custom', 'temp/@(*)/**']));
      }
    });
  });
});
