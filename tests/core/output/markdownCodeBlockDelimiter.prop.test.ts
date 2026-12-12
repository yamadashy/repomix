import fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import { createRenderContext } from '../../../src/core/output/outputGenerate.js';
import { createMockConfig } from '../../testing/testUtils.js';

// Text with backtick runs of varying length mixed with ordinary characters.
const contentArb = fc
  .array(
    fc.oneof(
      { weight: 2, arbitrary: fc.integer({ min: 1, max: 12 }).map((n) => '`'.repeat(n)) },
      { weight: 3, arbitrary: fc.constantFrom('a', ' ', '\n', '~~~', 'diff', '+```', '-```') },
    ),
    { maxLength: 20 },
  )
  .map((parts) => parts.join(''));

const longestBacktickRun = (content: string | undefined): number =>
  (content?.match(/`+/g) ?? []).reduce((max, run) => Math.max(max, run.length), 0);

const config = createMockConfig({ output: { style: 'markdown' } });

describe('markdownCodeBlockDelimiter (property)', () => {
  test('is a backtick fence longer than any backtick run in the fenced contents', () => {
    fc.assert(
      fc.property(
        fc.array(contentArb, { maxLength: 5 }),
        contentArb,
        fc.option(fc.tuple(contentArb, contentArb), { nil: undefined }),
        (fileContents, treeString, diffs) => {
          const context = createRenderContext({
            generationDate: '2020-01-01T00:00:00.000Z',
            treeString,
            processedFiles: fileContents.map((content, i) => ({ path: `file${i}.md`, content })),
            config,
            instruction: '',
            gitDiffResult: diffs && { workTreeDiffContent: diffs[0], stagedDiffContent: diffs[1] },
            gitLogResult: undefined,
          });
          const delimiter = context.markdownCodeBlockDelimiter;

          expect(delimiter).toMatch(/^`{3,}$/);
          const fenced = [...fileContents, treeString, diffs?.[0], diffs?.[1]];
          const longest = Math.max(0, ...fenced.map(longestBacktickRun));
          expect(longest).toBeLessThan(delimiter.length);
          // And no longer than needed.
          expect(delimiter.length).toBe(Math.max(3, longest + 1));
        },
      ),
    );
  });
});
