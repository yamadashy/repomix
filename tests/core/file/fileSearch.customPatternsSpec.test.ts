import { execFileSync } from 'node:child_process';
import nodeFs from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buildWatchIgnoreFilter } from '../../../src/cli/actions/watch/watchIgnore.js';
import { getIgnorePatterns, listDirectories, listFiles, searchFiles } from '../../../src/core/file/fileSearch.js';
import { logger } from '../../../src/shared/logger.js';
import { toPosixPath } from '../../../src/shared/pathUtils.js';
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
  // A directory-only rule must keep regular files of the same name.
  'x',
  'a/x',
  'b/x/child',
  'bin/(auth)',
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
    [['x/']],
    [['/x/']],
    [['a/x/']],
    [['src/./lib/']],
    [['src/../lib/']],
    [['**/x/']],
    [['x/**']],
    [['**/x/**']],
    [['**/x/**', '!absent']],
    [['**/x/**', '!b/x/child']],
    [['**/x/**', 'x']],
    [['x*/']],
    [['(auth)/']],
    [['x/', '!absent']],
    [['x/', '!b/x/']],
    [['/*/**/(x)/', '!x']],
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

  it.each([[['x/']], [['**/x/**']], [['**/x/**', '!absent']], [['**/x/**', '!b/x/child']]])(
    'keeps files named x and omits even empty x directories for %j',
    async (patterns) => {
      await fs.mkdir(path.join(tmpDir, 'empty', 'x'), { recursive: true });
      const config = createConfig(patterns, { output: { includeEmptyDirectories: true } });
      const expected = listWithGit(tmpDir, patterns);
      const { filePaths, emptyDirPaths } = await searchFiles(tmpDir, config);

      expect(filePaths.sort()).toEqual(expected);
      expect((await listFiles(tmpDir, config)).sort()).toEqual(expected);
      expect(emptyDirPaths).not.toContain('empty/x');
      expect((await listDirectories(tmpDir, config)).filter((dir) => dir.endsWith('/x'))).toEqual([]);
    },
  );

  it('keeps regular files named like default directories, unless another rule names the file', async () => {
    const names = [
      'build',
      'dist',
      'target',
      'vendor',
      'coverage',
      'tmp',
      'logs',
      'out',
      'pkg/target',
      'pkg/node_modules',
    ];
    await writeFixture(tmpDir, Object.fromEntries(names.map((name) => [name, 'keep'])));
    await writeFixture(tmpDir, { 'node_modules/lib/index.js': 'skip', 'crate/target/debug/bin': 'skip' });
    const expected = [...FILES, ...names].sort();
    expect(await list([])).toEqual(expected);
    expect(await list(['build', '**/target'])).toEqual(
      expected.filter((file) => file !== 'build' && !file.endsWith('target')),
    );
  });

  it('checks the type for an absolute directory rule below the root', async () => {
    const root = toPosixPath(tmpDir);
    expect(await list([`${root}/a/x/`, `${root}/b/x/`])).toEqual(listWithGit(tmpDir, ['a/x/', 'b/x/']));
  });

  it('skips reading ignored directories during both ignore-file discovery and file search', async () => {
    await writeFixture(tmpDir, { 'pkg/node_modules/lib/index.js': 'skip', 'pkg/target/debug/bin': 'skip' });
    const read = vi.spyOn(nodeFs, 'readdir');
    await list(['**/x/**']);
    const directories = read.mock.calls.map(([dir]) => toPosixPath(path.relative(tmpDir, String(dir))));
    expect(directories).toContain('pkg');
    expect(directories).not.toContain('b/x');
    expect(directories).not.toContain('pkg/node_modules');
    expect(directories).not.toContain('pkg/target');
  });

  it('applies default directory patterns below the root for absolute includes', async () => {
    const root = path.join(tmpDir, 'target');
    await writeFixture(root, { build: 'keep', 'vendor/test': 'skip', 'pkg/target': 'keep' });
    const prefix = toPosixPath(root);
    for (const include of [[`${prefix}/**`], [`${prefix}/build`, `${prefix}/vendor/test`, `${prefix}/pkg/target`]]) {
      expect(await list([], { include }, root)).toEqual([`${prefix}/build`, `${prefix}/pkg/target`]);
    }
  });

  it('keeps any-depth default exclusions for absolute includes outside the root', async () => {
    const root = path.join(tmpDir, 'target');
    await fs.mkdir(root);
    await writeFixture(tmpDir, { 'pkg/target': 'keep', 'pkg/crate/target/debug/bin': 'skip' });
    const prefix = toPosixPath(tmpDir);
    const include = [`${prefix}/pkg/**`, `${prefix}/pkg/crate/target/debug/bin`];
    expect(await list([], { include }, root)).toEqual([`${prefix}/pkg/target`]);
  });

  it('ignores target inside a sibling include without matching an ancestor named target', async () => {
    const parent = path.join(tmpDir, 'target');
    const root = path.join(parent, 'src');
    await fs.mkdir(root, { recursive: true });
    await writeFixture(parent, { 'pkg/keep.ts': 'keep', 'pkg/target/debug/bin': 'skip' });

    for (const prefix of ['../pkg', `${toPosixPath(parent)}/pkg`]) {
      for (const include of [`${prefix}/**`, `${prefix}/keep.ts`]) {
        expect(await list([], { include: [include] }, root)).toEqual([`${prefix}/keep.ts`]);
      }
    }
  });

  it.skipIf(process.platform === 'win32')('keeps absolute dot segments at the filesystem root', async () => {
    expect(await list(['/../'])).toEqual([]);
    expect(await list(['/./', '!absent'])).toEqual([]);
  });

  it('reads ignore files when the root is reached through a symlink', async () => {
    const root = path.join(tmpDir, 'real');
    const link = path.join(tmpDir, 'link');
    await writeFixture(root, {
      '.repomixignore': 'secret.txt\n',
      'src/.gitignore': 'nested.txt\n',
      'src/secret.txt': 'ignored',
      'src/nested.txt': 'ignored',
      'src/ok.ts': 'keep',
    });
    await fs.symlink(root, link, 'junction');

    for (const patterns of [['/*', '!/src/'], ['real/']]) {
      const files = await list(patterns, {}, link);
      expect(files.filter((file) => file.startsWith('src/'))).toEqual(['src/.gitignore', 'src/ok.ts']);
    }
  });

  it('applies an absolute directory rule to includes outside the root', async () => {
    const root = path.join(tmpDir, 'src');
    const other = `${toPosixPath(tmpDir)}/b`;
    await writeFixture(tmpDir, { 'b/keep.ts': 'keep' });

    for (const include of ['../b/**', `${other}/**`]) {
      for (const patterns of [[`${other}/x/`], [`${other}/x/`, '!absent']]) {
        const files = await list(patterns, { include: [include] }, root);
        expect(files.map((file) => path.resolve(root, file))).toEqual([path.join(tmpDir, 'b/keep.ts')]);
      }
    }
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
    expect(await removedBy('(cache|src)/*/')).toEqual(await removedBy('src/lib/'));
  });

  it('keeps files named by converted directory-only groups and literal exclamations', async () => {
    await writeFixture(tmpDir, { '!lit': 'keep' });
    for (const patterns of [
      ['/!lit/', '/(x|src)/'],
      ['/!lit/', '/(x|src)/', '!absent'],
    ]) {
      const files = await list(patterns);
      expect(files).toEqual(expect.arrayContaining(['!lit', 'x']));
      expect(files).not.toContain('src/main.ts');
    }
  });

  it.each([
    ['/!lit/', ['!lit/a.txt']],
    ['/(cache|src)/', ['cache/a.txt', 'src/a.txt', 'src/lib/a.ts']],
    ['/a\\ b/', ['a b/a.txt']],
    ['src/./lib/', []],
  ] as const)('applies %s consistently in pack and watch mode', async (pattern, excluded) => {
    const files = ['!lit/a.txt', 'cache/a.txt', 'src/a.txt', 'a b/a.txt', 'src/lib/a.ts', 'ok.txt'];
    await writeFixture(tmpDir, Object.fromEntries(files.map((file) => [file, 'x\n'])));
    const packed = await list([pattern]);
    const isIgnored = await buildWatchIgnoreFilter([tmpDir], createConfig([pattern]));

    expect(files.filter((file) => !packed.includes(file))).toEqual(excluded);
    expect(files.filter((file) => isIgnored(path.join(tmpDir, file)))).toEqual(excluded);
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

  it('always excludes what a pattern with a `|` outside of parentheses matches in fast-glob', async () => {
    const patterns = [
      '**/*.note|**/*.ts',
      '{*.note|gen-*,x}',
      '**/(@(root|deep)|x).note',
      '[r\\]|x]oot.note|x',
      'x|**/*.txt',
    ];
    for (const pattern of patterns) {
      const removed = await removedBy(pattern);

      expect(removed).not.toEqual([]);
      expect(await removedBy(pattern, '!root.note')).toEqual(removed);
    }
    expect(await removedBy('*.note', 'x|!root.note')).toEqual(await removedBy('*.note'));
    expect(await removedBy('*.note', '!root.note|(a|b)')).toEqual(await removedBy('*.note'));
  });

  it('gives the same files for an absolute include as for a relative one', async () => {
    const rootDir = path.join(tmpDir, 'tests');
    const root = toPosixPath(rootDir);
    await writeFixture(rootDir, {
      'a.txt': 'x\n',
      'b.md': 'x\n',
      'sub/a.txt': 'x\n',
      'sub/tests/y.md': 'x\n',
      'bin/tests': 'x\n',
    });

    for (const patterns of [
      ['tests'],
      ['tests/'],
      ['**/tests/**'],
      ['/a.txt'],
      ['*.txt', '!/a.txt'],
      ['sub/a.txt'],
      [],
    ]) {
      const filePaths = await list(patterns, { include: [`${root}/**`] }, rootDir);

      expect(filePaths.map((file) => toPosixPath(path.relative(rootDir, file)))).toEqual(
        await list(patterns, { include: ['**'] }, rootDir),
      );
    }
  });

  it('leaves absolute includes as they are when some are outside the root', async () => {
    const root = toPosixPath(tmpDir);
    const include = [`${root}/src/**`, `${root}/nested/**`, `!${root}/nested/README.md`, `!${root}/**/util.ts`];

    const filePaths = await list([], { include }, path.join(tmpDir, 'src'));

    expect(filePaths.map((file) => toPosixPath(path.relative(tmpDir, file))).sort()).toEqual([
      'nested/deep.note',
      'src/lib/README.md',
      'src/main.ts',
    ]);
  });

  it('reads a leading slash as the root when the absolute path covers the root', async () => {
    const root = toPosixPath(tmpDir).replace(/^[A-Za-z]:/, '');
    const parent = path.posix.dirname(root);
    for (const pattern of [root, `${root}/`, `${root}/**`, `${root}/*`, `${parent}/`, `${parent}/**`, '/*/**']) {
      expect(await removedBy(pattern)).toEqual(pattern === '/*/**' ? await removedBy('./*/**') : []);
    }
  });

  it('keeps an absolute pattern that matches only some files in the root', async () => {
    const root = toPosixPath(tmpDir);
    const parent = path.posix.dirname(root);
    for (const [pattern, expected] of [
      [`${root}/src/lib/**`, ['src/lib/README.md', 'src/lib/util.ts']],
      [`${parent}/**/*.note`, ['nested/deep.note', 'root.note']],
      [`${root}/{src,lib}/*.ts`, ['lib/a.ts', 'src/main.ts']],
    ] as const) {
      expect(await removedBy(pattern)).toEqual(expected);
      expect(await removedBy(pattern, '!missing')).toEqual(expected);
    }
  });

  it('applies to files outside the root that an include reaches', async () => {
    const include = ['../nested/**'];

    expect(await list(['*.note'], { include }, path.join(tmpDir, 'src'))).toEqual(['../nested/README.md']);
    expect(await list(['/nested'], { include }, path.join(tmpDir, 'src'))).toContain('../nested/README.md');
  });

  it.skipIf(process.platform === 'win32')('keeps a backslash as part of a name', async () => {
    const file = 'nested/service\\private.pem';
    await writeFixture(tmpDir, { [file]: 'x\n' });
    const patterns = ['**/service*.pem', '!public.pem'];

    expect(listWithGit(tmpDir, patterns)).not.toContain(file);
    expect(await list([])).toContain(file);
    expect(await list(patterns)).not.toContain(file);
    expect(await list(['**/service*.pem'], { include: [`${tmpDir}/**`] })).toEqual(
      expect.not.arrayContaining([expect.stringContaining('private.pem')]),
    );
  });

  it('is relative to the packed subdirectory', async () => {
    await writeFixture(tmpDir, { '.gitignore': '*.ts\n' });

    expect(await list(['/lib', 'util.ts'], {}, path.join(tmpDir, 'src'))).toEqual([]);
  });

  it.each(['.[!.]*/', '?*/', '??/', '..*/'])('reads the parent .gitignore when %s can match ../', async (pattern) => {
    await writeFixture(tmpDir, { '.gitignore': 'secret.txt\n', 'pkg/secret.txt': 'ignored', 'pkg/a.ts': 'keep' });

    expect(await list([pattern], {}, path.join(tmpDir, 'pkg'))).toEqual(['a.ts']);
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
