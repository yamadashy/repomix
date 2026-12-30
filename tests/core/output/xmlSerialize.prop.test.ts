import { DOMParser } from '@xmldom/xmldom';
import * as fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import { generateOutput } from '../../../src/core/output/outputGenerate.js';
import { createMockConfig } from '../../testing/testUtils.js';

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

// XML stores each path in an attribute, JSON uses it as an object key. Generate
// unique paths so both formats can represent the same input without collisions.
const filesArb = fc.uniqueArray(
  fc.record({
    path: fc.oneof(xmlStringArb, fc.constantFrom('__proto__', 'constructor', 'toString', 'true', '0', 'src/😀.ts')),
    content: xmlStringArb,
  }),
  { maxLength: 6, selector: (file) => file.path },
);

describe('parsable output (property)', () => {
  test('XML and JSON parsers recover the header, paths and contents of the same files', async () => {
    await fc.assert(
      fc.property(xmlStringArb, filesArb, async (headerText, files) => {
        const paths = files.map((file) => file.path);
        const render = (style: 'xml' | 'json') => {
          const config = createMockConfig({
            output: { style, headerText, parsableStyle: true, git: { sortByChanges: false } },
          });
          return generateOutput([config.cwd], config, files, paths);
        };

        const root = parseStrict(await render('xml')).documentElement;
        expect(root?.getElementsByTagName('user_provided_header')[0]?.textContent).toBe(
          normalizeLineEndings(headerText),
        );
        const elements = Array.from(root?.getElementsByTagName('file') ?? []);
        expect(elements.map((element) => element.getAttribute('path'))).toEqual(paths);
        expect(elements.map((element) => element.textContent)).toEqual(
          files.map((file) => normalizeLineEndings(file.content)),
        );

        const json = JSON.parse(await render('json'));
        expect(json.userProvidedHeader).toBe(headerText || undefined);
        // Numeric keys can change enumeration order. Check own keys and values independently.
        expect(Object.keys(json.files).sort()).toEqual([...paths].sort());
        for (const file of files) expect(json.files[file.path]).toBe(file.content);
      }),
    );
  });
});
