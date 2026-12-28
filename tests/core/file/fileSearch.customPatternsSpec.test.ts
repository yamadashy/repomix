import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buildWatchIgnoreFilter } from '../../../src/cli/actions/watch/watchIgnore.js';
import { getIgnorePatterns, listDirectories, listFiles, searchFiles } from '../../../src/core/file/fileSearch.js';
import { logger } from '../../../src/shared/logger.js';
import { createTempDir } from '../../testing/tempDir.js';
import { createMockConfig, writeFixture } from '../../testing/testUtils.js';

// Custom patterns match what Git's own patterns (`-x`) match, so Git's answer is the expected one.
// `!` patterns bring back what earlier custom patterns exclude, but nothing that ignore files exclude.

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
    [['app/(auth)/**']],
    [['app/\\(auth\\)/**']],
    [['(auth)']],
    [['/*/**']],
    [['src/**/']],
    [['**/']],
    [['/**', '!/src', '!/src/main.ts']],
    [['/*', '!/src/']],
    [['*.md', '!README.md']],
    [['*.md', '!/README.md']],
    [['!README.md', '*.md']],
    [['*.md', '!README.md', '/README.md']],
    [['src/', '!src/main.ts']],
    [['src/**', '!src/main.ts']],
    [['src/*', '!src/lib/', 'util.ts']],
    [['gen-*', '!gen-*/']],
    [['*', '!*/', '!*.ts']],
    [['.*/**', '!.github']],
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
    expect(await removedBy('*.md', '!{nested,src/lib}/README.md')).toEqual(['README.md']);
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

  describe('`!` patterns', () => {
    it.each([
      [['.env.*', '!.env.example'], ['.env.local']],
      [['.env*', '!.env.example'], ['.env.local']],
      [['.env*', '!*.env.example'], ['.env.local']],
      [
        ['.env*', '!/.env.example'],
        ['.env.local', 'server/.env.example'],
      ],
      [['**/.env', '**/.env.*', '!**/.env.example', '!**/.env.sample', '!**/.env.template'], ['.env.local']],
      [['**/.env.*', '!.env.example'], ['.env.local']],
      [
        ['.env.*', '!.env.example', 'server/'],
        ['.env.local', 'server/.env.example'],
      ],
    ])('leaves out only the right .env files for %j', async (patterns, expected) => {
      const envFiles = ['.env.example', '.env.local', 'server/.env.example'];
      await writeFixture(tmpDir, Object.fromEntries(envFiles.map((file) => [file, 'x\n'])));

      const filePaths = await list(patterns);

      expect(envFiles.filter((file) => !filePaths.includes(file))).toEqual(expected);
      expect(filePaths).toEqual(listWithGit(tmpDir, patterns));
    });

    it.each(['.gitignore', '.git/info/exclude', '.ignore', '.repomixignore', 'sub/.gitignore'])(
      'does not bring back a file that %s excludes',
      async (name) => {
        await writeFixture(tmpDir, { [name]: 'secret.txt\n' });

        expect(await list(['*.txt', '!secret.txt'])).not.toContain('sub/secret.txt');
      },
    );

    it('does not bring back files of the built-in list', async () => {
      await writeFixture(tmpDir, { 'node_modules/a.js': 'x\n', 'package-lock.json': '{}\n' });

      const filePaths = await list(['*.js', '*.json', '!node_modules/', '!a.js', '!package-lock.json']);

      expect(filePaths).not.toContain('node_modules/a.js');
      expect(filePaths).not.toContain('package-lock.json');
    });

    it('keeps the rules of an ignore file that a pattern excludes', async () => {
      await writeFixture(tmpDir, { '.gitignore': 'secret.txt\n' });

      const filePaths = await list(['.*', '!.github']);

      expect(filePaths).toContain('.github/ci.yml');
      expect(filePaths).not.toContain('.gitignore');
      expect(filePaths).not.toContain('secret.txt');
    });

    it('applies to --include, --stdin, subdirectories, files outside the root and absolute paths', async () => {
      const patterns = ['*.md', '*.note', '!README.md'];
      const { filePaths } = await searchFiles(
        tmpDir,
        createConfig(patterns),
        ['README.md', 'root.note'].map((file) => path.join(tmpDir, file)),
      );

      expect(filePaths).toEqual(['README.md']);
      expect(await list(patterns, { include: ['nested/**'] })).toEqual(['nested/README.md']);
      expect(await list(patterns, {}, path.join(tmpDir, 'nested'))).toEqual(['README.md']);
      expect(await list(patterns, { include: ['../nested/**'] }, path.join(tmpDir, 'src'))).toEqual([
        '../nested/README.md',
      ]);
      expect(await list([`${tmpDir.replaceAll('\\', '/')}/nested/**`, '!zzz'])).not.toContain('nested/README.md');
    });

    it('applies to the directory lists', async () => {
      await writeFixture(tmpDir, { 'src/keep/.hidden': 'x\n', 'src/drop/.hidden': 'x\n', 'lib/drop/.hidden': 'x\n' });
      const config = createConfig(['src/*', '/lib/', '!src/keep/', '!src/lib/'], {
        output: { includeEmptyDirectories: true },
      });

      const directories = await listDirectories(tmpDir, config);
      expect(directories.filter((directory) => /^(src|lib)/.test(directory)).sort()).toEqual([
        'src',
        'src/keep',
        'src/lib',
      ]);
      expect((await searchFiles(tmpDir, config)).emptyDirPaths).toEqual(['src/keep']);
      expect(await listFiles(tmpDir, config)).toEqual((await searchFiles(tmpDir, config)).filePaths);
    });
  });

  // Issue 2233
  it('reads parentheses in a pattern as part of the name', async () => {
    const files = [
      'app/(marketing)/page.tsx',
      'app/marketing/real.tsx',
      'report (1).txt',
      'report 1.txt',
      'a(copy).txt',
    ];
    await writeFixture(tmpDir, Object.fromEntries(files.map((file) => [file, 'x\n'])));
    const removed = async (...patterns: string[]) => {
      const filePaths = await list(patterns);
      return files.filter((file) => !filePaths.includes(file));
    };

    for (const pattern of ['app/(marketing)/**', 'app/(marketing)/', '(marketing)', 'app/\\(marketing\\)/**']) {
      expect(await removed(pattern), pattern).toEqual(['app/(marketing)/page.tsx']);
      expect(await removed(pattern, '!missing'), pattern).toEqual(['app/(marketing)/page.tsx']);
    }
    expect(await removed('app/marketing/**')).toEqual(['app/marketing/real.tsx']);
    expect(await removed('report (1).txt')).toEqual(['report (1).txt']);
    // `*(` starts an extglob, so the parentheses need a backslash there
    expect(await removed('*\\(copy\\).txt')).toEqual(['a(copy).txt']);
  });

  describe('with and without an unrelated `!` pattern', () => {
    const names = ['(a)', '[id]', '[ab]x', '[i!]', '[...slug]', '[[...slug]]', '[a-c]', 'a', 'b', 'c', 'd', 'i', '7'];
    const files = names.flatMap((name) => [`${name}.js`, `app/${name}/page.ts`, `top-${name}/x.js`]);

    // The number of files each pattern excludes, so that the comparison is not between two empty lists
    it.each([
      ['app/(a)/**', 1],
      ['(a)', 1],
      ['app/[id]/**', 3],
      ['[id]', 3],
      ['/app/[id]/', 3],
      ['[id].js', 3],
      ['top-[id]', 3],
      ['app/[ab]x/**', 1],
      ['app/[...slug]/**', 0],
      ['app/[[...slug]]/**', 0],
      ['app/[a-c]/**', 3],
      ['app/[a(d)]/**', 2],
      ['app/[b(|)]/**', 1],
      ['app/[^a-c]/**', 3],
      ['app/[[:digit:]]/**', 1],
      ['app/\\[id\\]/**', 1],
      ['app/\\[...slug\\]/**', 1],
      ['*.(js|ts)', 39],
      ['app/a/*.(js|ts)', 1],
      ['(app/a|top-b)/*.(js|ts)', 2],
      ['app/[i!]/**', 2],
      ['a.js|b.js', 2],
      ['**/x.js|**/page.ts', 26],
      ['app/a|top-(a|b)/', 3],
      ['app/a/|!(a).js', 13],
      ['!(a).js', 12],
      ['/!(a).js', 12],
      ['app/!(a)/**', 12],
      ['app/@(a|b)/**', 2],
      ['/app/@(a|b)/**', 2],
      ['app/{a,b}/**', 2],
      ['{a,b}', 2],
      ['top-*', 13],
      ['top-*/', 13],
      ['/app/', 13],
      ['./app', 13],
    ])('excludes the same files for %s', async (pattern, count) => {
      await writeFixture(tmpDir, Object.fromEntries(files.map((file) => [file, 'x\n'])));
      const all = await list([]);

      const filePaths = await list([pattern]);

      expect(await list([pattern, '!missing'])).toEqual(filePaths);
      expect(files.filter((file) => !filePaths.includes(file))).toHaveLength(count);
      expect(all).toEqual(expect.arrayContaining(files));
    });

    it('brings back both readings of `[id]`', async () => {
      await writeFixture(tmpDir, Object.fromEntries(files.map((file) => [file, 'x\n'])));

      const filePaths = await list(['app/*/', '!app/[id]/']);

      expect(files.filter((file) => file.startsWith('app/') && filePaths.includes(file))).toEqual([
        'app/[id]/page.ts',
        'app/d/page.ts',
        'app/i/page.ts',
      ]);
    });
  });

  it('reads `!` and `#` after a leading slash as part of the name', async () => {
    await writeFixture(tmpDir, { '!a.md': 'x\n', '#b.md': 'x\n', 'c.md': 'x\n' });

    // A leading backslash would be an absolute path on Windows
    const globs = await getIgnorePatterns(tmpDir, createConfig(['/!a.md', './#b.md']));
    expect(globs.filter((glob) => glob.startsWith('\\'))).toEqual([]);

    for (const patterns of [['/!a.md'], ['/#b.md'], ['/!a.md', '/#b.md', '!missing']]) {
      const isIgnored = await buildWatchIgnoreFilter([tmpDir], createConfig(patterns));
      const isWatched = (file: string) => !isIgnored(path.join(tmpDir, file));

      expect(await list(patterns)).toEqual(listWithGit(tmpDir, patterns));
      expect(['!a.md', '#b.md', 'c.md'].filter(isWatched)).toEqual(
        ['!a.md', '#b.md', 'c.md'].filter((file) => !patterns.includes(`/${file}`)),
      );
    }
  });

  it('keeps alternatives in parentheses', async () => {
    expect(await removedBy('*.(note|ts)')).toEqual(await removedBy('*.{note,ts}'));
  });

  it('does not slow down on a long run of parentheses', async () => {
    const start = performance.now();
    const runs = ['('.repeat(200_000), '[('.repeat(100_000), '['.repeat(200_000), `(/${'|'.repeat(200_000)}`];
    await getIgnorePatterns(tmpDir, createConfig(runs));

    // Quadratic matching takes about a minute here
    expect(performance.now() - start).toBeLessThan(5_000);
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

  it.each(['', ' ', '/', '#', '\\', '[', 'a[', '!', '()', '***zz', '!(', '{', '{a', '..', '\0'])(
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

  it('splits a pattern at `|`, but does not read a later alternative as a `!` pattern', async () => {
    expect(await removedBy('*.note|gen-*')).toEqual(await removedBy('*.note', 'gen-*'));
    expect(await removedBy('*.note', '!root.note|deep.note')).toEqual([]);
    expect(await removedBy('*.note', 'x|!root.note')).toEqual(await removedBy('*.note'));
  });

  describe('an absolute include in the root', () => {
    // The names of the root also match patterns, so they must not take part in the match
    it.each(['tests', 'my[app]', '(tests)', 'a {b}', '!tests'])(
      'gives the same files as a relative one in %s',
      async (name) => {
        const rootDir = path.join(tmpDir, name);
        const files = ['a.txt', 'b.md', 'sub/a.txt', 'sub/y.md', '!x/z.md'];
        await writeFixture(rootDir, Object.fromEntries(files.map((file) => [file, 'x\n'])));

        for (const customPatterns of [['tests', 'app', name], ['/a.txt'], ['*.txt', '!/a.txt'], ['sub/a.txt'], []]) {
          for (const include of ['**', '', 'sub', 'sub/', 'sub/**', '*.md', '{sub,x}/**', '!x/**', 'missing/**']) {
            const relative = await list(customPatterns, { include: [`./${include || '**'}`] }, rootDir);

            for (const separator of new Set(['/', path.sep])) {
              const root = rootDir.replaceAll(path.sep, separator);
              expect(await list(customPatterns, { include: [`${root}${separator}${include}`] }, rootDir)).toEqual(
                relative,
              );
            }
          }
        }
        expect(await list([], { include: [rootDir] }, rootDir)).toEqual([...files].sort());
        expect(await list([], { include: ['**', `!${rootDir}/sub/**`] }, rootDir)).toEqual([
          '!x/z.md',
          'a.txt',
          'b.md',
        ]);
      },
    );

    it('works through a symlink to the root and leaves other roots alone', async () => {
      const link = path.join(await createTempDir('repomix-link-', { realpath: true }), 'link');
      await fs.symlink(path.join(tmpDir, 'src'), link, 'junction');

      expect(await list(['link'], { include: [`${link}/lib/**`] }, path.join(tmpDir, 'src'))).toEqual([
        'lib/README.md',
        'lib/util.ts',
      ]);
      const nested = `${tmpDir.replaceAll('\\', '/')}/nested`;
      const outside = await list([], { include: [`${nested}/**`] }, path.join(tmpDir, 'src'));
      expect(outside.map((file) => path.basename(file))).toEqual(['README.md', 'deep.note']);
      expect(await list([nested], { include: [`${nested}/**`] }, path.join(tmpDir, 'src'))).toEqual([]);
    });
  });

  it('does not match a leading slash against the folders above the root', async () => {
    const root = tmpDir.replaceAll('\\', '/');
    const parent = path.posix.dirname(root);
    const top = `/${root.split('/')[1]}`;
    for (const pattern of [root, `${root}/`, `${root}/**`, `${root}/*`, `${root}/**/`]) {
      expect(await removedBy(pattern.replace(/^[A-Za-z]:/, ''))).toEqual([]);
    }
    for (const pattern of [parent, `${parent}/`, `${parent}/**`, `${parent}/**/README.md`, `${top}/**`, `${top}/`]) {
      expect(await removedBy(pattern.replace(/^[A-Za-z]:/, ''))).toEqual([]);
      expect(await removedBy(pattern.replace(/^[A-Za-z]:/, ''), '!missing')).toEqual([]);
    }
  });

  it('keeps an absolute path below the root', async () => {
    const root = tmpDir.replaceAll('\\', '/');
    for (const rest of ['src/lib/**', 'src/lib', 'src/lib/', '**/*.note', 'app/(auth)/**', '*.txt']) {
      expect(await removedBy(`${root}/${rest}`)).toEqual(await removedBy(`/${rest}`));
      expect(await removedBy(`${root}/${rest}`, '!missing')).toEqual(await removedBy(`/${rest}`));
    }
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

    for (const patterns of [
      ['README.md'],
      ['main.ts', '/lib/'],
      ['gen-*'],
      ['/*'],
      ['./foo-a'],
      ['/*', '!/src/'],
      ['*.md', '!README.md'],
      ['app/(auth)/'],
      ['/!(README).note'],
      ['/!(README).md'],
    ]) {
      const isIgnored = await buildWatchIgnoreFilter([tmpDir], createConfig(patterns));
      const isWatched = (file: string): boolean =>
        file.split('/').every((_, index, names) => !isIgnored(path.join(tmpDir, ...names.slice(0, index + 1))));

      const packed = await list(patterns);
      expect(FILES.filter(isWatched).sort()).toEqual(FILES.filter((file) => packed.includes(file)).sort());
    }
  });
});
