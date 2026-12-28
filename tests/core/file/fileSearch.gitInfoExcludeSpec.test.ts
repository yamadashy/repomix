import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { buildWatchIgnoreFilter } from '../../../src/cli/actions/watch/watchIgnore.js';
import { listFiles, searchFiles } from '../../../src/core/file/fileSearch.js';
import { createTempDir } from '../../testing/tempDir.js';
import { createMockConfig, writeFixture } from '../../testing/testUtils.js';

// `.git/info/exclude` is Git's own file, so Git's answer is the expected one in every case here.

const FILES = [
  'root.ts',
  'plain/p.txt',
  'sub/plain/q.txt',
  'gen-out/a.txt',
  'gen-out/deep/b.txt',
  'gen-notes.txt',
  'sub/gen-x/c.txt',
  'src/main.ts',
  'src/lib/util.ts',
  'foo-a/1.txt',
  'foo-{a,b}/2.txt',
  '.hidden/h.txt',
];

const runGit = (cwd: string, ...args: string[]): string =>
  execFileSync(
    'git',
    // An empty core.excludesFile keeps the developer's own global rules out of the comparison
    [
      '-c',
      'core.excludesFile=',
      '-c',
      'user.name=test',
      '-c',
      'user.email=test@example.com',
      '-c',
      'commit.gpgsign=false',
      ...args,
    ],
    { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
  );

const listWithGit = (cwd: string): string[] =>
  runGit(cwd, 'ls-files', '--others', '--exclude-standard', '-z').split('\0').filter(Boolean).sort();

describe('.git/info/exclude', () => {
  let tmpDir: string;

  beforeEach(async () => {
    tmpDir = await createTempDir('repomix-git-info-exclude-', { realpath: true });
    runGit(tmpDir, 'init', '--quiet');
    await writeFixture(tmpDir, Object.fromEntries(FILES.map((file) => [file, 'x\n'])));
  });

  const createConfig = (options: Parameters<typeof createMockConfig>[0] = {}) =>
    createMockConfig({
      cwd: tmpDir,
      ...options,
      ignore: { useDefaultPatterns: false, customPatterns: ['.git', '.git/**'], ...options.ignore },
    });

  const listWithRepomix = async (rootDir = tmpDir, config = createConfig()): Promise<string[]> =>
    (await searchFiles(rootDir, config)).filePaths.sort();

  it.each([
    ['/gen-*/'],
    ['/gen-*'],
    ['gen-*/'],
    ['gen-*'],
    ['plain'],
    ['/plain/'],
    ['/*'],
    ['/*/'],
    ['/src/*'],
    ['src/*/'],
    ['*.ts'],
    ['/.*'],
    ['foo-{a,b}'],
    ['foo-[ab]'],
    ['/*\n!/src/'],
    ['/gen-*/\n!/gen-out/'],
    ['*.txt\n!gen-notes.txt\n# comment\n\nroot.ts  '],
    ['**/lib\r\nplain\r'],
  ])('matches Git for %j', async (content) => {
    await writeFixture(tmpDir, { '.git/info/exclude': content });

    expect(await listWithRepomix()).toEqual(listWithGit(tmpDir));
  });

  it.each([
    ['a .gitignore negation re-includes an excluded file', '*.txt\n', '!gen-notes.txt\n'],
    ['an exclude negation does not re-include a file in .gitignore', '!gen-notes.txt\n', '*.txt\n'],
    ['a .gitignore that starts with a byte order mark', 'plain\n', '\uFEFFgen-notes.txt\n'],
  ])('matches Git when %s', async (_, exclude, gitignore) => {
    await writeFixture(tmpDir, { '.git/info/exclude': exclude, '.gitignore': gitignore });

    expect(await listWithRepomix()).toEqual(listWithGit(tmpDir));
  });

  it('does not re-include files that .repomixignore or a custom pattern excludes', async () => {
    await writeFixture(tmpDir, {
      '.git/info/exclude': '!root.ts\n!src/main.ts\n',
      '.repomixignore': 'root.ts\n',
    });
    const config = createConfig({ ignore: { customPatterns: ['.git/**', 'src/main.ts'] } });

    const filePaths = await listWithRepomix(tmpDir, config);

    expect(filePaths).not.toContain('root.ts');
    expect(filePaths).not.toContain('src/main.ts');
  });

  it('applies in a subdirectory of the repository', async () => {
    await writeFixture(tmpDir, { '.git/info/exclude': '/src/lib/\n' });

    expect(await listWithRepomix(path.join(tmpDir, 'src'))).toEqual(['main.ts']);
  });

  it('applies the exclude file of the main checkout in a worktree', async () => {
    await writeFixture(tmpDir, { '.git/info/exclude': 'plain\n' });
    runGit(tmpDir, 'commit', '--quiet', '--allow-empty', '-m', 'init');
    const worktree = path.join(await createTempDir('repomix-git-worktree-', { realpath: true }), 'wt');
    runGit(tmpDir, 'worktree', 'add', '--quiet', worktree);
    await writeFixture(worktree, { 'keep.ts': 'x\n', 'plain/p.txt': 'x\n' });

    const filePaths = await listWithRepomix(worktree);

    expect(filePaths).toEqual(['keep.ts']);
    expect(filePaths).toEqual(listWithGit(worktree));
  });

  it('is off without useGitignore', async () => {
    await writeFixture(tmpDir, { '.git/info/exclude': 'plain\n' });

    expect(await listWithRepomix(tmpDir, createConfig({ ignore: { useGitignore: false } }))).toContain('plain/p.txt');
  });

  it('does not report a .gitignore that is not there', async () => {
    await writeFixture(tmpDir, { '.git/info/exclude': 'plain\n' });

    const include = ['.gitignore', path.posix.join(tmpDir.replaceAll('\\', '/'), '.gitignore'), 'root.ts'];
    expect(await listWithRepomix(tmpDir, createConfig({ include }))).toEqual(['root.ts']);
    const fromSubdirectory = createConfig({ include: ['../.gitignore', 'main.ts'] });
    expect(await listWithRepomix(path.join(tmpDir, 'src'), fromSubdirectory)).toEqual(['main.ts']);
    expect(await listFiles(tmpDir, createConfig())).not.toContain('.gitignore');
    await expect(fs.stat(path.join(tmpDir, '.gitignore'))).rejects.toThrow();
  });

  it.skipIf(process.platform === 'win32')('does not report it from a symbolic link to a subdirectory', async () => {
    await writeFixture(tmpDir, { '.git/info/exclude': 'plain\n' });
    await fs.symlink('src/lib', path.join(tmpDir, 'link'));

    const config = createConfig({ include: ['../.gitignore', 'util.ts'] });
    expect(await listWithRepomix(path.join(tmpDir, 'link'), config)).toEqual(['util.ts']);
  });

  it('keeps the files of a directory named .gitignore', async () => {
    await writeFixture(tmpDir, { '.git/info/exclude': 'plain\n', '.gitignore/keep.ts': 'x\n' });

    expect(await listWithRepomix()).toContain('.gitignore/keep.ts');
  });

  it('ignores a directory in place of the exclude file', async () => {
    await fs.rm(path.join(tmpDir, '.git/info/exclude'), { force: true });
    await fs.mkdir(path.join(tmpDir, '.git/info/exclude'), { recursive: true });

    expect(await listWithRepomix()).toEqual([...FILES].sort());
  });

  it.skipIf(process.platform === 'win32').each([
    ['info/exclude', '.git/info/exclude'],
    ['commondir', 'git-dir/commondir'],
  ])('does not wait for a named pipe in place of %s', async (_, pipe) => {
    if (pipe.startsWith('git-dir')) {
      await fs.rm(path.join(tmpDir, '.git'), { recursive: true });
      await writeFixture(tmpDir, { '.git': 'gitdir: git-dir\n', 'git-dir/HEAD': 'x\n' });
    }
    await fs.rm(path.join(tmpDir, pipe), { force: true });
    await fs.mkdir(path.dirname(path.join(tmpDir, pipe)), { recursive: true });
    execFileSync('mkfifo', [path.join(tmpDir, pipe)]);

    expect(await listWithRepomix()).toContain('root.ts');
  });

  describe('when confined to the root directory', () => {
    const listConfined = async (): Promise<string[]> =>
      (await searchFiles(tmpDir, createConfig(), undefined, true)).filePaths;

    it('applies an exclude file inside it', async () => {
      await writeFixture(tmpDir, { '.git/info/exclude': 'plain\n' });

      expect(await listConfined()).not.toContain('plain/p.txt');
    });

    it('does not follow a .git file to rules outside it', async () => {
      const outside = await createTempDir('repomix-git-outside-', { realpath: true });
      await writeFixture(outside, { 'info/exclude': 'plain\n' });
      await fs.rm(path.join(tmpDir, '.git'), { recursive: true });
      await writeFixture(tmpDir, { '.git': `gitdir: ${outside}\n` });

      expect(await listWithRepomix()).not.toContain('plain/p.txt');
      expect(await listConfined()).toContain('plain/p.txt');
    });

    it.skipIf(process.platform === 'win32')('does not follow a symbolic link to rules outside it', async () => {
      const outside = await createTempDir('repomix-git-outside-', { realpath: true });
      await writeFixture(outside, { rules: 'plain\n' });
      await fs.rm(path.join(tmpDir, '.git/info/exclude'), { force: true });
      await fs.mkdir(path.join(tmpDir, '.git/info'), { recursive: true });
      await fs.symlink(path.join(outside, 'rules'), path.join(tmpDir, '.git/info/exclude'));

      expect(await listWithRepomix()).not.toContain('plain/p.txt');
      expect(await listConfined()).toContain('plain/p.txt');
    });
  });

  it('watches files brought back by .repomixignore', async () => {
    await writeFixture(tmpDir, { '.git/info/exclude': '*.ts\n', '.repomixignore': '!root.ts\n' });

    expect(await listWithRepomix()).toContain('root.ts');
    const isIgnored = await buildWatchIgnoreFilter([tmpDir], createConfig());
    expect(isIgnored(path.join(tmpDir, 'root.ts'))).toBe(false);
    expect(isIgnored(path.join(tmpDir, 'src', 'main.ts'))).toBe(true);
  });

  it('gives watch mode the same rules', async () => {
    await writeFixture(tmpDir, { '.git/info/exclude': '/*\n!/src/\n' });

    const isIgnored = await buildWatchIgnoreFilter([tmpDir], createConfig());

    expect(isIgnored(path.join(tmpDir, 'gen-out', 'a.txt'))).toBe(true);
    expect(isIgnored(path.join(tmpDir, 'src'))).toBe(false);
    expect(isIgnored(path.join(tmpDir, 'src', 'main.ts'))).toBe(false);
  });
});
