import * as fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import {
  type CommentRemover,
  getCommentRemover,
  rtrimLines,
  supportedCommentExtensions,
} from '../../../src/core/file/fileManipulate.js';

const removerFor = (ext: string): CommentRemover => {
  const removeComments = getCommentRemover(`file${ext}`);
  if (removeComments === null) {
    throw new Error(`No comment remover registered for ${ext}`);
  }
  return removeComments;
};

// Comment and string delimiters of the supported languages, plus SFC section tags and
// heredoc / block-scalar openers, mixed with short arbitrary text. Inputs stay small so
// the default run is fast.
const markerArb = fc.constantFrom(
  '//',
  '/*',
  '*/',
  '#',
  '--',
  '<!--',
  '-->',
  '"',
  "'",
  '`',
  '"""',
  '\\',
  ' ',
  '\t',
  '\n',
  '\r\n',
  'a',
  'url(',
  ')',
  '<?php ',
  '<script>',
  '</script>',
  '<style>',
  '</style>',
  '<<EOF',
  'EOF',
  'key: |',
  '=begin',
  '=end',
);

const contentArb = fc
  .array(fc.oneof({ weight: 4, arbitrary: markerArb }, { weight: 1, arbitrary: fc.string({ maxLength: 6 }) }), {
    maxLength: 24,
  })
  .map((parts) => parts.join(''));

const countLf = (s: string): number => s.split('\n').length - 1;
const toLf = (s: string): string => s.replace(/\r\n/g, '\n');

test('rtrimLines matches trimming each LF-delimited line independently', async () => {
  const whitespace = fc.constantFrom(
    ' ',
    '\t',
    '\n',
    '\r',
    '\r\n',
    '\v',
    '\f',
    '\u2028',
    '\u2029',
    '\uFEFF',
    '\u00A0',
    '\u3000',
    '\u2003',
  );
  const part = fc.oneof(whitespace, whitespace, fc.string({ unit: 'binary', maxLength: 6 }));
  await fc.assert(
    fc.property(fc.array(part), (parts) => {
      const content = parts.join('');
      expect(rtrimLines(content)).toBe(
        content
          .split('\n')
          .map((line) => line.trimEnd())
          .join('\n'),
      );
    }),
  );
});

describe('removeComments (property)', () => {
  describe.each(supportedCommentExtensions)('%s', (ext) => {
    const removeComments = removerFor(ext);

    test('never throws and preserves the newline count', async () => {
      await fc.assert(
        fc.property(fc.oneof(contentArb, fc.string({ unit: 'binary', maxLength: 40 })), (content) => {
          expect(countLf(removeComments(content))).toBe(countLf(content));
        }),
      );
    });

    test('gives the same result for CRLF input as for LF input', async () => {
      await fc.assert(
        fc.property(contentArb, (content) => {
          // Lone CRs are dropped so the LF and CRLF variants differ only in line breaks.
          const lf = toLf(content).replace(/\r/g, '');
          const crlf = lf.replace(/\n/g, '\r\n');
          expect(toLf(removeComments(crlf))).toBe(toLf(removeComments(lf)));
        }),
      );
    });
  });
});
