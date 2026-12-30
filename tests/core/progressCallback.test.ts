import { setImmediate } from 'node:timers/promises';
import { describe, expect, test, vi } from 'vitest';
import { collectFiles } from '../../src/core/file/fileCollect.js';
import { processFiles } from '../../src/core/file/fileProcess.js';
import { pack } from '../../src/core/packager.js';
import { runSecurityCheck } from '../../src/core/security/securityCheck.js';
import type { RepomixProgressCallback } from '../../src/shared/types.js';
import { silenceLogger } from '../testing/loggerDoubles.js';
import { createInlineMetricsTaskRunner, inlineInitTaskRunner } from '../testing/taskRunnerDoubles.js';
import { createMockConfig } from '../testing/testUtils.js';

const file = { path: 'example.txt', content: 'example' };
const config = createMockConfig({
  security: { enableSecurityCheck: false },
  output: { git: { sortByChanges: false } },
});
const operations: Record<string, (callback: RepomixProgressCallback) => Promise<unknown>> = {
  pack: (callback) =>
    pack(['root'], config, callback, {
      searchFiles: async () => ({ filePaths: [file.path], emptyDirPaths: [] }),
      collectFiles: async () => ({ rawFiles: [file], skippedFiles: [] }),
      produceOutput: async () => ({ outputForMetrics: file.content }),
      createMetricsTaskRunner: () => ({
        taskRunner: createInlineMetricsTaskRunner(),
        warmupPromise: Promise.resolve(),
      }),
    }),
  collectFiles: (callback) =>
    collectFiles([file.path], 'root', config, callback, { readRawFile: async () => ({ content: file.content }) }),
  processFiles: (callback) => processFiles([file], config, callback),
  runSecurityCheck: (callback) =>
    runSecurityCheck([file], callback, undefined, undefined, {
      initTaskRunner: inlineInitTaskRunner(async () => [null]),
      getProcessConcurrency: () => 1,
    }),
};

describe.each(Object.entries(operations))('%s progress callback', (_, run) => {
  test.each(['immediately', 'after the call returns'])('ignores a promise that rejects %s', async (when) => {
    const { trace } = silenceLogger();
    const expected = await run(() => {});
    const error = new Error('progress failed');
    let rejectLater: ((reason: Error) => void) | undefined;
    let called = false;
    const result = await run(() => {
      if (called) return;
      called = true;
      if (when === 'immediately') return Promise.reject(error);
      return new Promise<void>((_, reject) => {
        rejectLater = reject;
      });
    });

    rejectLater?.(error);
    // Give Node a turn to emit unhandledRejection, which fails the Vitest run.
    await setImmediate();
    expect(trace).toHaveBeenCalledWith('progressCallback error:', error);
    expect(result).toEqual(expected);
  });

  test('propagates the original synchronous error', async () => {
    silenceLogger();
    const error = new Error('stop');
    const result = run(() => {
      throw error;
    });
    await expect(result).rejects.toBe(error);
  });

  test('returns without waiting for a pending promise', async () => {
    const callback = vi.fn(() => new Promise<void>(() => {}));
    const expected = await run(() => {});
    await expect(run(callback)).resolves.toEqual(expected);
    expect(callback).toHaveBeenCalled();
  });
});
