import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { calculateOutputMetrics } from '../../../src/core/metrics/calculateOutputMetrics.js';
import type { MetricsTaskRunner } from '../../../src/core/metrics/metricsWorkerRunner.js';
import {
  __resetTokenCountCacheForTests,
  __setTokenCountCacheEnvForTests,
} from '../../../src/core/metrics/tokenCountCache.js';
import type { MetricsWorkerTask, TokenCountTask } from '../../../src/core/metrics/workers/calculateMetricsWorker.js';
import { logger } from '../../../src/shared/logger.js';
import type { WorkerOptions } from '../../../src/shared/processConcurrency.js';
import { silenceLogger } from '../../testing/loggerDoubles.js';
import { createInlineMetricsTaskRunner } from '../../testing/taskRunnerDoubles.js';

describe('calculateOutputMetrics', () => {
  beforeEach(() => {
    silenceLogger();
    // Keep these tests independent of REPOMIX_TOKEN_CACHE in the environment and of each other
    __setTokenCountCacheEnvForTests({ REPOMIX_TOKEN_CACHE: '0' });
    __resetTokenCountCacheForTests();
  });

  afterEach(() => {
    __setTokenCountCacheEnvForTests();
    __resetTokenCountCacheForTests();
  });

  it('should calculate metrics for output content', async () => {
    const content = 'test content';
    const encoding = 'o200k_base';
    const path = 'test.txt';

    const result = await calculateOutputMetrics(content, encoding, path, {
      taskRunner: createInlineMetricsTaskRunner(),
    });

    expect(result).toBe(2); // 'test content' should be counted as 2 tokens
  });

  it('should work without a specified path', async () => {
    const content = 'test content';
    const encoding = 'o200k_base';

    const result = await calculateOutputMetrics(content, encoding, undefined, {
      taskRunner: createInlineMetricsTaskRunner(),
    });

    expect(result).toBe(2);
  });

  it('should handle errors from worker', async () => {
    const content = 'test content';
    const encoding = 'o200k_base';
    const mockError = new Error('Worker error');

    const mockErrorTaskRunner = (_options: WorkerOptions): MetricsTaskRunner => {
      return {
        run: async () => {
          throw mockError;
        },
        cleanup: async () => {
          // Mock cleanup - no-op for tests
        },
      };
    };

    await expect(
      calculateOutputMetrics(content, encoding, undefined, {
        taskRunner: mockErrorTaskRunner({ numOfTasks: 1, workerType: 'calculateMetrics', runtime: 'worker_threads' }),
      }),
    ).rejects.toThrow('Worker error');

    expect(logger.error).toHaveBeenCalledWith('Error during token count:', mockError);
  });

  it('should handle empty content', async () => {
    const content = '';
    const encoding = 'o200k_base';

    const result = await calculateOutputMetrics(content, encoding, undefined, {
      taskRunner: createInlineMetricsTaskRunner(),
    });

    expect(result).toBe(0);
  });

  it('should work with longer complex content', async () => {
    const content = 'This is a longer test content with multiple sentences. It should work correctly.';
    const encoding = 'o200k_base';

    const result = await calculateOutputMetrics(content, encoding, undefined, {
      taskRunner: createInlineMetricsTaskRunner(),
    });

    expect(result).toBe(15);
  });

  it('should process large content in parallel', async () => {
    // Generate a large content that exceeds MIN_CONTENT_LENGTH_FOR_PARALLEL
    const content = 'a'.repeat(1_100_000); // 1.1MB of content
    const encoding = 'o200k_base';
    const path = 'large-file.txt';

    let chunksProcessed = 0;
    const mockParallelTaskRunner = (_options: WorkerOptions): MetricsTaskRunner => {
      return {
        run: async () => {
          chunksProcessed++;
          // Return a fixed token count for each chunk
          return 100;
        },
        cleanup: async () => {
          // Mock cleanup - no-op for tests
        },
      };
    };

    const result = await calculateOutputMetrics(content, encoding, path, {
      taskRunner: mockParallelTaskRunner({ numOfTasks: 1, workerType: 'calculateMetrics', runtime: 'worker_threads' }),
    });

    expect(chunksProcessed).toBeGreaterThan(1); // Should have processed multiple chunks
    expect(result).toBe(chunksProcessed * 100); // chunks * 100 tokens per chunk
  });

  it('should handle errors in parallel processing', async () => {
    const content = 'a'.repeat(1_100_000); // 1.1MB of content
    const encoding = 'o200k_base';
    const mockError = new Error('Parallel processing error');

    const mockErrorTaskRunner = (_options: WorkerOptions): MetricsTaskRunner => {
      return {
        run: async () => {
          throw mockError;
        },
        cleanup: async () => {
          // Mock cleanup - no-op for tests
        },
      };
    };

    await expect(
      calculateOutputMetrics(content, encoding, undefined, {
        taskRunner: mockErrorTaskRunner({ numOfTasks: 1, workerType: 'calculateMetrics', runtime: 'worker_threads' }),
      }),
    ).rejects.toThrow('Parallel processing error');

    expect(logger.error).toHaveBeenCalledWith('Error during token count:', mockError);
  });

  it('should correctly split content into chunks for parallel processing', async () => {
    const content = 'a'.repeat(1_100_000); // 1.1MB of content
    const encoding = 'o200k_base';
    const processedChunks: string[] = [];

    const mockChunkTrackingTaskRunner = (_options: WorkerOptions): MetricsTaskRunner => {
      return {
        run: async (task: MetricsWorkerTask) => {
          const outputTask = task as TokenCountTask;
          processedChunks.push(outputTask.content);
          return outputTask.content.length;
        },
        cleanup: async () => {
          // Mock cleanup - no-op for tests
        },
      };
    };

    await calculateOutputMetrics(content, encoding, undefined, {
      taskRunner: mockChunkTrackingTaskRunner({
        numOfTasks: 1,
        workerType: 'calculateMetrics',
        runtime: 'worker_threads',
      }),
    });

    // With TARGET_CHARS_PER_CHUNK=200_000, 1.1M character content should produce 6 chunks
    const chunkSizes = processedChunks.map((chunk) => chunk.length);

    expect(processedChunks.length).toBe(6);
    // All chunks except the last should be exactly TARGET_CHARS_PER_CHUNK
    for (let i = 0; i < chunkSizes.length - 1; i++) {
      expect(chunkSizes[i]).toBe(200_000);
    }
    expect(processedChunks.join('')).toBe(content); // All content should be processed
  });

  it('should not split a surrogate pair across chunks', async () => {
    // The emoji's high surrogate is the last code unit of the first 200_000-unit window
    const content = `${'a'.repeat(199_999)}😀${'a'.repeat(1_000_000)}`;
    const processedChunks: string[] = [];
    const taskRunner: MetricsTaskRunner = {
      run: async (task: MetricsWorkerTask) => {
        processedChunks.push((task as TokenCountTask).content);
        return 1;
      },
      cleanup: async () => {},
    };

    await calculateOutputMetrics(content, 'o200k_base', undefined, { taskRunner });

    expect(processedChunks[0].endsWith('😀')).toBe(true);
    expect(processedChunks[1].startsWith('a')).toBe(true);
    expect(processedChunks.join('')).toBe(content);
  });

  describe('with the token-count cache enabled', () => {
    beforeEach(() => {
      __setTokenCountCacheEnvForTests({});
      __resetTokenCountCacheForTests();
    });

    afterEach(() => {
      __setTokenCountCacheEnvForTests();
      __resetTokenCountCacheForTests();
    });

    const createCountingTaskRunner = () => {
      const counted: string[] = [];
      const taskRunner: MetricsTaskRunner = {
        run: async (task: MetricsWorkerTask) => {
          const { content } = task as TokenCountTask;
          counted.push(content);
          // Distinct per-chunk counts so a wrong cache hit would change the total
          return content.length + content.charCodeAt(0);
        },
        cleanup: async () => {},
      };
      return { counted, taskRunner };
    };

    it('serves unchanged chunks from the cache with the same total', async () => {
      const content = Array.from({ length: 11 }, (_, i) => String.fromCharCode(97 + i).repeat(100_000)).join('');
      const first = createCountingTaskRunner();
      const firstTotal = await calculateOutputMetrics(content, 'o200k_base', undefined, first);
      expect(first.counted).toHaveLength(6);

      const second = createCountingTaskRunner();
      const secondTotal = await calculateOutputMetrics(content, 'o200k_base', undefined, second);
      expect(second.counted).toHaveLength(0);
      expect(secondTotal).toBe(firstTotal);

      // Changing the last chunk only re-counts that chunk
      const edited = `${content.slice(0, -1)}Z`;
      const third = createCountingTaskRunner();
      const thirdTotal = await calculateOutputMetrics(edited, 'o200k_base', undefined, third);
      expect(third.counted).toEqual([edited.slice(1_000_000)]);
      // The mock count depends on length and first character, both unchanged here
      expect(thirdTotal).toBe(firstTotal);
    });

    it('propagates a chunk failure that settles while chunks are still being hashed', async () => {
      // 10 chunks, so the loop yields after the 8th while the first chunk has already failed
      const content = 'a'.repeat(2_000_000);
      let calls = 0;
      const taskRunner: MetricsTaskRunner = {
        run: async () => {
          if (calls++ === 0) {
            throw new Error('boom');
          }
          return 1;
        },
        cleanup: async () => {},
      };

      await expect(calculateOutputMetrics(content, 'o200k_base', undefined, { taskRunner })).rejects.toThrow('boom');
    });

    it('serves small output from the cache', async () => {
      const first = createCountingTaskRunner();
      const firstTotal = await calculateOutputMetrics('small output', 'o200k_base', undefined, first);
      const second = createCountingTaskRunner();
      const secondTotal = await calculateOutputMetrics('small output', 'o200k_base', undefined, second);
      expect(first.counted).toHaveLength(1);
      expect(second.counted).toHaveLength(0);
      expect(secondTotal).toBe(firstTotal);
    });
  });
});
