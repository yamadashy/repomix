import * as fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import {
  removeEmptyLines,
  rtrimLines,
  supportedCommentExtensions,
  supportedCommentFileNames,
} from '../../../src/core/file/fileManipulate.js';
import { processContent } from '../../../src/core/file/fileProcessContent.js';
import { getFixtureRemover } from '../../testing/commentRemoval.js';
import { createMockConfig } from '../../testing/testUtils.js';

const removerFor = (filePath: string) => {
  const removeComments = getFixtureRemover(filePath);
  if (removeComments === null) {
    throw new Error(`No comment remover registered for ${filePath}`);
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

describe('line transforms', () => {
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
  const lines = fc.array(part).map((parts) => parts.join(''));
  const trimLineEnds = (content: string) =>
    content
      .split('\n')
      .map((line) => line.trimEnd())
      .join('\n');

  test('rtrimLines matches trimming each LF-delimited line independently', async () => {
    await fc.assert(
      fc.property(lines, (content) => {
        expect(rtrimLines(content)).toBe(trimLineEnds(content));
      }),
    );
  });

  test.each([true, false])(
    'removeEmptyLines matches filtering LF-delimited lines with trimEnds=%s',
    async (trimEnds) => {
      await fc.assert(
        fc.property(lines, (content) => {
          const expected = (trimEnds ? trimLineEnds(content) : content)
            .split('\n')
            .filter((line) => line.trim() !== '')
            .join('\n');
          expect(removeEmptyLines(trimEnds ? rtrimLines(content) : content)).toBe(expected);
        }),
      );
    },
  );
});

describe('removeComments (property)', () => {
  const paths = [
    ...supportedCommentExtensions.map((ext) => `file${ext}`),
    ...supportedCommentFileNames,
    'Dockerfile.dev',
    'Dockerfile.js',
  ];

  const config = createMockConfig({ output: { removeComments: true, removeEmptyLines: true } });
  test.each(paths)('%s matches separate comment and blank-line removal', async (filePath) => {
    const remove = removerFor(filePath);
    await fc.assert(
      fc.property(contentArb, async (content) => {
        const actual = await processContent({ path: filePath, content }, config);
        expect(actual).toBe(removeEmptyLines(remove(content)).trim());
      }),
      { examples: [['a  \n\nb'], ['FROM scratch\n\n# note']] },
    );
  });

  describe.each(supportedCommentExtensions)('%s', (ext) => {
    const removeComments = removerFor(`file${ext}`);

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
