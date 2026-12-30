import * as fs from 'node:fs/promises';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { buildWatchIgnoreFilter } from '../../../../src/cli/actions/watch/watchIgnore.js';
import { createTempDir } from '../../../testing/tempDir.js';
import { createMockConfig, isWindows } from '../../../testing/testUtils.js';

describe('buildWatchIgnoreFilter', () => {
  let tmpRoot: string;

  beforeEach(async () => {
    // Real filesystem + real timers: the builder reads .gitignore via globby, which
    // needs a .git directory present to anchor gitignore resolution.
    tmpRoot = await createTempDir('repomix-watch-ignore-');
    await fs.mkdir(path.join(tmpRoot, '.git'), { recursive: true });
    await fs.mkdir(path.join(tmpRoot, 'node_modules', 'pkg'), { recursive: true });
    await fs.mkdir(path.join(tmpRoot, 'build-cache'), { recursive: true });
    await fs.mkdir(path.join(tmpRoot, 'src'), { recursive: true });
    await fs.writeFile(path.join(tmpRoot, '.gitignore'), 'build-cache/\n');
    await fs.writeFile(path.join(tmpRoot, 'src', 'index.ts'), 'export const a = 1;\n');
  });

  const buildFilter = async () => {
    const config = createMockConfig({
      cwd: tmpRoot,
      output: { filePath: 'repomix-output.xml' },
      ignore: { useGitignore: true, useDefaultPatterns: true, useDotIgnore: true, customPatterns: [] },
    });
    return buildWatchIgnoreFilter([tmpRoot], config);
  };

  it('ignores default-pattern directories themselves so chokidar never descends (EMFILE guard)', async () => {
    const ignored = await buildFilter();
    const modules = path.join(tmpRoot, 'node_modules');
    expect(ignored(modules, await fs.stat(modules))).toBe(true);
    expect(ignored(path.join(tmpRoot, 'node_modules', 'pkg', 'index.js'))).toBe(true);
    const git = path.join(tmpRoot, '.git');
    expect(ignored(git, await fs.stat(git))).toBe(true);
  });

  it('waits for the type before pruning default or custom directory contents', async () => {
    const file = path.join(tmpRoot, 'build');
    await fs.writeFile(file, 'keep');
    await fs.writeFile(path.join(tmpRoot, '.gitignore'), 'build/\n');
    const config = createMockConfig({ cwd: tmpRoot, ignore: { customPatterns: ['**/src/**', '/(build|src)/'] } });
    const ignored = await buildWatchIgnoreFilter([tmpRoot], config);

    expect(ignored(file)).toBe(false);
    expect(ignored(file, await fs.stat(file))).toBe(false);
    const directory = path.join(tmpRoot, 'src');
    expect(ignored(directory, await fs.stat(directory))).toBe(true);
    expect(ignored(path.join(directory, 'index.ts'))).toBe(true);
  });

  // globby's gitignore resolution behaves differently on Windows, so this case is
  // skipped there (mirrors the .gitignore tests in fileSearch.test.ts).
  (isWindows ? it.skip : it)('ignores gitignored directories themselves, not just their descendants', async () => {
    const ignored = await buildFilter();
    const cache = path.join(tmpRoot, 'build-cache');
    expect(ignored(cache, await fs.stat(cache))).toBe(true);
    expect(ignored(path.join(tmpRoot, 'build-cache', 'cached.tmp'))).toBe(true);
  });

  it('ignores the output file path', async () => {
    const ignored = await buildFilter();
    expect(ignored(path.join(tmpRoot, 'repomix-output.xml'))).toBe(true);
  });

  it('does not ignore real source files', async () => {
    const ignored = await buildFilter();
    expect(ignored(path.join(tmpRoot, 'src', 'index.ts'))).toBe(false);
  });

  it.each([[['build/']], [['build/', '!absent']]])('watches a file named build for %j', async (customPatterns) => {
    const file = path.join(tmpRoot, 'src', 'build');
    const directory = path.join(tmpRoot, 'build');
    await fs.writeFile(file, 'keep');
    await fs.mkdir(directory);
    const config = createMockConfig({ cwd: tmpRoot, ignore: { useDefaultPatterns: false, customPatterns } });
    const ignored = await buildWatchIgnoreFilter([tmpRoot], config);

    expect(ignored(file)).toBe(false);
    expect(ignored(file, await fs.stat(file))).toBe(false);
    expect(ignored(directory, await fs.stat(directory))).toBe(true);
    expect(ignored(path.join(directory, 'asset.txt'))).toBe(true);
  });

  it('waits for the directory type before pruning a trailing-slash match', async () => {
    const config = createMockConfig({
      cwd: tmpRoot,
      ignore: { useGitignore: false, useDefaultPatterns: true, useDotIgnore: false, customPatterns: ['cachedir/'] },
    });
    const ignored = await buildWatchIgnoreFilter([tmpRoot], config);
    const directory = path.join(tmpRoot, 'cachedir');
    await fs.mkdir(directory);
    expect(ignored(directory)).toBe(false);
    expect(ignored(directory, await fs.stat(directory))).toBe(true);
  });

  it('ignores the contents of directories matched by a **/ trailing-slash pattern', async () => {
    const config = createMockConfig({
      cwd: tmpRoot,
      ignore: {
        useGitignore: false,
        useDefaultPatterns: false,
        useDotIgnore: false,
        customPatterns: ['**/cachedir/'],
      },
    });
    const ignored = await buildWatchIgnoreFilter([tmpRoot], config);
    const directory = path.join(tmpRoot, 'cachedir');
    await fs.mkdir(directory);
    expect(ignored(directory, await fs.stat(directory))).toBe(true);
    expect(ignored(path.join(tmpRoot, 'cachedir', 'asset.txt'))).toBe(true);
    expect(ignored(path.join(tmpRoot, 'nested', 'cachedir', 'asset.txt'))).toBe(true);
    expect(ignored(path.join(tmpRoot, 'src', 'index.ts'))).toBe(false);
  });

  it('ignores the contents of a dist/ directory listed in .git/info/exclude', async () => {
    await fs.mkdir(path.join(tmpRoot, '.git', 'info'), { recursive: true });
    await fs.writeFile(path.join(tmpRoot, '.git', 'info', 'exclude'), 'dist/\n');
    const config = createMockConfig({
      cwd: tmpRoot,
      ignore: { useGitignore: true, useDefaultPatterns: false, useDotIgnore: false, customPatterns: [] },
    });
    const ignored = await buildWatchIgnoreFilter([tmpRoot], config);
    expect(ignored(path.join(tmpRoot, 'dist', 'bundle.js'))).toBe(true);
    expect(ignored(path.join(tmpRoot, 'src', 'index.ts'))).toBe(false);
  });

  it('ignores files matched by trailing-wildcard patterns but keeps watching ignore-control files', async () => {
    const config = createMockConfig({
      cwd: tmpRoot,
      ignore: { useGitignore: false, useDefaultPatterns: true, useDotIgnore: false, customPatterns: ['**/.*'] },
    });
    const ignored = await buildWatchIgnoreFilter([tmpRoot], config);
    expect(ignored(path.join(tmpRoot, 'npm-debug.log.1'))).toBe(true);
    expect(ignored(path.join(tmpRoot, '.env.example'))).toBe(true);
    // Editing these changes the ignore rules, so it must still trigger a repack.
    expect(ignored(path.join(tmpRoot, '.gitignore'))).toBe(false);
    expect(ignored(path.join(tmpRoot, 'src', '.repomixignore'))).toBe(false);
  });

  it('ignores the output file even when it is named like an ignore-control file', async () => {
    const config = createMockConfig({
      cwd: tmpRoot,
      output: { filePath: '.ignore' },
      ignore: { useGitignore: false, useDefaultPatterns: true, useDotIgnore: false, customPatterns: [] },
    });
    const ignored = await buildWatchIgnoreFilter([tmpRoot], config);
    // Watching it would make every repack trigger another one.
    expect(ignored(path.join(tmpRoot, '.ignore'))).toBe(true);
    expect(ignored(path.join(tmpRoot, '.gitignore'))).toBe(false);
  });

  it('still applies ignore rules to in-root directories whose name starts with ".."', async () => {
    const config = createMockConfig({
      cwd: tmpRoot,
      ignore: { useGitignore: false, useDefaultPatterns: true, useDotIgnore: false, customPatterns: ['..cache/**'] },
    });
    const ignored = await buildWatchIgnoreFilter([tmpRoot], config);
    // `..cache` is a real directory inside the root, not a parent traversal. The outside-root
    // guard must not treat it as `..` and skip it, otherwise its ignore rule is never applied.
    expect(ignored(path.join(tmpRoot, '..cache', 'file.ts'))).toBe(true);
  });

  it('checks all roots for nested or overlapping watched directories', async () => {
    const sub = path.join(tmpRoot, 'sub');
    await fs.mkdir(sub, { recursive: true });
    const config = createMockConfig({
      cwd: tmpRoot,
      ignore: { useGitignore: false, useDefaultPatterns: true, useDotIgnore: false, customPatterns: ['anchored/**'] },
    });
    const ignored = await buildWatchIgnoreFilter([tmpRoot, sub], config);
    // `anchored/**` is anchored: relative to the outer root the path is `sub/anchored/...`
    // (no match), but relative to the nested root it is `anchored/...` (match). The predicate
    // must keep checking roots instead of stopping at the first one that contains the path.
    expect(ignored(path.join(sub, 'anchored', 'file.txt'))).toBe(true);
  });
});
