import fs from 'node:fs/promises';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { searchFiles } from '../../../src/core/file/fileSearch.js';
import { createTempDir } from '../../testing/tempDir.js';
import { createMockConfig, isWindows, writeFixture } from '../../testing/testUtils.js';

describe('fileSearch stdin paths', () => {
  let tmpDir: string;

  beforeEach(async () => {
    tmpDir = await createTempDir('repomix-stdin-');
  });

  it('finds explicit nested files while preserving glob escaping and ignore rules', async () => {
    await writeFixture(tmpDir, {
      'root.ts': 'export {};\n',
      'src/deep/module.ts': 'export {};\n',
      'src/(routes)/page[1].ts': 'export {};\n',
      'src/ignored.ts': 'export {};\n',
      'src/unlisted.ts': 'export {};\n',
    });
    const explicitFiles = ['root.ts', 'src/deep/module.ts', 'src/(routes)/page[1].ts', 'src/ignored.ts'].map(
      (filePath) => path.join(tmpDir, filePath),
    );
    const config = createMockConfig({
      cwd: tmpDir,
      ignore: { customPatterns: ['src/ignored.ts'] },
    });

    const { filePaths } = await searchFiles(tmpDir, config, explicitFiles);

    expect(filePaths.sort()).toEqual(['root.ts', 'src/(routes)/page[1].ts', 'src/deep/module.ts']);
  });

  (isWindows ? it.skip : it)('preserves literal backslashes in POSIX file names', async () => {
    await writeFixture(tmpDir, {
      'src/back\\slash.ts': 'export const literal = true;\n',
      'src/back/slash.ts': 'export const nested = true;\n',
    });

    const { filePaths } = await searchFiles(tmpDir, createMockConfig({ cwd: tmpDir }), [
      path.join(tmpDir, 'src/back\\slash.ts'),
    ]);

    expect(filePaths).toEqual(['src/back\\slash.ts']);
  });
  const searchLiteral = async (fileNames: string[], explicitFile: string): Promise<string[]> => {
    await writeFixture(tmpDir, Object.fromEntries(fileNames.map((fileName) => [fileName, 'export {};\n'])));
    const { filePaths } = await searchFiles(tmpDir, createMockConfig({ cwd: tmpDir }), [
      path.join(tmpDir, explicitFile),
    ]);
    return filePaths;
  };

  it('does not expand braces in an explicit file name', async () => {
    expect(await searchLiteral(['{a,b}.ts', 'a.ts', 'b.ts'], '{a,b}.ts')).toEqual(['{a,b}.ts']);
  });

  it('does not read a leading ! as a negation', async () => {
    expect(await searchLiteral(['!x.ts', 'x.ts', 'y.ts'], '!x.ts')).toEqual(['!x.ts']);
  });

  it('finds a file name ending in a bracket instead of failing on it as a directory', async () => {
    expect(await searchLiteral(['x[1]', 'x1', 'y{1}'], 'x[1]')).toEqual(['x[1]']);
    expect(await searchLiteral([], 'y{1}')).toEqual(['y{1}']);
  });

  it('keeps quotes next to braces', async () => {
    expect(await searchLiteral(["'{a}x", '{a}x'], "'{a}x")).toEqual(["'{a}x"]);
  });

  it('finds file names with repeated regex anchors', async () => {
    expect(await searchLiteral(['a^^b.ts', '$$.ts'], 'a^^b.ts')).toEqual(['a^^b.ts']);
    expect(await searchLiteral([], '$$.ts')).toEqual(['$$.ts']);
  });

  // `?` and `*` are not allowed in Windows file names.
  (isWindows ? it.skip : it)('does not read ? or * as wildcards', async () => {
    expect(await searchLiteral(['q?.ts', 'qa.ts'], 'q?.ts')).toEqual(['q?.ts']);
    expect(await searchLiteral(['*.md', 'readme.md'], '*.md')).toEqual(['*.md']);
  });
  it('does not match a bracketed spelling of a quote', async () => {
    expect(await searchLiteral(["dir/a'b.ts", "dir/a[']b.ts"], "dir/a'b.ts")).toEqual(["dir/a'b.ts"]);
  });

  // Symlinks need extra privileges on Windows.
  (isWindows ? it.skip : it)('finds a file below an in-root symlinked directory with + in its name', async () => {
    await writeFixture(tmpDir, { 'real/x.ts': 'export {};\n' });
    await fs.symlink(path.join(tmpDir, 'real'), path.join(tmpDir, 'a+b'));
    const { filePaths } = await searchFiles(tmpDir, createMockConfig({ cwd: tmpDir }), [path.join(tmpDir, 'a+b/x.ts')]);
    expect(filePaths).toEqual(['a+b/x.ts']);
  });
});
