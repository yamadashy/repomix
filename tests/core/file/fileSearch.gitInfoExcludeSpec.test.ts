import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { buildWatchIgnoreFilter } from '../../../src/cli/actions/watch/watchIgnore.js';
import { searchFiles } from '../../../src/core/file/fileSearch.js';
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
    ['-c', 'core.excludesFile=', '-c', 'user.name=test', '-c', 'user.email=test@example.com', ...args],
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

    expect(await listWithRepomix(tmpDir, createConfig({ include: ['.gitignore', 'root.ts'] }))).toEqual(['root.ts']);
    await expect(fs.stat(path.join(tmpDir, '.gitignore'))).rejects.toThrow();
  });

  it('gives watch mode the same rules', async () => {
    await writeFixture(tmpDir, { '.git/info/exclude': '/*\n!/src/\n' });

    const isIgnored = await buildWatchIgnoreFilter([tmpDir], createConfig());

    expect(isIgnored(path.join(tmpDir, 'gen-out', 'a.txt'))).toBe(true);
    expect(isIgnored(path.join(tmpDir, 'src'))).toBe(false);
    expect(isIgnored(path.join(tmpDir, 'src', 'main.ts'))).toBe(false);
  });
});
