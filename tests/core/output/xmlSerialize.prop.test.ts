import { DOMParser } from '@xmldom/xmldom';
import * as fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import { serializeXml } from '../../../src/core/output/xmlSerialize.js';

// Fails on any well-formedness error; warnings (such as one for U+FFFD) are not errors.
const parseStrict = (xml: string) =>
  new DOMParser({
    onError: (level, message) => {
      if (level !== 'warning') {
        throw new Error(message);
      }
    },
  }).parseFromString(xml, 'text/xml');

// Text XML 1.0 can represent: no lone surrogates and no U+FFFE/U+FFFF, and no control
// characters other than tab, LF and CR (the serializer passes those through as is). U+2028 and
// U+2029 are left out too: xmldom reads them as line breaks even in attribute values.
const isXmlRepresentable = (value: string): boolean =>
  [...value].every((char) => {
    const code = char.codePointAt(0) ?? 0;
    const isControl = code < 0x20 || (code >= 0x7f && code <= 0x9f);
    const isLoneSurrogate = code >= 0xd800 && code <= 0xdfff;
    return (
      code === 0x9 ||
      code === 0xa ||
      code === 0xd ||
      (!isControl && !isLoneSurrogate && ![0x2028, 0x2029, 0xfffe, 0xffff].includes(code))
    );
  });

const xmlStringArb = fc
  .array(
    fc.oneof(
      fc.constantFrom('\t', '\n', '\r', '\r\n', ' ', '&', '<', '>', '"', "'", ']]>', '&amp;', '&#9;', '<!--', 'a'),
      fc.string({ unit: 'grapheme', maxLength: 3 }),
    ),
    { maxLength: 8 },
  )
  .map((parts) => parts.join(''))
  .filter(isXmlRepresentable);

// A parser reads CRLF and a lone CR in text as LF (XML end-of-line handling). Text content
// keeps raw CR on purpose, for byte compatibility with fast-xml-builder's output.
const normalizeLineEndings = (value: string): string => value.replace(/\r\n?/g, '\n');

describe('serializeXml (property)', () => {
  test('a parser reads back every file path exactly and its content up to line endings', async () => {
    await fc.assert(
      fc.property(
        xmlStringArb,
        fc.array(fc.record({ path: xmlStringArb, content: xmlStringArb }), { maxLength: 4 }),
        (header, files) => {
          const xml = serializeXml({
            repomix: {
              file_summary: { purpose: header },
              files: {
                '#text': header,
                file: files.map((file) => ({ '#text': file.content, '@_path': file.path })),
              },
            },
          });

          const root = parseStrict(xml).documentElement;
          expect(root?.getElementsByTagName('purpose')[0]?.textContent).toBe(normalizeLineEndings(header));
          const fileElements = Array.from(root?.getElementsByTagName('file') ?? []);
          expect(fileElements.map((element) => element.getAttribute('path'))).toEqual(files.map((file) => file.path));
          expect(fileElements.map((element) => element.textContent)).toEqual(
            files.map((file) => normalizeLineEndings(file.content)),
          );
        },
      ),
    );
  });
});
