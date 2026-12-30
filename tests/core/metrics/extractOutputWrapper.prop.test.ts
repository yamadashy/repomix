import * as fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import { generateTreeString } from '../../../src/core/file/fileTreeGenerate.js';
import type { ProcessedFile } from '../../../src/core/file/fileTypes.js';
import { extractOutputWrapper } from '../../../src/core/metrics/calculateMetrics.js';
import { createRenderContext, trimAndTerminateOutput } from '../../../src/core/output/outputGenerate.js';
import { renderMarkdownStyle } from '../../../src/core/output/outputStyles/markdownStyle.js';
import { renderPlainStyle } from '../../../src/core/output/outputStyles/plainStyle.js';
import { renderXmlStyle } from '../../../src/core/output/outputStyles/xmlStyle.js';
import { createMockConfig } from '../../testing/testUtils.js';

// The three styles canUseFastOutputTokenPath accepts, rendered the way
// generateTemplateOutput does it: style renderer, then trimAndTerminateOutput.
const renderers = {
  xml: renderXmlStyle,
  markdown: renderMarkdownStyle,
  plain: renderPlainStyle,
} as const;
type Style = keyof typeof renderers;

// Content pieces that also occur in the wrapper (tags, fences, separators, words from the
// summary), so file contents are often found earlier in the output than where they sit.
const pieceArb = fc.constantFrom(
  '',
  'a',
  ' ',
  '\n',
  '\r\n',
  '`',
  '```',
  '<file path="a">',
  '</file>',
  '</files>',
  '================',
  'File: ',
  '# ',
  'This',
  'src',
  '\uD83D',
);

const contentArb = fc.oneof(
  fc.array(pieceArb, { maxLength: 12 }).map((pieces) => pieces.join('')),
  fc.string({ unit: 'binary', maxLength: 20 }),
);

const filesArb = fc
  .uniqueArray(fc.stringMatching(/^[a-z]{1,3}(\/[a-z]{1,3}){0,2}\.[a-z]{1,2}$/), { maxLength: 6 })
  .chain((paths) => fc.tuple(...paths.map((path) => contentArb.map((content): ProcessedFile => ({ path, content })))));

interface RenderOptions {
  style: Style;
  fileSummary: boolean;
  directoryStructure: boolean;
  headerText: string | undefined;
  instruction: string;
}

const optionsArb: fc.Arbitrary<RenderOptions> = fc.record({
  style: fc.constantFrom<Style>('xml', 'markdown', 'plain'),
  fileSummary: fc.boolean(),
  directoryStructure: fc.boolean(),
  headerText: fc.option(contentArb, { nil: undefined }),
  instruction: contentArb,
});

const render = (files: ProcessedFile[], options: RenderOptions): string => {
  const config = createMockConfig({
    output: {
      style: options.style,
      fileSummary: options.fileSummary,
      directoryStructure: options.directoryStructure,
      headerText: options.headerText,
    },
  });
  const context = createRenderContext({
    generationDate: '2020-01-01T00:00:00.000Z',
    treeString: generateTreeString(files.map((file) => file.path)),
    processedFiles: files,
    config,
    instruction: options.instruction,
    gitDiffResult: undefined,
    gitLogResult: undefined,
  });
  return trimAndTerminateOutput(renderers[options.style](context));
};

// Splits `wrapper` into segments w0..wn such that w0 + c1 + w1 + ... + cn + wn === output,
// where c1..cn are the non-empty contents in order, or returns null if it finds none.
// It takes the earliest match like extractOutputWrapper does, so today it cannot fail when
// the wrapper is non-null; it guards a future rewrite of the extraction.
const interleave = (output: string, wrapper: string, contents: string[]): string[] | null => {
  const segments: string[] = [];
  let o = 0;
  let w = 0;
  for (const content of contents) {
    let len = 0;
    while (!output.startsWith(content, o + len)) {
      if (w + len >= wrapper.length || output[o + len] !== wrapper[w + len]) return null;
      len++;
    }
    segments.push(wrapper.slice(w, w + len));
    o += len + content.length;
    w += len;
  }
  segments.push(wrapper.slice(w));
  return output.slice(o) === wrapper.slice(w) ? segments : null;
};

describe('extractOutputWrapper (property)', () => {
  // calculateMetrics passes the files in output order and uses the wrapper as
  // "output minus each file's content once": output tokens are approximated as the
  // sum of per-file tokens plus the wrapper's tokens. null means "fall back to full
  // tokenization", which must not happen for the template styles.
  test('removes each file content once from xml, markdown and plain output', async () => {
    await fc.assert(
      fc.property(filesArb, optionsArb, (files, options) => {
        const output = render(files, options);
        const wrapper = extractOutputWrapper(output, files);

        expect(wrapper).not.toBeNull();
        if (wrapper === null) return;
        const contents = files.map((file) => file.content).filter((content) => content.length > 0);
        const contentLength = contents.reduce((sum, content) => sum + content.length, 0);
        expect(wrapper.length).toBe(output.length - contentLength);

        const segments = interleave(output, wrapper, contents);
        expect(segments).not.toBeNull();
        if (segments === null) return;
        expect(segments.map((segment, i) => segment + (contents[i] ?? '')).join('')).toBe(output);
      }),
    );
  });
});
