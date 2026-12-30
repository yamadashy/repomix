import fs from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import process from 'node:process';
import * as fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import { escapeGlobLiteralPath, searchFiles } from '../../../src/core/file/fileSearch.js';
import { buildSplitOutputFilePath } from '../../../src/core/output/outputSplit.js';
import { silenceLogger } from '../../testing/loggerDoubles.js';
import { createTempDir } from '../../testing/tempDir.js';
import { createMockConfig } from '../../testing/testUtils.js';

// globby hands patterns to fast-glob, which expands braces with micromatch and then matches
// with micromatch regexes. micromatch is loaded from globby's own dependency tree (it ships no
// types), so the oracle is the matcher that actually runs, not a reimplementation.
type Micromatch = {
  braces: (pattern: string, options: Record<string, unknown>) => string[];
  makeRe: (pattern: string, options: Record<string, unknown>) => RegExp;
};
const requireFromTest = createRequire(import.meta.url);
const micromatch = requireFromTest('micromatch') as Micromatch;
const globParent = requireFromTest('glob-parent') as (pattern: string, options: Record<string, unknown>) => string;

// Mirrors how fast-glob selects a path for one pattern with the options repomix passes
// (dot: true): expand braces, then match each expansion inside the directory glob-parent
// derives from it.
const fastGlobSelects = (pattern: string, filePath: string): boolean => {
  if (pattern.startsWith('!')) {
    // fast-glob would treat this as a negative pattern, never as a file to include.
    return false;
  }
  const options = { dot: true, posix: true, strictSlashes: false };
  return micromatch.braces(pattern, { expand: true, nodupes: true, keepEscaping: true }).some((expanded) => {
    const baseDirectory = globParent(expanded, { flipBackslashes: false });
    const insideBase = baseDirectory === '.' || filePath.startsWith(`${baseDirectory}/`);
    return insideBase && micromatch.makeRe(expanded, options).test(filePath);
  });
};

// Glob and extglob syntax, mixed with plain and arbitrary Unicode text.
const fragmentArb = fc.oneof(
  fc.constantFrom(
    '{',
    '}',
    ',',
    '{a,b}',
    '*',
    '**',
    '?',
    '!',
    '!(a)',
    '+(a)',
    '@(a)',
    '*(a)',
    '?(a)',
    '(',
    ')',
    '[',
    ']',
    '[ab]',
    '[!a]',
    '|',
    '\\',
    '#',
    '.',
    '$',
    '^',
    '-',
    '%',
    '~',
    '&',
    ' ',
    'a',
    'b',
    "'",
    '"',
    '`',
  ),
  fc.string({ unit: 'grapheme', maxLength: 3 }),
);
const segmentArb = fc
  .array(fragmentArb, { minLength: 1, maxLength: 5 })
  .map((parts) => parts.join('').replace(/[/\0]/g, ''))
  .filter((segment) => segment !== '' && segment !== '.' && segment !== '..');
// Relative POSIX paths as fileSearch builds them for stdin entries.
const filePathArb = fc.array(segmentArb, { minLength: 1, maxLength: 3 }).map((segments) => segments.join('/'));

