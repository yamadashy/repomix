import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buildWatchIgnoreFilter } from '../../../src/cli/actions/watch/watchIgnore.js';
import { listDirectories, listFiles, searchFiles } from '../../../src/core/file/fileSearch.js';
import { logger } from '../../../src/shared/logger.js';
import { createTempDir } from '../../testing/tempDir.js';
import { createMockConfig, writeFixture } from '../../testing/testUtils.js';

// Custom patterns match what Git's own patterns (`-x`) match, so Git's answer is the expected one.
// Negated patterns are not supported, see fileSearch.negatedIgnore.test.ts.

const FILES = [
  'README.md',
  'root.note',
  'nested/README.md',
  'nested/deep.note',
  'src/main.ts',
  'src/lib/util.ts',
  'src/lib/README.md',
  'lib/a.ts',
  'gen-out/a.txt',
  'gen-notes.txt',
  'foo-a/1.txt',
  'foo-b/2.txt',
  'app/(auth)/page.ts',
  'external/x.c',
  '.github/ci.yml',
  '#notes#',
  'secret.txt',
  'sub/secret.txt',
];

const listWithGit = (cwd: string, patterns: string[]): string[] =>
  execFileSync(
    'git',
    [
      '-c',
      'core.excludesFile=',
      '-c',
      'core.ignoreCase=false',
      'ls-files',
      '-z',
      '--others',
      '--exclude-standard',
      ...patterns.map((pattern) => `--exclude=${pattern}`),
    ],
    { cwd, encoding: 'utf8' },
  )
    .split('\0')
    .filter(Boolean)
    .sort();

