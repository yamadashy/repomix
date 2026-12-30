import path from 'node:path';
import { expect, test } from 'vitest';
import { relativeInclude } from '../../../src/core/file/includePatterns.js';

test.each([
  ['C:\\repo', 'c:/out/*.ts', '../out/*.ts'],
  ['c:/repo', 'C:\\out\\**', '../out/**'],
  ['C:/repo', 'c:/REPO/..cache/**', '..cache/**'],
  ['C:/repo', 'c:/REPO/src/*.ts', 'src/*.ts'],
  ['C:/repo', 'C:/repo/!missing.ts', 'C:/repo/!missing.ts'],
  ['C:/repo', 'C:/repo/a\\*.ts', 'a\\*.ts'],
  ['//host/share/repo', '//HOST/share/repo/src/**', 'src/**'],
  ['C:/repo', 'D:/out/**', 'D:/out/**'],
  ['C:/repo', 'C:/out/\\*.ts', '../out/\\*.ts'],
  ['\\\\host\\share\\repo', '//HOST/share/out/**', '../out/**'],
  ['//host/share/repo', '//host/other/out/**', '//host/other/out/**'],
  ['//host/share/repo', '//other/share/out/**', '//other/share/out/**'],
])('uses Windows path boundaries from %s to %s', (root, pattern, expected) => {
  expect(relativeInclude(root, pattern, path.win32)).toBe(expected);
});

test('keeps escapes and literal names in globs under a root with glob characters', () => {
  expect(relativeInclude('/pkg{1,2}/root', '/pkg{1,2}/root/a\\*.ts', path.posix)).toBe('a\\*.ts');
  expect(relativeInclude('/pkg[1]/root', '/pkg[1]/out/!a\\*.ts', path.posix)).toBe('../out/!a\\*.ts');
  expect(relativeInclude('/pkg{1,2}/root', '/pkg{1,2}/out/**', path.posix)).toBe('../out/**');
});
