import fs from 'node:fs/promises';
import path from 'node:path';
import fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import { readRawFile } from '../../../src/core/file/fileRead.js';
import { silenceLogger } from '../../testing/loggerDoubles.js';
import { createTempDir } from '../../testing/tempDir.js';

// Only Unicode encodings are checked. Legacy encodings (Shift_JIS, GBK, windows-1251, ...)
// have no exact-or-skip guarantee: the same bytes are valid text in several of them
// (windows-1251 "Это" is windows-1252 "Ýòî"), so jschardet's guess can be wrong without any
// decode error.

// Text mixing graphemes from the whole Unicode range with characters that hit decoding edge
// cases: NULL, U+FEFF (a BOM when leading), U+FFFD, astral characters and Latin-1 bytes.
const textArb = fc.oneof(
  fc.string({ unit: 'grapheme', maxLength: 200 }),
  fc.string({
    unit: fc.constantFrom('a', ' ', '\n', '\r', '\t', 'é', '\u00ff', '日', '\u0000', '\uFEFF', '\uFFFD', '😀'),
    maxLength: 40,
  }),
);

const encodings: { name: string; encode: (text: string) => Buffer; skipped: (text: string) => boolean }[] = [
  {
    // NULL makes the file binary, and a leading U+FEFF is read as a BOM.
    name: 'UTF-8',
    encode: (text) => Buffer.from(text, 'utf8'),
    skipped: (text) => text.includes('\u0000') || text.startsWith('\uFEFF'),
  },
  {
    name: 'UTF-8 with BOM',
    encode: (text) => Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from(text, 'utf8')]),
    skipped: () => false,
  },
  {
    // `FF FE 00 00` is the UTF-32 LE BOM, so text starting with NULL is ambiguous. U+FFFD in
    // the decoded text is taken as a decode error.
    name: 'UTF-16 LE with BOM',
    encode: (text) => Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(text, 'utf16le')]),
    skipped: (text) => text.startsWith('\u0000') || text.includes('\uFFFD'),
  },
  {
    name: 'UTF-16 BE with BOM',
    encode: (text) => Buffer.concat([Buffer.from([0xfe, 0xff]), Buffer.from(text, 'utf16le').swap16()]),
    skipped: (text) => text.includes('\uFFFD'),
  },
];

// Each run writes and reads one file, so the timeout grows with the run count
// (`npm run test-prop-deep` would otherwise exceed the default 15s).
const fileSystemTestTimeout = Math.max(60_000, (fc.readConfigureGlobal().numRuns ?? 100) * 20);

describe('readRawFile decoding (property)', () => {
  test.each(encodings)(
    'returns $name text exactly',
    { timeout: fileSystemTestTimeout },
    async ({ encode, skipped }) => {
      silenceLogger();
      const tempDir = await createTempDir('repomix-file-read-prop-');
      const filePath = path.join(tempDir, 'file.txt');
      await fc.assert(
        fc.asyncProperty(
          textArb.filter((text) => !skipped(text)),
          async (text) => {
            await fs.writeFile(filePath, encode(text));
            expect(await readRawFile(filePath, Number.MAX_SAFE_INTEGER)).toEqual({ content: text });
          },
        ),
      );
    },
  );
});