describe('custom ignore patterns', () => {
  let tmpDir: string;

  beforeEach(async () => {
    tmpDir = await createTempDir('repomix-custom-patterns-', { realpath: true });
    execFileSync('git', ['init', '--quiet'], { cwd: tmpDir, stdio: 'ignore' });
    await writeFixture(tmpDir, Object.fromEntries(FILES.map((file) => [file, 'x\n'])));
  });

  const createConfig = (customPatterns: string[], options: Parameters<typeof createMockConfig>[0] = {}) =>
    createMockConfig({
      cwd: tmpDir,
      ...options,
      // The built-in list is on, as for users. It matches none of the files above.
      ignore: { useDefaultPatterns: true, customPatterns, ...options.ignore },
    });

  const list = async (customPatterns: string[], options?: Parameters<typeof createMockConfig>[0], rootDir = tmpDir) =>
    (await searchFiles(rootDir, createConfig(customPatterns, options))).filePaths.sort();

  const removedBy = async (...customPatterns: string[]): Promise<string[]> => {
    const filePaths = await list(customPatterns);
    return FILES.filter((file) => !filePaths.includes(file)).sort();
  };

  it.each([
    [['README.md']],
    [['/README.md']],
    [['*.note']],
    [['**/*.note']],
    [['src/']],
    [['src/*']],
    [['src/**']],
    [['lib']],
    [['/lib']],
    [['src/lib']],
    [['gen-*']],
    [['gen-*/']],
    [['**/gen-*/']],
    [['.*']],
    [['*']],
    [['/*']],
    [['#notes#']],
    [['external/', 'missing/']],
  ])('matches Git for %j', async (patterns) => {
    expect(await list(patterns)).toEqual(listWithGit(tmpDir, patterns));
  });

  // `:` is not allowed in file names on Windows
  it.skipIf(process.platform === 'win32')('matches a name that looks like a URL', async () => {
    await writeFixture(tmpDir, { 'file:secret.txt': 'x\n', 'src/file:secret.txt': 'x\n' });

    expect(await list(['*.txt'])).toEqual(listWithGit(tmpDir, ['*.txt']));
  });

  it('gives the same files as the same lines in .repomixignore', async () => {
    const lines = ['README.md', 'src/*', 'gen-*/', '/lib'];
    const withPatterns = await list(lines);
    await writeFixture(tmpDir, { '.repomixignore': `${lines.join('\n')}\n` });

    expect((await list([])).filter((file) => file !== '.repomixignore')).toEqual(withPatterns);
  });

  it('expands braces', async () => {
    expect(await removedBy('**/*.{ts,note}')).toEqual(await removedBy('*.ts', '*.note'));
    expect(await removedBy('foo-{a,b}')).toEqual(['foo-a/1.txt', 'foo-b/2.txt']);
  });

  it('is case-sensitive', async () => {
    execFileSync('git', ['config', 'core.ignoreCase', 'true'], { cwd: tmpDir });

    expect(await removedBy('External/', 'readme.md')).toEqual([]);
  });

  describe('priority', () => {
    it.each(['.gitignore', '.ignore', '.repomixignore'])('wins over a `!` line in a deeper %s', async (name) => {
      await writeFixture(tmpDir, { [`src/${name}`]: '!main.ts\n' });

      expect(await list(['main.ts'])).not.toContain('src/main.ts');
      expect(await list(['src/main.ts'])).not.toContain('src/main.ts');
    });
  });

  it('leaves extglobs as they are', async () => {
    expect(await removedBy('src/!(main).ts')).toEqual([]);
    expect(await removedBy('!(root).note', 'src/@(main|x).ts')).toEqual(['src/main.ts']);
  });

  it('reads a leading `./` and the absolute path of the root as the root', async () => {
    expect(await removedBy('./README.md')).toEqual(['README.md']);
    expect(await removedBy(`${tmpDir.replaceAll('\\', '/')}/src/lib/**`)).toEqual([
      'src/lib/README.md',
      'src/lib/util.ts',
    ]);
  });

  it.each(['', ' ', '/', '#', '\\', '[', 'a[', '***zz', '!(', '{', '{a', '..', '\0'])(
    'does not fail for the pattern %j',
    async (pattern) => {
      vi.spyOn(logger, 'warn').mockImplementation(() => {});

      expect(await removedBy(pattern, 'root.note')).toEqual(['root.note']);
    },
  );

  it('applies to --include and --stdin paths', async () => {
    expect(await list(['README.md'], { include: ['nested/**', 'src/lib/README.md'] })).toEqual(['nested/deep.note']);

    const explicitFiles = ['src/main.ts', 'gen-out/a.txt', 'nested/README.md'].map((file) => path.join(tmpDir, file));
    const { filePaths } = await searchFiles(tmpDir, createConfig(['gen-*/', 'README.md']), explicitFiles);
    expect(filePaths).toEqual(['src/main.ts']);
  });

  it('applies to files outside the root that an include reaches', async () => {
    const include = ['../nested/**'];

    expect(await list(['*.note'], { include }, path.join(tmpDir, 'src'))).toEqual(['../nested/README.md']);
    expect(await list(['/nested'], { include }, path.join(tmpDir, 'src'))).toContain('../nested/README.md');
  });

  it('is relative to the packed subdirectory', async () => {
    await writeFixture(tmpDir, { '.gitignore': '*.ts\n' });

    expect(await list(['/lib', 'util.ts'], {}, path.join(tmpDir, 'src'))).toEqual([]);
  });

  it('applies to the full directory structure', async () => {
    const config = createConfig(['gen-*/', '/lib', '.github']);

    expect(await listFiles(tmpDir, config)).toEqual((await searchFiles(tmpDir, config)).filePaths);
    const directories = await listDirectories(tmpDir, config);
    expect(directories.filter((directory) => ['gen-out', 'lib', '.github'].includes(directory))).toEqual([]);
    expect(directories).toContain('src/lib');
  });

  it('keeps the rules of ignore files that a pattern excludes', async () => {
    await writeFixture(tmpDir, { '.gitignore': 'secret.txt\n' });

    const filePaths = await list(['.*', '.gitignore'], { include: ['.gitignore', '**/*'] });

    expect(filePaths).not.toContain('.gitignore');
    expect(filePaths).not.toContain('secret.txt');
  });

  it('gives watch mode the same files', async () => {
    await writeFixture(tmpDir, { '.gitignore': 'secret.txt\nsrc/lib/\n', 'src/.gitignore': '!main.ts\n' });

    for (const patterns of [['README.md'], ['main.ts', '/lib/'], ['gen-*'], ['/*'], ['./foo-a']]) {
      const isIgnored = await buildWatchIgnoreFilter([tmpDir], createConfig(patterns));
      const isWatched = (file: string): boolean =>
        file.split('/').every((_, index, names) => !isIgnored(path.join(tmpDir, ...names.slice(0, index + 1))));

      const packed = await list(patterns);
      expect(FILES.filter(isWatched).sort()).toEqual(FILES.filter((file) => packed.includes(file)).sort());
    }
  });
});
