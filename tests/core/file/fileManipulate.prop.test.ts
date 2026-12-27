import fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import {
  type FileManipulator,
  getFileManipulator,
  rtrimLines,
  supportedCommentExtensions,
} from '../../../src/core/file/fileManipulate.js';

const manipulatorFor = (ext: string): FileManipulator => {
  const manipulator = getFileManipulator(`file${ext}`);
  if (manipulator === null) {
    throw new Error(`No manipulator registered for ${ext}`);
  }
  return manipulator;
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

test('rtrimLines matches trimming each LF-delimited line independently', () => {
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
  fc.assert(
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
    const manipulator = manipulatorFor(ext);

    test('never throws and preserves the newline count', () => {
      fc.assert(
        fc.property(fc.oneof(contentArb, fc.string({ unit: 'binary', maxLength: 40 })), (content) => {
          expect(countLf(manipulator.removeComments(content))).toBe(countLf(content));
        }),
      );
    });

    // The php strip-comments profile does not end a `//` comment at a CRLF line break, so
    // `//\r\n` keeps the comment. That is in @repomix/strip-comments, not in repomix.
    test.skipIf(ext === '.php')('gives the same result for CRLF input as for LF input', () => {
      fc.assert(
        fc.property(contentArb, (content) => {
          // Lone CRs are dropped so the LF and CRLF variants differ only in line breaks.
          const lf = toLf(content).replace(/\r/g, '');
          const crlf = lf.replace(/\n/g, '\r\n');
          expect(toLf(manipulator.removeComments(crlf))).toBe(toLf(manipulator.removeComments(lf)));
        }),
      );
    });
  });
});
