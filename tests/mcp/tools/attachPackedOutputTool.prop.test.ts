import * as fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import type { ProcessedFile } from '../../../src/core/file/fileTypes.js';
import { createRenderContext, trimAndTerminateOutput } from '../../../src/core/output/outputGenerate.js';
import type { RenderContext } from '../../../src/core/output/outputGeneratorTypes.js';
import { renderMarkdownStyle } from '../../../src/core/output/outputStyles/markdownStyle.js';
import { renderPlainStyle } from '../../../src/core/output/outputStyles/plainStyle.js';
import { renderXmlStyle } from '../../../src/core/output/outputStyles/xmlStyle.js';
import {
  extractFileMetricsMarkdown,
  extractFileMetricsPlain,
  extractFileMetricsXml,
} from '../../../src/mcp/tools/attachPackedOutputTool.js';
import { createMockConfig } from '../../testing/testUtils.js';

// Fragments of each style's own markup (fences, separators, tags, headers) mixed with
// arbitrary text, so contents and paths often look like part of the packed output.
const markupArb = fc.constantFrom(
  '\n',
  '\r\n',
  '\r',
  ' ',
  '"',
  '>',
  '`',
  '```',
  '````',
  '='.repeat(16),
  '='.repeat(20),
  '='.repeat(64),
  'File: a',
  '## File: a',
  '<file path="a">',
  '</file>',
  '</files>',
);
const textArb = fc
  .array(fc.oneof(markupArb, fc.string({ unit: 'grapheme', maxLength: 5 })), { maxLength: 12 })
  .map((parts) => parts.join(''));

// The Markdown and plain headers end at a line break, so only XML gets paths with one.
const filesWithPaths = (pathArb: fc.Arbitrary<string>) =>
  fc.uniqueArray(fc.record({ path: pathArb, content: textArb }), {
    selector: (file) => file.path,
    maxLength: 5,
  });
const filesArb = filesWithPaths(textArb.filter((path) => path.length > 0 && !/[\r\n]/.test(path)));
const xmlFilesArb = filesWithPaths(textArb.filter((path) => path.length > 0));

const render = (renderer: (context: RenderContext) => string[], files: ProcessedFile[]): string =>
  trimAndTerminateOutput(
    renderer(
      createRenderContext({
        generationDate: '2020-01-01T00:00:00.000Z',
        treeString: 'src/\n  index.ts',
        processedFiles: files,
        config: createMockConfig(),
        instruction: '',
        gitDiffResult: undefined,
        gitLogResult: undefined,
      }),
    ),
  ).join('');

// A content ending in '\r' is indistinguishable from a CRLF line break before the
// closing markup, which the extractors accept.
const endsWithCr = (file: ProcessedFile): boolean => file.content.endsWith('\r');

describe('extractFileMetrics (property)', () => {
  test('XML: recovers every path and content length', async () => {
    await fc.assert(
      fc.property(
        // The extractor cannot tell a `">` in a path from the end of the start tag,
        // nor a line `</file>` followed by another file or closing tag from the real end.
        xmlFilesArb.filter((files) =>
          files.every(
            (file) => !file.path.includes('">') && !/\n<\/file>\s*<(?:file path="|\/)/.test(`${file.content}\n</file>`),
          ),
        ),
        (files) => {
          const { filePaths, fileCharCounts } = extractFileMetricsXml(render(renderXmlStyle, files));
          expect(filePaths).toEqual(files.map((file) => file.path));
          expect(filePaths.map((path) => fileCharCounts[path])).toEqual(files.map((file) => file.content.length));
        },
      ),
    );
  });

  test('Markdown: recovers every path and content length', async () => {
    await fc.assert(
      fc.property(
        filesArb.filter((files) => !files.some(endsWithCr)),
        (files) => {
          const { filePaths, fileCharCounts } = extractFileMetricsMarkdown(render(renderMarkdownStyle, files));
          expect(filePaths).toEqual(files.map((file) => file.path));
          expect(filePaths.map((path) => fileCharCounts[path])).toEqual(files.map((file) => file.content.length));
        },
      ),
    );
  });

  test('Plain: recovers every path and content length', async () => {
    await fc.assert(
      fc.property(
        // The extractor cannot tell a blank line followed by a file header or a section
        // heading inside a content from the real end of that file.
        filesArb.filter((files) =>
          files.every(
            (file) =>
              !endsWithCr(file) &&
              !/\r?\n\r?\n(?:={16,}\r?\nFile: |(?:\r?\n){1,4}={64}\r?\n)/.test(`${file.content}\n\n`),
          ),
        ),
        (files) => {
          const { filePaths, fileCharCounts } = extractFileMetricsPlain(render(renderPlainStyle, files));
          expect(filePaths).toEqual(files.map((file) => file.path));
          // Exact here because the files are followed by "End of Codebase" only; with
          // git or instruction sections enabled, trailing line breaks of the last file
          // can be dropped.
          expect(filePaths.map((path) => fileCharCounts[path])).toEqual(files.map((file) => file.content.length));
        },
      ),
    );
  });
});