// Paths a glob reading of `filePath` could select: its brace expansions, bracketed spellings,
// and its metacharacters replaced by plain characters.
const braceExpansions = (filePath: string): string[] => {
  try {
    return micromatch.braces(filePath, { expand: true });
  } catch {
    // braces throws on some unbalanced input; those paths simply get no expansion decoys.
    return [];
  }
};
// Each special character spelled as a bracket class or group, which a glob could also match.
const bracketedSpellings = (filePath: string): string[] =>
  [...filePath.matchAll(/[\\()[\]{}*?!+@|'"`$^\u00a0\ufeff]/g)].flatMap(({ 0: char, index }) =>
    [`[${char}]`, `[\\${char}]`, `@(${char})`].map(
      (spelling) => filePath.slice(0, index) + spelling + filePath.slice(index + 1),
    ),
  );
const decoysFor = (filePath: string): string[] => [
  ...braceExpansions(filePath),
  ...bracketedSpellings(filePath),
  filePath.replace(/[\\()[\]{}*?!+@|,]/g, 'a'),
  filePath.replace(/[\\()[\]{}*?!+@|,]/g, ''),
  filePath.replace(/^!/, ''),
];

describe('escapeGlobLiteralPath (property)', () => {
  test.each(['linux', 'win32'] as const)(
    'the escaped pattern selects exactly the original path (%s)',
    async (platform) => {
      await fc.assert(
        fc.property(filePathArb, fc.array(filePathArb, { maxLength: 5 }), (filePath, others) => {
          const pattern = escapeGlobLiteralPath(filePath, platform);
          if (platform === 'win32') {
            // fast-glob on Windows reads a pattern starting with `\` as an absolute path
            expect(pattern.startsWith('\\')).toBe(false);
          }
          expect(fastGlobSelects(pattern, filePath)).toBe(true);
          for (const other of [...decoysFor(filePath), ...others]) {
            // On a Windows host picomatch reads `\` in a tested path as a separator; fast-glob never
            // hands it such a path there, since `\` cannot be part of a file name
            if (other !== filePath && !(process.platform === 'win32' && other.includes('\\'))) {
              expect(fastGlobSelects(pattern, other)).toBe(false);
            }
          }
        }),
      );
    },
  );
});

// Windows file names cannot contain these characters or end in a dot or space, so those runs
// keep only names every CI platform can create. Left out everywhere, as globby never lists them
// whatever the output path: backslashes (its ignore-file filter rejects such paths) and line
// terminators (picomatch's `*` does not match a name made only of them).
const isCreatableSegment = (segment: string): boolean =>
  !/[\\\n\r\u2028\u2029]/.test(segment) &&
  (process.platform !== 'win32' ||
    (!/[<>:"|?*]/.test(segment) && ![...segment].some((char) => char < ' ') && !/[. ]$/.test(segment)));
// Decoys can lose a whole segment (e.g. `{/a` without its brace), so they are re-checked too.
// A directory named `**` is left out: with a `*` directory below it, the scan returns only the
// files under it whatever the output path (also on main, outside this test's scope).
const isCreatablePath = (filePath: string): boolean =>
  filePath
    .split('/')
    .every(
      (segment, i, segments) =>
        segment !== '' &&
        segment !== '.' &&
        segment !== '..' &&
        !(segment === '**' && i < segments.length - 1) &&
        isCreatableSegment(segment),
    );
const outputPathArb = filePathArb.filter(isCreatablePath);

// Case- and normalization-insensitive keys: two names sharing a key are one file on macOS and
// Windows file systems. Both case mappings are used, since some names meet only in one of them
// (`ς`/`σ` uppercase alike, `ß`/`ẞ` lowercase alike); merging too much only skips a candidate.
const fileSystemKeys = (filePath: string): string[] => {
  const normalized = filePath.normalize('NFC');
  return [`l:${normalized.toLowerCase()}`, `u:${normalized.toUpperCase()}`];
};

// Each run writes files and scans them twice, so the timeout grows with the run count
// (`npm run test-prop-deep` would otherwise exceed the default 15s). 100 runs take about 17s
// under Bun on Windows CI, so the floor leaves room for slow file systems.
const fileSystemTestTimeout = Math.max(60_000, (fc.readConfigureGlobal().numRuns ?? 100) * 60);

// Whether `filePath` is a part that --split-output writes next to `outputPath`.
const isSplitPart = (outputPath: string, filePath: string): boolean => {
  const extension = path.posix.extname(outputPath);
  const base = extension ? outputPath.slice(0, -extension.length) : outputPath;
  return (
    filePath.length > base.length + extension.length + 1 &&
    filePath.startsWith(`${base}.`) &&
    filePath.endsWith(extension) &&
    /^[1-9][0-9]*$/.test(filePath.slice(base.length + 1, filePath.length - extension.length))
  );
};

describe('searchFiles output self-ignore (property)', () => {
  test('ignores only the output file, read as a literal path', { timeout: fileSystemTestTimeout }, async () => {
    silenceLogger();
    const tempDir = await createTempDir('repomix-output-ignore-prop-');
    let runIndex = 0;
    await fc.assert(
      fc.property(
        outputPathArb,
        fc.array(outputPathArb, { maxLength: 3 }),
        fc.boolean(),
        async (outputPath, others, splitOutput) => {
          const rootDir = path.join(tempDir, String(runIndex++));
          // With --split-output, parts 1 and 23 are previous output too; part 0 is never written,
          // so a file with that name belongs to the user.
          const parts = splitOutput ? [1, 23].map((part) => buildSplitOutputFilePath(outputPath, part)) : [];
          const userFiles = splitOutput ? [buildSplitOutputFilePath(outputPath, 0)] : [];
          // Create the output files first, then decoys that a glob reading of their paths would
          // select, skipping any that clash with an existing file or directory.
          const created = new Set<string>();
          const createdKeys = new Set<string>();
          const candidates = [
            outputPath,
            ...parts,
            ...userFiles,
            ...[outputPath, ...parts].flatMap(decoysFor),
            ...others,
          ];
          // Spelling of each directory created so far, by its case-insensitive key: on macOS and
          // Windows `A/x` would land in an existing `a/`, and the scan would report `a/x`.
          const directorySpellings = new Map<string, string>();
          const hasOtherSpelling = (filePath: string) =>
            path.posix
              .dirname(filePath)
              .split('/')
              .some((_, i, segments) => {
                const directory = segments.slice(0, i + 1).join('/');
                return (
                  directory !== '.' &&
                  fileSystemKeys(directory).some((key) => {
                    const spelling = directorySpellings.get(key);
                    return spelling !== undefined && spelling !== directory;
                  })
                );
              });
          for (const filePath of candidates) {
            const keys = fileSystemKeys(filePath);
            if (keys.some((key) => createdKeys.has(key)) || !isCreatablePath(filePath) || hasOtherSpelling(filePath)) {
              continue;
            }
            try {
              await fs.mkdir(path.dirname(path.join(rootDir, filePath)), { recursive: true });
              const segments = filePath.split('/').slice(0, -1);
              for (let i = 1; i <= segments.length; i++) {
                const directory = segments.slice(0, i).join('/');
                for (const key of fileSystemKeys(directory)) {
                  directorySpellings.set(key, directory);
                }
              }
              await fs.writeFile(path.join(rootDir, filePath), 'x', { flag: 'wx' });
              created.add(filePath);
              for (const key of keys) {
                createdKeys.add(key);
              }
            } catch {
              // A decoy whose directory is an existing file (or the reverse) is skipped.
            }
          }
          const baseConfig = {
            cwd: rootDir,
            ignore: { useGitignore: false, useDotIgnore: false, useDefaultPatterns: false },
          };
          const isOutput = (filePath: string) =>
            filePath === outputPath || (splitOutput && isSplitPart(outputPath, filePath));

          const withoutOutput = await searchFiles(
            rootDir,
            createMockConfig({ ...baseConfig, output: { filePath: '' } }),
          );
          const withOutput = await searchFiles(
            rootDir,
            createMockConfig({
              ...baseConfig,
              output: { filePath: outputPath, ...(splitOutput ? { splitOutput: 1024 } : {}) },
            }),
          );

          expect(withoutOutput.filePaths.sort()).toEqual([...created].sort());
          expect(withOutput.filePaths.sort()).toEqual([...created].filter((filePath) => !isOutput(filePath)).sort());
          await fs.rm(rootDir, { recursive: true, force: true });
        },
      ),
    );
  });
});
