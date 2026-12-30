import fs from 'node:fs/promises';
import path from 'node:path';
import { beforeEach, describe, expect, test } from 'vitest';
import { searchFiles } from '../../../src/core/file/fileSearch.js';
import { toPosixPath } from '../../../src/shared/pathUtils.js';
import { createTempDir } from '../../testing/tempDir.js';
import { createMockConfig, writeFixture } from '../../testing/testUtils.js';

describe('absolute includes outside the search root', () => {
  let parent: string;
  let root: string;
  let outside: string;

  beforeEach(async () => {
    parent = toPosixPath(await createTempDir('repomix-outside-', { realpath: true }));
    root = `${parent}/project`;
    outside = `${parent}/outside`;
    await writeFixture(parent, {
      'project/a.ts': 'a',
      'project/..cache/x': 'x',
      'outside/b.ts': 'b',
      'outside/!keep.ts': 'keep',
      'outside/c.md': 'c',
    });
  });

  const files = async (include: string[], cwd = root, confine = false) => {
    const result = await searchFiles(cwd, createMockConfig({ cwd, include }), undefined, confine);
    return result.filePaths.sort();
  };

  test('keeps both searches and respects negation and later re-inclusion', async () => {
    expect(await files(['**', `${outside}/**`, `!${outside}/*.ts`, `${outside}/!keep.ts`])).toEqual([
      '../outside/!keep.ts',
      '../outside/c.md',
      '..cache/x',
      'a.ts',
    ]);
    expect(await files([`${outside}/**`, `!${outside}/**`])).toEqual([]);
    expect(await files([`${outside}/!missing.ts`])).toEqual([]);
  });

  test('skips files used as directories inside and outside the root without default ignores', async () => {
    const config = createMockConfig({
      cwd: root,
      include: [`${root}/a.ts/child`, '../outside/b.ts/**', '..cache/**'],
      ignore: { useDefaultPatterns: false },
      output: { includeEmptyDirectories: true },
    });
    expect((await searchFiles(root, config)).filePaths).toEqual(['..cache/x']);
  });

  test('preserves the glob suffix when a parent step or trailing slash follows a wildcard', async () => {
    expect(await files([`${outside}/no*/../b.ts`])).toEqual([]);
    expect(await files([`${outside}/**/`])).toEqual([]);
  });

  test('keeps inside paths and names starting with two dots or an exclamation mark', async () => {
    await writeFixture(root, { '!keep.ts': 'x' });
    expect(await files([`${root}/!missing.ts`])).toEqual([]);
    expect(await files([`${root}/!keep.ts`])).toEqual([`${root}/!keep.ts`]);
    expect(await files([`${root}/!*.ts`])).toEqual([`${root}/!keep.ts`]);
    expect(await files(['**', `!${root}/!keep.ts`])).toEqual(['..cache/x', 'a.ts']);
    expect(await files([`${root}/..cache/**`, `${outside}/b.ts`])).toEqual(['../outside/b.ts', '..cache/x'].sort());
    await writeFixture(root, { '!dir/a.ts': 'x' });
    for (const pattern of ['!dir', '!dir/**', '!dir/a.ts']) {
      expect(await files([`${root}/${pattern}`])).toEqual([`${root}/!dir/a.ts`]);
    }
  });

  test('applies absolute exclusions and later additions in order to a relative search', async () => {
    await writeFixture(root, { 'src/a.ts': 'x', 'src/b.ts': 'x' });
    expect(await files([`!${root}/src/**`])).toEqual(await files(['!src/**']));
    expect(await files(['**', `!${root}/src/**`])).toEqual(['..cache/x', 'a.ts']);
    expect(await files(['**', `${outside}/b.ts`, `!${root}/**/*.ts`])).toEqual(['../outside/b.ts', '..cache/x']);
    expect(await files(['**', `!${root}/src/**`, `${root}/src/b.ts`])).toEqual(['..cache/x', 'a.ts', 'src/b.ts']);
    expect(await files([`${root}/**`, `!${root}/**`])).toEqual([]);
    expect(await files([root])).toEqual(await files(['**']));
    expect(await files([`${root}/**/`])).toEqual(await files(['**/']));
    expect(await files(['**', `!${parent}/**/*.ts`])).toEqual(['..cache/x']);
  });

  test('treats glob characters in the root as literal in both includes and exclusions', async () => {
    const cwd = `${parent}/pkg{1,2}`;
    await writeFixture(cwd, { 'a.ts': 'keep', 'src/skip.ts': 'drop' });
    expect(await files([`${cwd}/**`, `${outside}/b.ts`, `!${cwd}/src/*.ts`], cwd)).toEqual(['../outside/b.ts', 'a.ts']);
  });

  test('assigns absolute globs to one root and keeps relative globs on every root', async () => {
    const second = `${parent}/second`;
    await writeFixture(second, { 'second.ts': 'x' });
    const perRoot = (roots: string[], include: string[]) =>
      Promise.all(
        roots.map(async (cwd) => {
          const result = await searchFiles(cwd, createMockConfig({ cwd, include }), undefined, false, undefined, roots);
          return result.filePaths.sort();
        }),
      );
    const roots = [root, second];
    expect(await perRoot(roots, [`${second}/**`, '!missing'])).toEqual([[], ['second.ts']]);
    expect(await perRoot(roots, ['*.ts', `${outside}/b.ts`])).toEqual([['../outside/b.ts', 'a.ts'], ['second.ts']]);
    expect(await perRoot(roots, [`${outside}/b.ts`])).toEqual([['../outside/b.ts'], []]);
    const nested = `${root}/..cache`;
    expect(await perRoot([root, nested], [`${nested}/**`])).toEqual([[], ['x']]);
    expect(await perRoot([nested, root], [`${nested}/**`])).toEqual([['x'], []]);
    const siblings = [`${parent}/pkg{1,2}`, `${parent}/pkg1`];
    await writeFixture(parent, { 'pkg{1,2}/a.ts': 'x', 'pkg1/a.ts': 'x' });
    expect(await perRoot(siblings, ['**', `!${siblings[0]}/*.ts`])).toEqual([[], ['a.ts']]);
  });

  test('keeps root-anchored negations alongside absolute negations', async () => {
    expect(await files(['**', `${outside}/**`, '!/*.ts', `!${outside}/*.ts`])).toEqual([
      '../outside/c.md',
      '..cache/x',
    ]);
    expect(await files(['**', `${outside}/**`, '!/**'])).toEqual(await files(['**', '../outside/**', '!/**']));
  });

  test.each(['../outside', 'absolute'])('applies ignores and negations to a mixed search with %s', async (form) => {
    await writeFixture(outside, { 'y.log': 'ignored' });
    const prefix = form === 'absolute' ? outside : form;
    const include = ['**', `${prefix}/**`];
    const expected = ['../outside/!keep.ts', '../outside/c.md', '..cache/x', 'a.ts'];
    expect(await files(include)).toEqual([...expected, '../outside/b.ts'].sort());
    const config = createMockConfig({ cwd: root, include, ignore: { customPatterns: ['**/b.ts'] } });
    expect((await searchFiles(root, config)).filePaths.sort()).toEqual(expected);
    expect(await files([...include, '!**/b.ts'])).toEqual(expected);
    expect(await files([...include, '!**/*.ts', `${prefix}/b.ts`])).toEqual([
      '../outside/b.ts',
      '../outside/c.md',
      '..cache/x',
    ]);
  });

  test('applies the same exclusions at two parent depths, including in directory mode', async () => {
    const nested = `${root}/nested`;
    await writeFixture(root, { 'nested/keep.ts': 'keep', 'other/drop.ts': 'drop', 'other/a.md': 'keep' });
    const include = ['**', '../other/**', '../../outside/**', '!**/*.ts', 'keep.ts'];
    const expected = ['../../outside/c.md', '../other/a.md', 'keep.ts'];
    for (const includeEmptyDirectories of [false, true]) {
      const config = createMockConfig({ cwd: nested, include, output: { includeEmptyDirectories } });
      expect((await searchFiles(nested, config)).filePaths.sort()).toEqual(expected);
    }
  });

  test('keeps a parent glob absolute and applies root-relative custom ignores', async () => {
    await writeFixture(root, { 'priv/s.ts': 'ignored' });
    const include = [`${parent}/**`];
    const config = createMockConfig({ cwd: root, include, ignore: { customPatterns: ['priv/s.ts'] } });
    const { filePaths } = await searchFiles(root, config);
    expect(filePaths).toContain(`${root}/a.ts`);
    expect(filePaths).toContain(`${outside}/b.ts`);
    expect(filePaths.some((file) => file.endsWith('/priv/s.ts'))).toBe(false);
    expect(await files([...include, `!${root}/a.ts`])).toEqual(
      (await files(include)).filter((file) => file !== `${root}/a.ts`),
    );
    expect(await files(['../**'])).toContain('../project/priv/s.ts');
  });

  test('combines a parent glob and a sibling search without listing the same file twice', async () => {
    const result = await files([`${parent}/**`, `${outside}/**`]);
    expect(result).toEqual(await files([`${parent}/**`]));
  });

  test('combines root and parent searches once per file under either spelling of the parent', async () => {
    await writeFixture(root, { 'sample.cache': 'ignored', 'nested/sample.cache': 'keep' });
    const alias = `${toPosixPath(await createTempDir('repomix-alias-', { realpath: true }))}/parent`;
    await fs.symlink(parent, alias, 'junction');
    const absolute = (paths: string[]) => paths.map((file) => path.resolve(root, file)).sort();
    const local = await files(['**']);
    expect(local).toContain('nested/sample.cache');
    expect(local).not.toContain('sample.cache');
    for (const dir of [root, parent, alias]) {
      const include = `${dir}/**`;
      const single = await files([include]);
      expect(single.some((file) => file.endsWith('/project/sample.cache'))).toBe(false);
      const expected = [...new Set(absolute([...local, ...single]))].sort();
      expect(absolute(await files(['**', include]))).toEqual(expected);
      expect(absolute(await files([include, '**']))).toEqual(expected);
    }
    expect(await files(['**', `${alias}/**`])).toEqual(await files(['**', `${parent}/**`]));
  });

  test('keeps exclusions and later additions under the same parent alias', async () => {
    const alias = `${toPosixPath(await createTempDir('repomix-alias-', { realpath: true }))}/parent`;
    await fs.symlink(parent, alias, 'junction');
    const select = (base: string) => [
      `${base}/**`,
      `!${base}/outside/**`,
      `!${base}/project/a.ts`,
      `${base}/outside/b.ts`,
    ];
    const expected = await files(select(parent));
    expect(expected).toEqual(['../outside/b.ts', `${root}/..cache/x`].sort());
    expect(await files(select(alias))).toEqual(expected);
    expect(await files([`${alias}/**`, `!${outside}/**`])).toEqual(await files([`${parent}/**`, `!${outside}/**`]));
  });

  test('keeps the root boundary for both spellings of an outside include', async () => {
    for (const prefix of [outside, '../outside']) {
      const include = ['a.ts', `${prefix}/b.ts`];
      expect(await files(include)).toEqual(['../outside/b.ts', 'a.ts']);
      expect(await files(include, root, true)).toEqual(['a.ts']);
    }
  });

  test('recognizes both spellings of a symlinked root and leaves a link within it alone', async () => {
    const alias = `${parent}/alias`;
    await fs.symlink(root, alias, 'junction');
    await fs.symlink(outside, path.join(root, 'link'), 'junction');
    expect(await files([`${root}/a.ts`], alias)).toEqual(['a.ts']);
    expect(await files([`${alias}/a.ts`])).toEqual(['a.ts']);
    expect(await files(['**', `!${alias}/a.ts`])).not.toContain('a.ts');
    expect(await files([`${root}/link/b.ts`])).toEqual(['link/b.ts']);
    expect(await files([`${root}/link/b.ts`], alias)).toEqual(['link/b.ts']);
    expect(await files([`${root}/link/b.ts`], root, true)).toEqual([]);
    expect(await files([`${outside}/b.ts`], alias)).toEqual(['../outside/b.ts']);
  });
});
