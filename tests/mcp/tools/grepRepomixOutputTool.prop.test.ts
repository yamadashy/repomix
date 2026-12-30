import * as fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import { performGrepSearch } from '../../../src/mcp/tools/grepRepomixOutputTool.js';

// Lines mix literal pieces the patterns look for with '\r' (CRLF output) and non-ASCII graphemes.
const lineArb = fc
  .array(fc.oneof(fc.constantFrom('', ' ', '\r', 'foo', 'FOO', 'bar', 'é', '😀'), fc.string({ unit: 'grapheme' })), {
    maxLength: 4,
  })
  .map((parts) => parts.join('').replaceAll('\n', ''));
const linesArb = fc.array(lineArb, { minLength: 1, maxLength: 15 });

const patternArb = fc.constantFrom('foo', 'bar', 'foo|bar', '^foo', 'bar$', '^$', 'é', '😀', '\\s');
const countArb = fc.integer({ min: 0, max: 5 });

// Independent model of grep -B/-A output: every line within the context window of a match,
// ascending and once each, ':' for matched lines and '-' for context, '--' between gaps.
const expectedOutput = (lines: string[], matched: number[], before: number, after: number): string[] => {
  const shown = new Set<number>();
  for (const index of matched) {
    for (let i = Math.max(0, index - before); i <= Math.min(lines.length - 1, index + after); i++) {
      shown.add(i);
    }
  }
  const matchedSet = new Set(matched);
  const output: string[] = [];
  let previous = -1;
  for (const i of [...shown].sort((a, b) => a - b)) {
    if (output.length > 0 && i > previous + 1) {
      output.push('--');
    }
    output.push(`${i + 1}${matchedSet.has(i) ? ':' : '-'}${lines[i]}`);
    previous = i;
  }
  return output;
};

describe('grep_repomix_output search (property)', () => {
  test('matches and formatted output agree with a line-by-line grep model', async () => {
    await fc.assert(
      fc.property(
        linesArb,
        patternArb,
        fc.boolean(),
        countArb,
        countArb,
        (lines, pattern, ignoreCase, before, after) => {
          const content = lines.join('\n');
          const result = performGrepSearch(content, {
            pattern,
            contextLines: 0,
            beforeLines: before,
            afterLines: after,
            ignoreCase,
          });

          const regex = new RegExp(pattern, ignoreCase ? 'i' : '');
          const matched = lines.flatMap((line, i) => (regex.test(line) ? [i] : []));
          expect(result.matches).toEqual(
            matched.map((i) => ({
              lineNumber: i + 1,
              line: lines[i],
              matchedText: (lines[i].match(regex) as RegExpMatchArray)[0],
            })),
          );
          expect(result.formattedOutput).toEqual(expectedOutput(lines, matched, before, after));
        },
      ),
    );
  });
});
