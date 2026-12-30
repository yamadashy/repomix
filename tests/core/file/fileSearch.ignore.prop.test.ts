import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import * as fc from 'fast-check';
import { expect, test } from 'vitest';
import { buildCliConfig } from '../../../src/cli/actions/defaultAction.js';
import { mergeConfigs } from '../../../src/config/configLoad.js';
import { searchFiles } from '../../../src/core/file/fileSearch.js';
import { toPosixPath } from '../../../src/shared/pathUtils.js';
import { createTempDir } from '../../testing/tempDir.js';
import { writeFixture } from '../../testing/testUtils.js';

// Each directory name also occurs below another directory. For a trailing slash we
// need both a matching directory and a regular file of the same name.
const folders = ['gen', 'work'] as const;
const files = [
  ...[...folders, 'artifacts', 'src', 'docs', 'cache'].flatMap((dir) => [
    `${dir}/main.ts`,
    `${dir}/lib/index.ts`,
    `${dir}/deep/lib/b.md`,
    `pkg/${dir}/other.ts`,
    `files/${dir}`,
  ]),
  ...['!lit', '!data', 'a b', 'c d', '(app)', '[id]', 'i', '.hidden'].flatMap((dir) => [
    `${dir}/page.ts`,
    `pkg/${dir}/page.ts`,
  ]),
  ...['a', 'b', 'z', 'aa', '.note', 'Case', '#tag', '!tag'].flatMap((name) => [`${name}.ts`, `pkg/${name}.ts`]),
  // A contents rule can match a directory and a regular file at different depths.
  'tool',
  'files/tool',
  'pkg/tool/child.ts',
  '!script',
  'manual',
  'draft/keep.ts',
  'draft/drop.ts',
  'draft/sub/keep.ts',
  '#comment.ts',
  'outside.md',
  'state.cache',
  'pkg/state.cache',
];

const ignoreFiles = ['.gitignore', '.ignore', '.repomixignore', '.git/info/exclude'] as const;
const sourceArb = fc.oneof(fc.constantFrom('cli', 'config'), fc.constantFrom(...ignoreFiles));
const folderArb = fc.constantFrom(...folders);
const rulesArb = fc
  .record({
    source: sourceArb,
    crlf: fc.boolean(),
    include: fc.constantFrom('', '**/*.ts', '**/*.{ts,md},files/**', 'src/**,pkg/**'),
    absolute: fc.boolean(),
    absoluteInside: fc.boolean(),
    // Excluding the parent blocks !draft/keep.ts. Excluding just its contents permits it.
    parent: fc.constantFrom('draft/', 'draft/*', 'draft/**'),
    ordered: fc.boolean(),
    contents: fc.constantFrom('tool/**', '**/tool/**', 'files/tool/**'),
    folder: fc.tuple(folderArb, fc.constantFrom('', '/', '**/'), fc.constantFrom('', '/', '/**/')),
    nested: fc.constantFrom('./lib/', '**/lib/', 'deep/**'),
    root: fc.constantFrom('/!lit/', '/!data/', '/!script/', '/a\\ b/', '/c\\ d/'),
    // Keep the nested rule outside the alternatives so it can change the answer.
    dirs: fc.constantFrom(
      ['cache', 'src', 'docs'],
      ['docs', 'cache', 'src'],
      ['src', 'docs', 'cache'],
      ['manual', 'src', 'docs'],
    ),
    spelling: fc.constantFrom('group', 'braces', 'separate'),
    basename: fc.constantFrom('?.ts', '[a-c].ts', '[!a-c].ts', '[^a-c].ts', 'a*.ts'),
    literal: fc.constantFrom('\\#tag.ts', '\\!tag.ts', '(app)/', '\\[id\\]/', '.hidden/', '**/.*'),
  })
  .map((input) => {
    const {
      source,
      folder: [dir, prefix, suffix],
      dirs: [first, second, base],
      spelling,
    } = input;
    const custom = source === 'cli' || source === 'config';
    const alternatives = [`/${first}/`, `/${second}/`];
    // Repomix also accepts alternatives in CLI and config globs. Give Git the
    // equivalent individual lines, never a pattern containing an extglob.
    const group = spelling === 'group' ? `/(${first}|${second})/` : `/{${first},${second}}/`;
    const common = [
      input.basename,
      input.literal,
      'case.ts',
      // Git reads # as a comment in a file and as a literal with --exclude.
      '#comment.ts',
      input.root,
      input.contents,
      // Exercise directory-only rules even when the variable rule has no slash.
      'artifacts/',
      `${prefix}${dir}${suffix}`,
      `${base}/${input.nested}`,
      ...(custom ? [] : ['outside.md  ']),
    ];
    const ordered = [input.parent, '!draft/keep.ts'];
    const combine = (patterns: string[]) => (input.ordered ? [...patterns, ...ordered] : [...ordered, ...patterns]);
    return {
      source,
      crlf: input.crlf,
      include: input.include,
      absolute: input.absolute,
      absoluteInside: input.absoluteInside,
      patterns: combine([...common, ...(custom && spelling !== 'separate' ? [group] : alternatives)]),
      gitPatterns: combine([...common, ...alternatives]),
    };
  });

