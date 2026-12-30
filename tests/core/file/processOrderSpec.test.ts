import { describe, expect, it, vi } from 'vitest';
import { processFiles } from '../../../src/core/file/fileProcess.js';
import type { RawFile } from '../../../src/core/file/fileTypes.js';
import fileProcessWorker from '../../../src/core/file/workers/fileProcessWorker.js';
import { inlineInitTaskRunner } from '../../testing/taskRunnerDoubles.js';
import { createMockConfig } from '../../testing/testUtils.js';

const deps = { initTaskRunner: inlineInitTaskRunner(fileProcessWorker) };

// Use comment-free inputs so the main thread and worker must produce the same text.
describe.each([false, true])('file process transform order with removeComments=%s', (removeComments) => {
  it('numbers lines AFTER removing empty lines, not before', async () => {
    // 5 logical lines on disk; 3 of them are blank. removeEmptyLines should
    // collapse to 2, and showLineNumbers should then emit `1:` and `2:`.
    // If the order were inverted, the visible numbers would be 1 and 5 (or
    // there would be numbered empty rows in the output).
    const rawFiles: RawFile[] = [
      {
        path: 'sample.ts',
        content: 'first\n\n\n\nsecond\n',
      },
    ];

    const config = createMockConfig({
      output: { removeComments, removeEmptyLines: true, showLineNumbers: true },
    });

    const [processed] = await processFiles(rawFiles, config, vi.fn(), deps);

    const lines = processed.content.split('\n');
    expect(lines).toEqual(['1: first', '2: second']);
  });

  it('drops surrounding blank lines but keeps source line numbers', async () => {
    // Input has 3 leading and 2 trailing blank lines around an indented line.
    // The blank lines are not numbered, and the content line keeps both its
    // indentation and its source line number (4).
    const rawFiles: RawFile[] = [
      {
        path: 'sample.ts',
        content: '\n\n\n  real content\n\n\n',
      },
    ];

    const config = createMockConfig({
      output: { removeComments, showLineNumbers: true },
    });

    const [processed] = await processFiles(rawFiles, config, vi.fn(), deps);

    expect(processed.content).toBe('4:   real content');
  });

  it('fires `truncateBase64` on a qualifying base64 run', async () => {
    // The pattern requires enough diversity (see truncateBase64.ts:
    // MIN_BASE64_LENGTH_STANDALONE=256, MIN_CHAR_DIVERSITY=10,
    // MIN_CHAR_TYPE_COUNT=3) — a monotonous 'A'.repeat() does not qualify, so
    // we synthesize a varied 512-char run.
    const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    const longBase64 = charset.repeat(Math.ceil(512 / charset.length)).slice(0, 512);
    const rawFiles: RawFile[] = [
      {
        path: 'sample.ts',
        content: `const blob = "${longBase64}";\nconst y = 1;\n`,
      },
    ];

    const config = createMockConfig({
      output: { removeComments, truncateBase64: true },
    });

    const [processed] = await processFiles(rawFiles, config, vi.fn(), deps);

    // The original 512-char run must not be present verbatim — truncateBase64
    // replaced it with a placeholder-ish form.
    expect(processed.content).not.toContain(longBase64);
    // The non-base64 surrounding content survives.
    expect(processed.content).toContain('const y = 1;');
  });

  it('numbers lines using the file final length, padding the line-number column accordingly', async () => {
    // The padding width is derived from the final line count. A reorder that
    // numbered BEFORE removeEmptyLines would compute padding off the
    // pre-cleanup length (11) instead of the post-cleanup length (2), making
    // the test below fail because of an extra leading space.
    const rawFiles: RawFile[] = [{ path: 'sample.ts', content: `first${'\n'.repeat(10)}second` }];

    const config = createMockConfig({
      output: { removeComments, removeEmptyLines: true, showLineNumbers: true },
    });

    const [processed] = await processFiles(rawFiles, config, vi.fn(), deps);

    // With 2 final lines, padding length is 1, so prefixes are `1:` / `2:`
    // (no extra leading spaces).
    expect(processed.content).toBe('1: first\n2: second');
  });
});
