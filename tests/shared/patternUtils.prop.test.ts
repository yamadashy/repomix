import * as fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import { splitPatterns } from '../../src/shared/patternUtils.js';

// A glob pattern with balanced (possibly nested) brace groups, the only place a comma may appear.
const { pattern: patternArb } = fc.letrec<{ pattern: string; braces: string }>((tie) => ({
  pattern: fc
    .array(fc.oneof({ weight: 3, arbitrary: fc.stringMatching(/^[a-z*/.!-]{1,4}$/) }, tie('braces')), {
      minLength: 1,
      maxLength: 3,
    })
    .map((parts) => parts.join('')),
  braces: fc
    .array(fc.oneof({ depthSize: 'small' }, fc.stringMatching(/^[a-z*.]{0,3}$/), tie('pattern')), {
      minLength: 1,
      maxLength: 3,
    })
    .map((alternatives) => `{${alternatives.join(',')}}`),
}));

const whitespaceArb = fc.stringMatching(/^[ \t]{0,2}$/);

describe('splitPatterns (property)', () => {
  test('recovers each pattern from a comma list with stray whitespace and empty segments', async () => {
    await fc.assert(
      fc.property(
        fc.array(
          fc.oneof(
            { weight: 4, arbitrary: fc.tuple(whitespaceArb, patternArb, whitespaceArb).map((parts) => parts.join('')) },
            whitespaceArb,
          ),
          { maxLength: 6 },
        ),
        (segments) => {
          const expected = segments.map((segment) => segment.trim()).filter((segment) => segment !== '');
          expect(splitPatterns(segments.join(','))).toEqual(expected);
        },
      ),
    );
  });

  test('never returns an empty or untrimmed pattern', async () => {
    await fc.assert(
      fc.property(fc.string({ unit: fc.constantFrom('a', '*', ',', ' ', '\t', '{', '}', '\\') }), (input) => {
        for (const pattern of splitPatterns(input)) {
          expect(pattern).not.toBe('');
          expect(pattern).toBe(pattern.trim());
        }
      }),
    );
  });
});
