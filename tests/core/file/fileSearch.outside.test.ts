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

  test('preserves the glob suffix when a parent step or trailing slash follows a wildcard', async () => {
    expect(await files([`${outside}/no*/../b.ts`])).toEqual([]);
    expect(await files([`${outside}/**/`])).toEqual([]);
  });

  test('keeps inside paths and names starting with two dots or an exclamation mark', async () => {
    expect(await files([`${root}/!missing.ts`])).toEqual([]);
    expect(await files([`${root}/..cache/**`, `${outside}/b.ts`])).toEqual(
      ['../outside/b.ts', `${root}/..cache/x`].sort(),
    );
  });

  test('keeps root-anchored negations alongside absolute negations', async () => {
    expect(await files(['**', `${outside}/**`, '!/*.ts', `!${outside}/*.ts`])).toEqual([
      '../outside/c.md',
      '..cache/x',
    ]);
    expect(await files(['**', `${outside}/**`, '!/**'])).toEqual(await files(['**', '../outside/**', '!/**']));
  });

  test('matches the whole parent tree with the same paths as a relative include', async () => {
    const relative = await files(['../**']);
    expect(relative).toContain('../project/a.ts');
    expect(relative).toContain('../outside/b.ts');
    expect(await files([`${parent}/**`])).toEqual(relative);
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
    expect(await files([`${root}/a.ts`], alias)).toEqual([`${root}/a.ts`]);
    expect(await files([`${alias}/a.ts`])).toEqual([`${alias}/a.ts`]);
    expect(await files([`${root}/link/b.ts`])).toEqual([`${root}/link/b.ts`]);
    expect(await files([`${outside}/b.ts`], alias)).toEqual(['../outside/b.ts']);
  });
});
