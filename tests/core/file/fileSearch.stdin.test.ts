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

  it('narrows explicit stdin files by config.include without pulling in unlisted files', async () => {
    await writeFixture(tmpDir, {
      'README.md': '# Readme\n',
      'src/a.ts': 'export const a = 1;\n',
      'src/b.ts': 'export const b = 2;\n',
      'src/(routes)/page[1].ts': 'export const page = 1;\n',
    });

    const explicitFiles = ['README.md', 'src/a.ts', 'src/(routes)/page[1].ts'].map((filePath) =>
      path.join(tmpDir, filePath),
    );
    const config = createMockConfig({
      cwd: tmpDir,
      include: ['src/**'],
    });

    const { filePaths } = await searchFiles(tmpDir, config, explicitFiles);

    expect(filePaths.sort()).toEqual(['src/(routes)/page[1].ts', 'src/a.ts']);
  });

  it('respects negated patterns in config.include when filtering explicit stdin files', async () => {
    await writeFixture(tmpDir, {
      'src/a.ts': 'export const a = 1;\n',
      'src/b.ts': 'export const b = 2;\n',
      'src/c.ts': 'export const c = 3;\n',
    });

    const explicitFiles = ['src/a.ts', 'src/b.ts'].map((filePath) => path.join(tmpDir, filePath));
    const config = createMockConfig({
      cwd: tmpDir,
      include: ['src/**', '!src/b.ts'],
    });

    const { filePaths } = await searchFiles(tmpDir, config, explicitFiles);

    expect(filePaths).toEqual(['src/a.ts']);
  });

  it('returns empty filePaths without falling back to full repo scan when no stdin files match config.include', async () => {
    await writeFixture(tmpDir, {
      'README.md': '# Readme\n',
      'src/a.ts': 'export const a = 1;\n',
    });

    const explicitFiles = [path.join(tmpDir, 'README.md')];
    const config = createMockConfig({
      cwd: tmpDir,
      include: ['src/**'],
    });

    const { filePaths } = await searchFiles(tmpDir, config, explicitFiles);

    expect(filePaths).toEqual([]);
  });

  it('matches escaped special characters in config.include against explicit stdin files', async () => {
    await writeFixture(tmpDir, {
      'src/(routes)/page[1].ts': 'export const page = 1;\n',
      'src/other.ts': 'export const other = 2;\n',
    });

    const explicitFiles = ['src/(routes)/page[1].ts', 'src/other.ts'].map((filePath) => path.join(tmpDir, filePath));
    const config = createMockConfig({
      cwd: tmpDir,
      include: ['src/(routes)/**'],
    });

    const { filePaths } = await searchFiles(tmpDir, config, explicitFiles);

    expect(filePaths).toEqual(['src/(routes)/page[1].ts']);
  });

  it('matches leading ./, trailing /, and bare directory names in config.include like globby', async () => {
    await writeFixture(tmpDir, {
      'README.md': '# Readme\n',
      'src/a.ts': 'export const a = 1;\n',
      'src/(routes)/page[1].ts': 'export const page = 1;\n',
      'dir.ts/inner.ts': 'export const inner = 1;\n',
    });

    const explicitFiles = ['README.md', 'src/a.ts', 'src/(routes)/page[1].ts', 'dir.ts/inner.ts'].map((filePath) =>
      path.join(tmpDir, filePath),
    );

    const leadingDot = await searchFiles(
      tmpDir,
      createMockConfig({ cwd: tmpDir, include: ['./src/**'] }),
      explicitFiles,
    );
    expect(leadingDot.filePaths.sort()).toEqual(['src/(routes)/page[1].ts', 'src/a.ts']);

    const trailingSlash = await searchFiles(
      tmpDir,
      createMockConfig({ cwd: tmpDir, include: ['src/'] }),
      explicitFiles,
    );
    expect(trailingSlash.filePaths.sort()).toEqual(['src/(routes)/page[1].ts', 'src/a.ts']);

    const bareDir = await searchFiles(tmpDir, createMockConfig({ cwd: tmpDir, include: ['src'] }), explicitFiles);
    expect(bareDir.filePaths.sort()).toEqual(['src/(routes)/page[1].ts', 'src/a.ts']);

    const escapedBareDir = await searchFiles(
      tmpDir,
      createMockConfig({ cwd: tmpDir, include: ['src/(routes)'] }),
      explicitFiles,
    );
    expect(escapedBareDir.filePaths).toEqual(['src/(routes)/page[1].ts']);

    const wildcardExt = await searchFiles(tmpDir, createMockConfig({ cwd: tmpDir, include: ['*.ts'] }), explicitFiles);
    expect(wildcardExt.filePaths).toEqual([]);
  });

  it('treats bare directory names containing @ or + as literal directory prefixes', async () => {
    await writeFixture(tmpDir, {
      'packages/@scope/index.ts': 'export const s = 1;\n',
      'c++/main.cpp': 'int main() {}\n',
      'other.ts': 'export const o = 1;\n',
    });

    const explicitFiles = ['packages/@scope/index.ts', 'c++/main.cpp', 'other.ts'].map((filePath) =>
      path.join(tmpDir, filePath),
    );

    const { filePaths } = await searchFiles(
      tmpDir,
      createMockConfig({ cwd: tmpDir, include: ['packages/@scope', 'c++'] }),
      explicitFiles,
    );

    expect(filePaths.sort()).toEqual(['c++/main.cpp', 'packages/@scope/index.ts']);
  });

  it('matches absolute include patterns (including negated) against explicit stdin paths', async () => {
    await writeFixture(tmpDir, {
      'README.md': '# Readme\n',
      'src/a.ts': 'export const a = 1;\n',
      'src/b.ts': 'export const b = 2;\n',
    });

    const explicitFiles = ['README.md', 'src/a.ts', 'src/b.ts'].map((filePath) => path.join(tmpDir, filePath));
    const absSrcGlob = `${path.join(tmpDir, 'src').split(path.sep).join('/')}/**`;
    const absExcludedFile = path.join(tmpDir, 'src/b.ts').split(path.sep).join('/');

    const { filePaths } = await searchFiles(
      tmpDir,
      createMockConfig({ cwd: tmpDir, include: [absSrcGlob, `!${absExcludedFile}`] }),
      explicitFiles,
    );

    expect(filePaths).toEqual(['src/a.ts']);
  });

  it('does not match files for an empty include pattern string', async () => {
    await writeFixture(tmpDir, {
      'src/a.ts': 'export const a = 1;\n',
    });

    const explicitFiles = [path.join(tmpDir, 'src/a.ts')];
    const { filePaths } = await searchFiles(tmpDir, createMockConfig({ cwd: tmpDir, include: [''] }), explicitFiles);

    expect(filePaths).toEqual([]);
  });

  it('matches # filenames and **/dir globstar directory patterns in config.include', async () => {
    await writeFixture(tmpDir, {
      '#notes.md': '# Notes\n',
      'src/a.ts': 'export const a = 1;\n',
      'pkg/src/b.ts': 'export const b = 2;\n',
      'other.ts': 'export const o = 3;\n',
    });

    const explicitFiles = ['#notes.md', 'src/a.ts', 'pkg/src/b.ts', 'other.ts'].map((filePath) =>
      path.join(tmpDir, filePath),
    );

    const hashMatch = await searchFiles(
      tmpDir,
      createMockConfig({ cwd: tmpDir, include: ['#notes.md'] }),
      explicitFiles,
    );
    expect(hashMatch.filePaths).toEqual(['#notes.md']);

    const globstarDir = await searchFiles(
      tmpDir,
      createMockConfig({ cwd: tmpDir, include: ['**/src'] }),
      explicitFiles,
    );
    expect(globstarDir.filePaths.sort()).toEqual(['pkg/src/b.ts', 'src/a.ts']);
  });

  it('does not expand **/dir.ext with extension while preserving . and ./ root confinement', async () => {
    await writeFixture(tmpDir, {
      'src/a.ts': 'export const a = 1;\n',
      'dir.ts/inner.ts': 'export const inner = 1;\n',
    });
    const outsideDir = await createTempDir('repomix-outside-');
    await writeFixture(outsideDir, {
      'outside.ts': 'export const out = 1;\n',
    });

    const explicitFiles = [
      path.join(tmpDir, 'src/a.ts'),
      path.join(tmpDir, 'dir.ts/inner.ts'),
      path.join(outsideDir, 'outside.ts'),
    ];

    const globstarExtDir = await searchFiles(
      tmpDir,
      createMockConfig({ cwd: tmpDir, include: ['**/dir.ts'] }),
      explicitFiles,
    );
    expect(globstarExtDir.filePaths).toEqual([]);

    const dotInclude = await searchFiles(tmpDir, createMockConfig({ cwd: tmpDir, include: ['.'] }), explicitFiles);
    expect(dotInclude.filePaths.sort()).toEqual(['dir.ts/inner.ts', 'src/a.ts']);

    const dotSlashInclude = await searchFiles(
      tmpDir,
      createMockConfig({ cwd: tmpDir, include: ['./'] }),
      explicitFiles,
    );
    expect(dotSlashInclude.filePaths.sort()).toEqual(['dir.ts/inner.ts', 'src/a.ts']);
  });
});