test('the generator reaches the converted directory rules from #2249', async () => {
  // A later negation routes these patterns through a different matcher.
  const { counts } = await fc.statistics(
    rulesArb,
    ({ source, patterns, include }) => {
      if ((source !== 'cli' && source !== 'config') || include.startsWith('src/')) return [];
      const direct = patterns.slice(patterns.indexOf('!draft/keep.ts') + 1).join('\n');
      return ['/(', '/!', '/./', '\\ '].filter((marker) => direct.includes(marker));
    },
    { seed: 2249, numRuns: 100 },
  );
  expect([...counts.keys()].sort()).toEqual(['/!', '/(', '/./', '\\ ']);
});

// Includes are globs, not Git rules. Use a direct predicate for this small grammar.
const included = (file: string, include: string) => {
  switch (include) {
    case '**/*.ts':
      return file.endsWith('.ts');
    case '**/*.{ts,md},files/**':
      return file.endsWith('.ts') || file.endsWith('.md') || file.startsWith('files/');
    case 'src/**,pkg/**':
      return file.startsWith('src/') || file.startsWith('pkg/');
    default:
      return true;
  }
};

// One tree and one Git call per set of rules, regardless of the number of paths.
const timeout = Math.max(60_000, (fc.readConfigureGlobal().numRuns ?? 100) * 100);

test('searchFiles agrees with Git on ordered ignores intersected with includes (property)', { timeout }, async () => {
  const parent = await createTempDir('repomix-ignore-', { realpath: true });
  const cwd = path.join(parent, 'repo');
  await fs.mkdir(cwd);
  await writeFixture(parent, { 'outside/keep.txt': 'x' });
  const run = promisify(execFile);
  const git = (...args: string[]) => run('git', args, { cwd, encoding: 'utf8' });
  await git('init', '--quiet', '--template=');
  await fs.mkdir(path.join(cwd, '.git/info'), { recursive: true });
  await git('config', 'core.ignoreCase', 'false');
  await writeFixture(cwd, Object.fromEntries(files.map((file) => [file, 'x'])));
  await fc.assert(
    fc.property(rulesArb, async (input) => {
      const { source, include, crlf, patterns, gitPatterns } = input;
      const custom = source === 'cli' || source === 'config';
      const eol = crlf ? '\r\n' : '\n';
      if (!custom) await fs.writeFile(path.join(cwd, source), patterns.join(eol) + eol);
      try {
        const config = mergeConfigs(
          cwd,
          source === 'config' ? { ignore: { customPatterns: patterns } } : {},
          buildCliConfig({ include, ignore: source === 'cli' ? patterns.join(', ') : undefined }),
        );
        if (input.absoluteInside) {
          const globs = config.include.length ? config.include : ['**/*'];
          config.include = globs.map((glob) => `${toPosixPath(cwd)}/${glob}`);
        }
        if (input.absolute) {
          if (config.include.length === 0) config.include.push('**');
          config.include.push(`${toPosixPath(parent)}/outside/**`);
        }
        // globby treats standalone ignore files as case-insensitive even when
        // the repository sets core.ignoreCase=false for Git's own files.
        const foldCase = source === '.ignore' || source === '.repomixignore';
        // Both commands only read the fixture. Start Git while searchFiles walks the tree.
        const [{ stdout }, { filePaths }] = await Promise.all([
          git(
            '-c',
            `core.ignoreCase=${foldCase}`,
            'ls-files',
            '--others',
            '-z',
            '--exclude=/*.cache', // The default glob applies at the root only.
            ...(custom ? gitPatterns.map((rule) => `--exclude=${rule}`) : [`--exclude-from=${source}`]),
          ),
          searchFiles(cwd, config),
        ]);
        const expected = stdout.split('\0').filter((file) => file && included(file, include));
        if (input.absolute) expected.push('../outside/keep.txt');
        expect(filePaths.sort(), patterns.join('\n')).toEqual(expected.sort());
      } finally {
        if (!custom) await fs.unlink(path.join(cwd, source));
      }
    }),
  );
});
