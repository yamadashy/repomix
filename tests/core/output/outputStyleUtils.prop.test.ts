import * as fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import { extensionToLanguageMap, getLanguageFromFilePath } from '../../../src/core/output/outputStyleUtils.js';

const languages = new Set(Object.values(extensionToLanguageMap));

// Names inherited from Object.prototype, mixed with arbitrary strings so plain
// object lookups on them are exercised alongside ordinary input.
const prototypeNameArb = fc.constantFrom(
  'constructor',
  '__proto__',
  'toString',
  'hasOwnProperty',
  'valueOf',
  'isPrototypeOf',
  'propertyIsEnumerable',
  'toLocaleString',
);
const segmentArb = fc.oneof(prototypeNameArb, fc.constantFrom(...Object.keys(extensionToLanguageMap)), fc.string());

// Paths built from segments joined by separators that the lookup splits on.
const filePathArb = fc
  .array(fc.tuple(fc.constantFrom('', '.', '/', '\\'), segmentArb), { maxLength: 5 })
  .map((parts) => parts.map(([separator, segment]) => separator + segment).join(''));

describe('getLanguageFromFilePath (property)', () => {
  test('returns an empty string or a language from the map', async () => {
    await fc.assert(
      fc.property(filePathArb, (filePath) => {
        const language = getLanguageFromFilePath(filePath);
        expect(language === '' || languages.has(language)).toBe(true);
      }),
    );
  });
});
