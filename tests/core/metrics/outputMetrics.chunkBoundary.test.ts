import { beforeEach, describe, expect, it } from 'vitest';
import { calculateOutputMetrics } from '../../../src/core/metrics/calculateOutputMetrics.js';
import type { MetricsTaskRunner } from '../../../src/core/metrics/metricsWorkerRunner.js';
import { runTokenCount } from '../../../src/core/metrics/metricsWorkerRunner.js';
import { silenceLogger } from '../../testing/loggerDoubles.js';
import { createInlineMetricsTaskRunner } from '../../testing/taskRunnerDoubles.js';

// The parallel path only runs above 1MB and slices the content every 200K UTF-16 code
// units. A fixed boundary can therefore fall inside a character: a surrogate pair (emoji,
// rare CJK) or a CRLF pair. Each half is then tokenized without its counterpart, which
// costs an extra token per side.
//
// Chunking is not token-additive in general — a BPE merge may straddle any boundary, so the
// chunked total drifts from the single-pass count by about one token whatever the content
// is. These specs therefore compare the drift of two fixtures that differ only in where the
// boundary falls, instead of asserting an exact match with the whole-string count: a
// boundary that splits a pair must not drift more than one that keeps it inside a chunk.
const driftOf = async (
  content: string,
  taskRunner: MetricsTaskRunner,
): Promise<{ whole: number; chunked: number; drift: number }> => {
  const encoding = 'o200k_base';
  const whole = await runTokenCount(taskRunner, { content, encoding, path: 'whole' });
  const chunked = await calculateOutputMetrics(content, encoding, 'output.txt', { taskRunner });
  return { whole, chunked, drift: chunked - whole };
};

describe('calculateOutputMetrics chunk boundaries', () => {
  beforeEach(() => {
    silenceLogger();
  });

  it('does not pay extra tokens when a surrogate pair straddles a chunk boundary', async () => {
    const taskRunner = createInlineMetricsTaskRunner();
    // UTF-16 indices 199_999 and 200_000 hold the emoji, so the first chunk ends on its
    // high surrogate. The second fixture moves the emoji one unit left: same characters,
    // same length, but the pair sits inside a chunk.
    const straddling = `${'a'.repeat(199_999)}😀${'b'.repeat(900_000)}`;
    const inside = `${'a'.repeat(199_998)}😀a${'b'.repeat(900_000)}`;
    expect(straddling.length).toBe(inside.length);
    expect(straddling.charCodeAt(199_999)).toBeGreaterThanOrEqual(0xd800);
    expect(straddling.charCodeAt(200_000)).toBeLessThanOrEqual(0xdfff);

    const split = await driftOf(straddling, taskRunner);
    const kept = await driftOf(inside, taskRunner);

    expect(split.chunked).toBe(split.whole + kept.drift);
  }, 120_000);

  it('does not pay extra tokens when a CRLF pair straddles a chunk boundary', async () => {
    const taskRunner = createInlineMetricsTaskRunner();
    const straddling = `${'a'.repeat(199_999)}\r\n${'b'.repeat(900_000)}`;
    const inside = `${'a'.repeat(199_998)}\r\na${'b'.repeat(900_000)}`;
    expect(straddling.length).toBe(inside.length);

    const split = await driftOf(straddling, taskRunner);
    const kept = await driftOf(inside, taskRunner);

    expect(split.chunked).toBe(split.whole + kept.drift);
  }, 120_000);
});
