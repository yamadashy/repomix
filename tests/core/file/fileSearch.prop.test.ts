import { createRequire } from 'node:module';
import fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import { escapeGlobLiteralPath } from '../../../src/core/file/fileSearch.js';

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
  test('the escaped pattern selects exactly the original path', () => {
    fc.assert(
      fc.property(filePathArb, fc.array(filePathArb, { maxLength: 5 }), (filePath, others) => {
        const pattern = escapeGlobLiteralPath(filePath);
        expect(fastGlobSelects(pattern, filePath)).toBe(true);
        for (const other of [...decoysFor(filePath), ...others]) {
          if (other !== filePath) {
            expect(fastGlobSelects(pattern, other)).toBe(false);
          }
        }
      }),
    );
  });
});
