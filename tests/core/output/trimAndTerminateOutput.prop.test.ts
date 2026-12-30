import * as fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import { trimAndTerminateOutput } from '../../../src/core/output/outputGenerate.js';

// Pieces biased toward the characters trim() does or does not strip. U+0085 (NEL),
// U+200B (zero-width space) and U+180E are not trimmed by String.prototype.trim,
// so they sit on the boundary of the whitespace set.
const pieceArb = fc.constantFrom(
  '',
  ' ',
  '\n',
  '\r\n',
  '\r',
  '\t',
  '\v',
  '\f',
  '\uFEFF',
  '\u00A0',
  '\u1680',
  '\u2028',
  '\u2029',
  '\u3000',
  '\u0085',
  '\u200B',
  '\u180E',
  'a',
  'x y',
  '\n\n',
);

const whitespaceBiasedArb = fc.array(pieceArb, { maxLength: 30 }).map((pieces) => pieces.join(''));

const inputArb = fc.oneof(
  { weight: 4, arbitrary: whitespaceBiasedArb },
  { weight: 1, arbitrary: fc.constant('') },
  { weight: 1, arbitrary: fc.string({ unit: 'grapheme' }) },
  { weight: 1, arbitrary: fc.string({ unit: 'binary' }) },
  // Random content wrapped in whitespace, the shape rendered output usually has.
  {
    weight: 2,
    arbitrary: fc
      .tuple(whitespaceBiasedArb, fc.string({ unit: 'grapheme' }), whitespaceBiasedArb)
      .map(([a, b, c]) => a + b + c),
  },
);

describe('trimAndTerminateOutput (property)', () => {
  test('equals s.trim() + "\\n" for any string', async () => {
    await fc.assert(
      fc.property(inputArb, (s) => {
        expect(trimAndTerminateOutput(s)).toBe(`${s.trim()}\n`);
      }),
    );
  });
});
