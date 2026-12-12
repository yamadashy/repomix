import fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import { hasLongBase64Run } from '../../../src/core/file/truncateBase64.js';

// hasLongBase64Run is the precheck for standaloneBase64Pattern,
// /([A-Za-z0-9+/]{256,}={0,2})/g. The `={0,2}` tail is optional, so the pattern
// matches somewhere exactly when this simpler regex does.
const reference = /[A-Za-z0-9+/]{256,}/;

const base64Chars = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'];

// Characters just outside each base64 range ('@' '[' '`' '{' ':' and '*' ',' '.' around
// '+' and '/'), padding, and common non-base64 text.
const separatorArb = fc.constantFrom('@', '[', '`', '{', ':', '=', '-', '_', '*', ',', '.', ' ', '\n', 'é', '\uD83D');

// Run lengths cluster around the 256 threshold so both sides of it are hit.
const runArb = fc
  .oneof(
    { weight: 3, arbitrary: fc.integer({ min: 250, max: 260 }) },
    { weight: 1, arbitrary: fc.integer({ min: 0, max: 20 }) },
  )
  .chain((length) => fc.array(fc.constantFrom(...base64Chars), { minLength: length, maxLength: length }))
  .map((chars) => chars.join(''));

const contentArb = fc.oneof(
  {
    weight: 4,
    arbitrary: fc
      .array(fc.tuple(runArb, fc.array(separatorArb, { minLength: 1, maxLength: 2 })), { maxLength: 4 })
      .map((parts) => parts.map(([run, seps]) => run + seps.join('')).join('')),
  },
  { weight: 1, arbitrary: fc.string({ unit: 'binary' }) },
);

describe('hasLongBase64Run (property)', () => {
  test('agrees with the regex it prechecks', () => {
    const seen = { true: 0, false: 0 };
    fc.assert(
      fc.property(contentArb, (content) => {
        const expected = reference.test(content);
        seen[`${expected}`]++;
        expect(hasLongBase64Run(content)).toBe(expected);
      }),
    );
    // Make sure the generator actually reaches both outcomes.
    expect(seen.true).toBeGreaterThan(0);
    expect(seen.false).toBeGreaterThan(0);
  });
});
