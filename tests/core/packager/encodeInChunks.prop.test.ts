import * as fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import { encodeInChunks } from '../../../src/core/packager/writeOutputToDisk.js';

// Surrogate halves, paired and lone, plus multi-byte characters, so chunk boundaries
// regularly land inside or next to a surrogate pair.
const pieceArb = fc.constantFrom('a', '\n', 'é', '日', '😀', '\uD83D', '\uDE00', '􏿿');

const contentArb = fc.oneof(
  fc.string({ unit: 'binary', maxLength: 40 }),
  fc.array(pieceArb, { maxLength: 30 }).map((pieces) => pieces.join('')),
);

describe('encodeInChunks (property)', () => {
  test('the chunks concatenate to the UTF-8 encoding of the whole string', async () => {
    await fc.assert(
      fc.property(contentArb, fc.integer({ min: 1, max: 12 }), (content, chunkChars) => {
        expect(Buffer.concat([...encodeInChunks(content, chunkChars)])).toEqual(Buffer.from(content, 'utf8'));
      }),
    );
  });
});
