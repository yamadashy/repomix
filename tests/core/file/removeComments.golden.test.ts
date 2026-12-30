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
import { supportedCommentExtensions, supportedCommentFileNames } from '../../../src/core/file/fileManipulate.js';
import { getFixtureRemover } from '../../testing/commentRemoval.js';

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

// Exercise aliases against the same input and snapshot as the representative file.
const aliases: Record<string, string[]> = {
  'run.bat': ['run.cmd'],
  'message.proto': ['a.glsl', 'a.vert', 'a.frag', 'a.shader', 'a.cginc'],
  'raw.hh': ['a.hxx', 'a.mm', 'a.hlsl', 'a.hlsli', 'a.cu', 'a.ino'],
  'CMakeLists.txt': ['a.cmake'],
  Dockerfile: ['Containerfile', 'a.dockerfile', 'Dockerfile.dev'],
  'query.graphql': ['query.gql'],
  'build.gradle': ['a.groovy', 'Jenkinsfile'],
  'main.tf': ['a.tfvars', 'a.hcl'],
  'options.jsonc': ['a.json5'],
  Makefile: ['GNUmakefile', 'Makefile.am', 'a.mk'],
  'run.pl': ['a.pm'],
  'run.ps1': ['a.psm1', 'a.psd1'],
  Gemfile: [
    'Rakefile',
    'Podfile',
    'Vagrantfile',
    'Brewfile',
    'Fastfile',
    'a.rake',
    'a.gemspec',
    'a.podspec',
    'config.ru',
  ],
  'Build.scala': ['a.sbt', 'a.sc'],
  'icon.svg': ['a.xsl', 'a.xslt'],
};

const cases = fixtures.flatMap(({ lang, fileName }) =>
  [fileName, ...(aliases[fileName] ?? [])].map((target) => ({ lang, fileName, target })),
);

describe('removeComments golden fixtures', () => {
  test('fixtures cover every supported extension and file name', () => {
    const names = new Set(cases.map(({ target }) => target.toLowerCase()));
    const extensions = new Set([...names].map((name) => path.extname(name)));
    expect(supportedCommentExtensions.filter((ext) => !extensions.has(ext))).toEqual([]);
    expect(supportedCommentFileNames.filter((name) => !names.has(name))).toEqual([]);
  });

  test('every expected file has a matching input', () => {
    const inputs = new Set(fixtures.map(({ lang, fileName }) => `${lang}/${fileName}`));
    const orphans = allFiles
      .filter(({ fileName }) => fileName.endsWith(EXPECTED_SUFFIX))
      .map(({ lang, fileName }) => `${lang}/${fileName.slice(0, -EXPECTED_SUFFIX.length)}`)
      .filter((input) => !inputs.has(input));
    expect(orphans).toEqual([]);
  });

  test.each(cases)('$lang/$target', async ({ lang, fileName, target }) => {
    const inputPath = path.join(fixturesDir, lang, fileName);

    const removeComments = getFixtureRemover(target);
    assert(removeComments);
    const content = fs.readFileSync(inputPath, 'utf8');
    if (fileName === 'heredoc-crlf.sh') {
      expect(content).toMatch(/^(?:[^\r\n]*\r\n)+$/);
    }

    await expect(removeComments(content)).toMatchFileSnapshot(`${inputPath}${EXPECTED_SUFFIX}`);
  });
});
