/**
 * Golden tests for --remove-comments. Add fixtures/<language>/<name>.<ext>,
 * then run npx vitest run tests/core/file/removeComments.golden.test.ts -u.
 * Review each .expected diff against its input before committing.
 *
 * Snapshots record current behavior. The known-2044-* fixtures are regression
 * cases for #2044 (JS/TS strings, regexes and templates cut at `//` or `/*`).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assert, describe, expect, test } from 'vitest';
import { getFileManipulator, supportedCommentExtensions } from '../../../src/core/file/fileManipulate.js';

const fixturesDir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures');
const EXPECTED_SUFFIX = '.expected';

const allFiles = fs
  .readdirSync(fixturesDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .flatMap((langDir) =>
    fs.readdirSync(path.join(fixturesDir, langDir.name)).map((fileName) => ({ lang: langDir.name, fileName })),
  )
  .sort((a, b) => `${a.lang}/${a.fileName}`.localeCompare(`${b.lang}/${b.fileName}`));

const fixtures = allFiles.filter(({ fileName }) => !fileName.endsWith(EXPECTED_SUFFIX));

describe('removeComments golden fixtures', () => {
  test('fixtures cover every supported extension', () => {
    const extensions = new Set(fixtures.map(({ fileName }) => path.extname(fileName)));
    expect([...extensions].sort()).toEqual([...supportedCommentExtensions].sort());
  });

  test('every expected file has a matching input', () => {
    const inputs = new Set(fixtures.map(({ lang, fileName }) => `${lang}/${fileName}`));
    const orphans = allFiles
      .filter(({ fileName }) => fileName.endsWith(EXPECTED_SUFFIX))
      .map(({ lang, fileName }) => `${lang}/${fileName.slice(0, -EXPECTED_SUFFIX.length)}`)
      .filter((input) => !inputs.has(input));
    expect(orphans).toEqual([]);
  });

  test.each(fixtures)('$lang/$fileName', async ({ lang, fileName }) => {
    const inputPath = path.join(fixturesDir, lang, fileName);

    const manipulator = getFileManipulator(fileName);
    assert(manipulator);
    const content = fs.readFileSync(inputPath, 'utf8');
    if (fileName === 'heredoc-crlf.sh') {
      expect(content).toMatch(/^(?:[^\r\n]*\r\n)+$/);
    }

    await expect(manipulator.removeComments(content)).toMatchFileSnapshot(`${inputPath}${EXPECTED_SUFFIX}`);
  });
});
