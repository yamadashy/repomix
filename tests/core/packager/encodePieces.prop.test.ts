import * as fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import { encodePieces } from '../../../src/core/packager/writeOutputToDisk.js';

// Surrogate halves, paired and lone, plus multi-byte characters, so chunk boundaries
// regularly land inside or next to a surrogate pair.
const pieceArb = fc.constantFrom('a', '\n', 'é', '日', '😀', '\uD83D', '\uDE00', '􏿿');

const contentArb = fc.oneof(
  fc.string({ unit: 'binary', maxLength: 40 }),
  fc.array(pieceArb, { maxLength: 30 }).map((pieces) => pieces.join('')),
);

// The templates put ASCII text around every content, so no surrogate pair spans two pieces.
const piecesArb = fc.array(
  contentArb.map((content) => `${content}\n`),
  { maxLength: 6 },
);

describe('encodePieces (property)', () => {
  test('the chunks concatenate to the UTF-8 encoding of the joined pieces', async () => {
    await fc.assert(
      fc.property(piecesArb, fc.integer({ min: 4, max: 24 }), (pieces, chunkBytes) => {
        const chunks = [...encodePieces(pieces, chunkBytes)];
        expect(Buffer.concat(chunks)).toEqual(Buffer.from(pieces.join(''), 'utf8'));
      }),
    );
  });
});
