import * as fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import { splitOutputIntoChunks } from '../../../src/core/metrics/calculateOutputMetrics.js';

const isHighSurrogate = (code: number): boolean => code >= 0xd800 && code <= 0xdbff;
const isLowSurrogate = (code: number): boolean => code >= 0xdc00 && code <= 0xdfff;

// Surrogate pairs, lone surrogates and CRLF are frequent so that small chunk sizes put
// boundaries right next to them.
const contentArb = fc
  .array(
    fc.oneof(
      fc.constantFrom('a', '\r\n', '\r', '\n', '😀', '\uD83D', '\uDE00', 'é'),
      fc.string({ unit: 'binary', maxLength: 4 }),
    ),
    { maxLength: 30 },
  )
  .map((parts) => parts.join(''));

describe('splitOutputIntoChunks (property)', () => {
  test('chunks concatenate to the input and never split a surrogate pair', async () => {
    await fc.assert(
      fc.property(contentArb, fc.integer({ min: 1, max: 8 }), (content, chunkSize) => {
        const chunks = splitOutputIntoChunks(content, chunkSize);

        expect(chunks.join('')).toBe(content);
        let offset = 0;
        for (const chunk of chunks) {
          // A chunk is non-empty and grows past chunkSize only to keep a pair together
          expect(chunk.length).toBeGreaterThan(0);
          expect(chunk.length).toBeLessThanOrEqual(chunkSize + 1);
          offset += chunk.length;
          if (offset < content.length) {
            const splitsPair =
              isHighSurrogate(content.charCodeAt(offset - 1)) && isLowSurrogate(content.charCodeAt(offset));
            expect(splitsPair).toBe(false);
          }
        }
      }),
    );
  });
});
