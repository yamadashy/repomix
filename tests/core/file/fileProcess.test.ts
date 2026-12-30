import os from 'node:os';
import pc from 'picocolors';
import { describe, expect, it, vi } from 'vitest';
import {
  getFileProcessMaxWorkerThreads,
  getFileProcessWorkerThreadFloor,
  processFiles,
} from '../../../src/core/file/fileProcess.js';
import type { RawFile } from '../../../src/core/file/fileTypes.js';
import fileProcessWorker, { type FileProcessTask } from '../../../src/core/file/workers/fileProcessWorker.js';
import { getWorkerThreadCount, type WorkerOptions } from '../../../src/shared/processConcurrency.js';
import { silenceLogger } from '../../testing/loggerDoubles.js';
import { inlineInitTaskRunner } from '../../testing/taskRunnerDoubles.js';
import { createMockConfig } from '../../testing/testUtils.js';

const mockInitTaskRunner = inlineInitTaskRunner(fileProcessWorker);

const createRecordingTaskRunner = () => {
  const seenOptions: WorkerOptions[] = [];
  const recordingInitTaskRunner = <T, R>(options: WorkerOptions) => {
    seenOptions.push(options);
    return mockInitTaskRunner<T, R>(options);
  };
  return { seenOptions, recordingInitTaskRunner };
};

describe('fileProcess', () => {
  describe('getFileProcessMaxWorkerThreads', () => {
    it('scales the cap with the square root of the task count when compressing on Bun', () => {
      expect(getFileProcessMaxWorkerThreads(true, 1, true, 18)).toBe(1);
      expect(getFileProcessMaxWorkerThreads(true, 75, true, 18)).toBe(1);
      expect(getFileProcessMaxWorkerThreads(true, 400, true, 18)).toBe(3);
      expect(getFileProcessMaxWorkerThreads(true, 1300, true, 18)).toBe(5);
    });

    it('never uses more than half the cores', () => {
      expect(getFileProcessMaxWorkerThreads(true, 8200, true, 18)).toBe(9);
      expect(getFileProcessMaxWorkerThreads(true, 8200, true, 8)).toBe(4);
      expect(getFileProcessMaxWorkerThreads(true, 8200, true, 4)).toBe(2);
    });

    it('rounds half the cores up on odd core counts', () => {
      expect(getFileProcessMaxWorkerThreads(true, 8200, true, 3)).toBe(2);
      expect(getFileProcessMaxWorkerThreads(true, 8200, true, 5)).toBe(3);
    });

    it('uses a second thread on two cores only for large repositories', () => {
      expect(getFileProcessMaxWorkerThreads(true, 400, true, 2)).toBe(1);
      expect(getFileProcessMaxWorkerThreads(true, 1300, true, 2)).toBe(1);
      expect(getFileProcessMaxWorkerThreads(true, 2000, true, 2)).toBe(2);
      expect(getFileProcessMaxWorkerThreads(true, 8200, true, 2)).toBe(2);
    });

    it('uses a single thread on a single core', () => {
      expect(getFileProcessMaxWorkerThreads(true, 8200, true, 1)).toBe(1);
    });

    it('never returns less than one thread', () => {
      expect(getFileProcessMaxWorkerThreads(true, 0, true, 18)).toBe(1);
    });

    it('keeps the default sizing on Node.js', () => {
      expect(getFileProcessMaxWorkerThreads(true, 1300, false, 18)).toBeUndefined();
    });

    it.each([
      [1, 1],
      [2, 1],
      [3, 1],
      [4, 2],
      [8, 4],
      [18, 4],
    ])('caps comment removal on %i cores at %i workers', (cores, expected) => {
      expect(getFileProcessMaxWorkerThreads(false, 1300, false, cores)).toBe(expected);
      expect(getFileProcessMaxWorkerThreads(false, 1300, true, cores)).toBe(expected);
    });
  });

  describe('getFileProcessWorkerThreadFloor', () => {
    it.each([
      [1, 1],
      [25, 1],
      [26, 2],
      [100, 4],
      [125, 5],
      [126, 6],
      [10_000, 6],
    ])('asks for one worker per 25 compressed files, up to 6 (%i files)', (files, expected) => {
      expect(getFileProcessWorkerThreadFloor(files, false, 18)).toBe(expected);
    });

    it('is off without compression and on Bun', () => {
      expect(getFileProcessWorkerThreadFloor(0, false, 18)).toBeUndefined();
      expect(getFileProcessWorkerThreadFloor(200, true, 18)).toBeUndefined();
    });
  });

  describe('compress worker count on Node.js', () => {
    it.each([
      // cores, files, workers before the floor was added, workers now
      [1, 90, 1, 1],
      [2, 90, 1, 1],
      [2, 270, 2, 2],
      [4, 45, 1, 2],
      [4, 90, 1, 3],
      [4, 270, 3, 3],
      [4, 1000, 4, 4],
      [18, 20, 1, 1],
      [18, 148, 2, 6],
      [18, 600, 6, 6],
      [18, 601, 7, 7],
      [18, 5000, 18, 18],
    ])('on %i cores with %i files goes from %i to %i', (cores, files, before, now) => {
      vi.spyOn(os, 'availableParallelism').mockReturnValue(cores);

      const max = getFileProcessMaxWorkerThreads(true, files, false, cores);
      const floor = getFileProcessWorkerThreadFloor(files, false, cores);
      expect(getWorkerThreadCount(files, max).maxThreads).toBe(before);
      expect(getWorkerThreadCount(files, max, floor).maxThreads).toBe(now);
    });
  });

  describe('processFiles', () => {
    it.each([false, true])('sizes the pool by file count with needsCompression=%s', async (needsCompression) => {
      const config = createMockConfig({ output: { removeComments: true } });
      const files: RawFile[] = Array.from({ length: 101 }, (_, i) => ({ path: `${i}.txt`, content: 'abc' }));
      if (needsCompression) files[0].level = 'compress';
      const { seenOptions, recordingInitTaskRunner } = createRecordingTaskRunner();

      await processFiles(files, config, () => {}, {
        initTaskRunner: recordingInitTaskRunner,
      });

      expect(seenOptions).toHaveLength(1);
      expect(seenOptions[0].numOfTasks).toBe(files.length);
      expect(seenOptions[0].maxWorkerThreads).toBe(getFileProcessMaxWorkerThreads(needsCompression, files.length));
    });

    it.each([
      ['no file', 0],
      ['some files', 30],
      ['every file', 101],
    ])('bases the worker floor on the compressed files only (%s)', async (_, compressed) => {
      vi.spyOn(os, 'availableParallelism').mockReturnValue(8);
      const config = createMockConfig({ output: { removeComments: true } });
      const files: RawFile[] = Array.from({ length: 101 }, (_, i) => ({
        path: `${i}.txt`,
        content: 'abc',
        level: i < compressed ? 'compress' : 'full',
      }));
      const { seenOptions, recordingInitTaskRunner } = createRecordingTaskRunner();

      await processFiles(files, config, () => {}, {
        initTaskRunner: recordingInitTaskRunner,
      });

      expect(seenOptions[0].workerThreadFloor).toBe(getFileProcessWorkerThreadFloor(compressed));
    });

    it.each([
      ['compress', ['avoidWasmWrapperCrash', 'initTaskRunner']],
      ['full', ['initTaskRunner']],
    ] as const)(
      'avoids the WASM wrapper crash before starting workers only when compressing (%s)',
      async (level, expected) => {
        const config = createMockConfig({ output: { removeComments: true } });
        const calls: string[] = [];

        await processFiles([{ path: 'a.txt', content: 'abc', level }], config, () => {}, {
          avoidWasmWrapperCrash: async () => {
            await new Promise((resolve) => setImmediate(resolve)); // the caller has to wait for the flag
            calls.push('avoidWasmWrapperCrash');
          },
          initTaskRunner: (options) => {
            calls.push('initTaskRunner');
            return mockInitTaskRunner(options);
          },
        });

        expect(calls).toEqual(expected);
      },
    );

    it('sets the worker floor for compress without removeComments', async () => {
      vi.spyOn(os, 'availableParallelism').mockReturnValue(8);
      const config = createMockConfig({ output: { compress: true, removeComments: false } });
      const files: RawFile[] = Array.from({ length: 101 }, (_, i) => ({ path: `${i}.txt`, content: 'abc' }));
      const { seenOptions, recordingInitTaskRunner } = createRecordingTaskRunner();

      await processFiles(files, config, () => {}, {
        initTaskRunner: recordingInitTaskRunner,
      });

      expect(seenOptions[0].workerThreadFloor).toBe(getFileProcessWorkerThreadFloor(files.length));
    });

    it('groups up to a million characters in order and sends oversized files alone', async () => {
      const config = createMockConfig({ output: { removeComments: true } });
      const files = [600_000, 400_000, 1, 2, 1_000_001, 3, 4].map((length, i) => ({
        path: `${i}.txt`,
        content: 'x'.repeat(length),
      }));
      const worker = vi.fn(fileProcessWorker);
      const result = await processFiles(files, config, () => {}, {
        initTaskRunner: inlineInitTaskRunner(worker),
      });

      expect(worker.mock.calls.map(([task]) => task.files.map(({ rawFile }) => rawFile.path))).toEqual([
        ['0.txt', '1.txt'],
        ['2.txt', '3.txt'],
        ['4.txt'],
        ['5.txt', '6.txt'],
      ]);
      expect(result).toEqual(files);
    });

    it('reports the count and last path every 50 files and at completion without workers', async () => {
      const files = Array.from({ length: 53 }, (_, i) => ({ path: `${i}.txt`, content: 'text' }));
      const progress: string[] = [];
      await processFiles(files, createMockConfig(), (message) => {
        progress.push(message);
      });
      expect(progress).toEqual([
        `Processing file... (50/53) ${pc.dim('49.txt')}`,
        `Processing file... (53/53) ${pc.dim('52.txt')}`,
      ]);
    });

    it('reports completed files and preserves input order when the last batch finishes first', async () => {
      const config = createMockConfig({ output: { removeComments: true } });
      const files = Array.from({ length: 53 }, (_, i) => ({ path: `${i}.js`, content: `const n = ${i}; // note` }));
      const sizes: number[] = [];
      const progress: string[] = [];
      const initTaskRunner = inlineInitTaskRunner(async (task: FileProcessTask) => {
        sizes.push(task.files.length);
        if (sizes.length === 1) await new Promise<void>((resolve) => setImmediate(resolve));
        return fileProcessWorker(task);
      });
      const result = await processFiles(
        files,
        config,
        (message) => {
          progress.push(message);
        },
        { initTaskRunner },
      );

      expect(sizes).toEqual([50, 3]);
      expect(progress).toEqual([
        `Processing file... (3/53) ${pc.dim('52.js')}`,
        `Processing file... (53/53) ${pc.dim('49.js')}`,
      ]);
      expect(result).toEqual(files.map(({ path }, i) => ({ path, content: `const n = ${i};` })));
    });

    it('sends one file per task when even one file needs compression', async () => {
      const config = createMockConfig({ output: { removeComments: true } });
      const files: RawFile[] = [
        { path: 'a.js', content: 'a' },
        { path: 'b.txt', content: 'b', level: 'compress' },
      ];
      const worker = vi.fn(fileProcessWorker);
      await processFiles(files, config, () => {}, {
        initTaskRunner: inlineInitTaskRunner(worker),
      });
      expect(worker.mock.calls.map(([task]) => task.files.map(({ rawFile }) => rawFile.path))).toEqual([
        ['a.js'],
        ['b.txt'],
      ]);
    });

    it('logs and rethrows a rejected batch and cleans up the pool', async () => {
      const logger = silenceLogger();
      const error = new Error('batch failed');
      const cleanup = vi.fn(async () => {});
      const config = createMockConfig({ output: { removeComments: true } });
      await expect(
        processFiles([{ path: 'a.js', content: 'a' }], config, () => {}, {
          initTaskRunner: () => ({
            run: async () => {
              throw error;
            },
            cleanup,
          }),
        }),
      ).rejects.toBe(error);
      expect(logger.error).toHaveBeenCalledWith('Error during file processing:', error);
      expect(cleanup).toHaveBeenCalledOnce();
    });

    it('should process multiple files with worker path', async () => {
      const mockRawFiles: RawFile[] = [
        { path: 'file1.js', content: '// comment\nconst a = 1;' },
        { path: 'file2.js', content: '/* comment */\nconst b = 2;' },
      ];
      const config = createMockConfig({
        output: {
          removeComments: true,
          removeEmptyLines: true,
        },
      });

      const result = await processFiles(mockRawFiles, config, () => {}, {
        initTaskRunner: mockInitTaskRunner,
      });

      expect(result).toEqual([
        { path: 'file1.js', content: 'const a = 1;' },
        { path: 'file2.js', content: 'const b = 2;' },
      ]);
    });

    it('returns the worker output without removing blank lines or numbering a second time', async () => {
      const config = createMockConfig({
        output: { removeComments: true, removeEmptyLines: true, showLineNumbers: true },
      });
      const files = [{ path: 'a.ts', content: '  first  // note\n\n// comment\nsecond\n' }];
      const initTaskRunner = inlineInitTaskRunner(async (task: FileProcessTask) => {
        const [file] = await fileProcessWorker(task);
        expect(file.content).toBe('1:   first\n2: second');
        // A second pass would silently remove this extra blank line.
        return [{ ...file, content: '1:   first\n\n2: second' }];
      });

      const [result] = await processFiles(files, config, () => {}, { initTaskRunner });
      expect(result.content).toBe('1:   first\n\n2: second');
    });

    it('trims line ends only when the selected comment remover would trim them', async () => {
      const config = createMockConfig({ output: { removeComments: true, removeEmptyLines: true } });
      const files = [
        { path: 'a.md', content: 'title  \n\nbody' },
        { path: 'map.mm', content: '<map>  \n\n</map>' },
        { path: 'a.php', content: '<html>  \n\n</html>' },
        { path: 'a.rb', content: 'first  # note\n\nsecond' },
      ];

      const result = await processFiles(files, config, () => {}, { initTaskRunner: mockInitTaskRunner });
      expect(result.map((file) => file.content)).toEqual([
        'title  \nbody',
        '<map>  \n</map>',
        '<html>\n</html>',
        'first\nsecond',
      ]);
    });

    it('truncates base64 and removes blank lines before leaving the worker', async () => {
      const config = createMockConfig({
        output: { removeComments: true, removeEmptyLines: true, truncateBase64: true },
      });
      const data = 'data:image/png;base64,';
      const rawFile = { path: 'a.ts', content: `first  // note\n\nsecond = "${data}${'a'.repeat(40)}"` };
      const [result] = await fileProcessWorker({ files: [{ rawFile, level: 'full' }], config });
      expect(result.content).toBe(`first\nsecond = "${data}${'a'.repeat(32)}..."`);
    });

    it('rejects with the abort reason when pool teardown rejects a running batch', async () => {
      const logger = silenceLogger();
      const controller = new AbortController();
      const reason = new Error('Cancelled');
      const config = createMockConfig({ output: { removeComments: true } });
      const cleanup = vi.fn(async () => {});
      const run = async () => {
        controller.abort(reason);
        throw new Error('Terminating worker thread');
      };
      const deps = { initTaskRunner: () => ({ run, cleanup }) };

      const processing = processFiles([{ path: 'a.js', content: 'a' }], config, vi.fn(), deps, controller.signal);

      await expect(processing).rejects.toBe(reason);
      expect(logger.error).not.toHaveBeenCalled();
      expect(cleanup).toHaveBeenCalledOnce();
    });

    it('rejects if the signal is aborted during worker cleanup', async () => {
      const controller = new AbortController();
      const reason = new Error('Cancelled');
      const files = [{ path: 'a.js', content: 'a' }];
      const config = createMockConfig({ output: { removeComments: true } });
      const run = vi.fn().mockResolvedValue(files);
      const cleanup = async () => controller.abort(reason);
      const deps = { initTaskRunner: () => ({ run, cleanup }) };

      await expect(processFiles(files, config, vi.fn(), deps, controller.signal)).rejects.toBe(reason);
    });

    it.each([false, true])('rejects before reporting progress if aborted mid-task (workers=%s)', async (workers) => {
      const files = Array.from({ length: 51 }, (_, i) => ({ path: `${i}.txt`, content: 'text' }));
      const config = createMockConfig({ output: { removeComments: workers } });
      const progress = vi.fn();
      const controller = new AbortController();
      const deps = { initTaskRunner: mockInitTaskRunner };

      const processing = processFiles(files, config, progress, deps, controller.signal);
      controller.abort(new Error('Cancelled'));

      await expect(processing).rejects.toBe(controller.signal.reason);
      expect(progress).not.toHaveBeenCalled();
    });

    it('keeps deps as the fourth positional parameter and takes the abort signal after it', async () => {
      const { seenOptions, recordingInitTaskRunner } = createRecordingTaskRunner();
      const rawFiles: RawFile[] = [{ path: 'file1.js', content: '// comment\nconst a = 1;' }];
      const config = createMockConfig({ output: { removeComments: true } });
      const deps = { initTaskRunner: recordingInitTaskRunner };
      const { signal } = new AbortController();

      // Pre-cancellation library call shape: (files, config, callback, deps).
      await processFiles(rawFiles, config, () => {}, deps);
      await processFiles(rawFiles, config, () => {}, deps, signal);

      expect(seenOptions).toHaveLength(2);
      expect(seenOptions[0].signal).toBeUndefined();
      expect(seenOptions[1].signal).toBe(signal);
    });

    it('should apply all transforms in the worker', async () => {
      const base64 =
        'DTJXfKHG6xA1Wn+kye4TOF2Cp8zxFjtgharP9Bk+Y4it0vccQWaLsNX6H0RpjrPY/SJHbJG22wAlSm+Uud4DKE1yl7zhBitQdZq/5AkuU3idwucMMVZ7oMXqDzRZfqPI7RI3XIGmy/AVOl+Eqc7zGD1ih6zR9htAZYqv1PkeQ2iNstf8IUZrkLXa/yRJbpO43QInTHGWu+AFKk90mb7jCC1Sd5zB5gswVXqfxOkOM1h9osfsETZbgKXK7xQ5XoOozfIXPGGGq9D1Gj9kia7T+B1CZ4yx1vsgRWqPtNn+I0htkrfcASZLcJW63wQpTnOYveIHLFF2m8DlCi9UeZ7D6A==';
      const mockRawFiles: RawFile[] = [
        {
          path: 'file1.js',
          content: `// comment\nconst a = 1;\n\nconst img = "${base64}";`,
        },
      ];
      const config = createMockConfig({
        output: {
          removeComments: true,
          removeEmptyLines: true,
          truncateBase64: true,
          showLineNumbers: true,
        },
      });

      const result = await processFiles(mockRawFiles, config, () => {}, {
        initTaskRunner: mockInitTaskRunner,
      });

      // Comment removal and base64 truncation precede blank-line removal and numbering.
      expect(result.length).toBe(1);
      expect(result[0].content).toContain('1:');
      expect(result[0].content).toContain('2:');
      expect(result[0].content).toContain('...');
      expect(result[0].content).not.toContain('// comment');
      expect(result[0].content).not.toContain(base64);
    });

    it('should process files with lightweight-only config', async () => {
      const mockRawFiles: RawFile[] = [
        { path: 'file1.js', content: '  const a = 1;  \n\n' },
        { path: 'file2.js', content: '\nconst b = 2;\n\n' },
      ];
      const config = createMockConfig({
        output: {
          removeComments: false,
          removeEmptyLines: true,
        },
      });

      const result = await processFiles(mockRawFiles, config, () => {}, {
        initTaskRunner: mockInitTaskRunner,
      });

      expect(result).toEqual([
        { path: 'file1.js', content: 'const a = 1;' },
        { path: 'file2.js', content: 'const b = 2;' },
      ]);
    });
  });

  describe('file content transforms', () => {
    it('should truncate base64 when configured', async () => {
      const base64 =
        'DTJXfKHG6xA1Wn+kye4TOF2Cp8zxFjtgharP9Bk+Y4it0vccQWaLsNX6H0RpjrPY/SJHbJG22wAlSm+Uud4DKE1yl7zhBitQdZq/5AkuU3idwucMMVZ7oMXqDzRZfqPI7RI3XIGmy/AVOl+Eqc7zGD1ih6zR9htAZYqv1PkeQ2iNstf8IUZrkLXa/yRJbpO43QInTHGWu+AFKk90mb7jCC1Sd5zB5gswVXqfxOkOM1h9osfsETZbgKXK7xQ5XoOozfIXPGGGq9D1Gj9kia7T+B1CZ4yx1vsgRWqPtNn+I0htkrfcASZLcJW63wQpTnOYveIHLFF2m8DlCi9UeZ7D6A==';
      const files: RawFile[] = [{ path: 'test.js', content: `const img = "${base64}";` }];
      const config = createMockConfig({
        output: {
          truncateBase64: true,
        },
      });

      const result = await processFiles(files, config, vi.fn(), { initTaskRunner: mockInitTaskRunner });

      expect(result[0].content).toContain('...');
      expect(result[0].content.length).toBeLessThan(files[0].content.length);
    });

    it('should remove empty lines when configured', async () => {
      const files: RawFile[] = [{ path: 'test.js', content: 'line1\n\nline2\n\nline3' }];
      const config = createMockConfig({
        output: {
          removeEmptyLines: true,
        },
      });

      const result = await processFiles(files, config, vi.fn(), { initTaskRunner: mockInitTaskRunner });

      expect(result).toEqual([{ path: 'test.js', content: 'line1\nline2\nline3' }]);
    });

    it('should remove empty lines regardless of comment support', async () => {
      // removeEmptyLines applies to all files, not only those with a comment remover.
      const files: RawFile[] = [
        { path: 'README.md', content: '# Title\n\n  \nBody\n' },
        { path: 'Makefile', content: 'all:\n\n\techo hi' },
      ];
      const config = createMockConfig({
        output: {
          removeEmptyLines: true,
        },
      });

      const result = await processFiles(files, config, vi.fn(), { initTaskRunner: mockInitTaskRunner });

      expect(result).toEqual([
        { path: 'README.md', content: '# Title\nBody' },
        { path: 'Makefile', content: 'all:\n\techo hi' },
      ]);
    });

    it.each(['unknown.m', 'facts.pl', 'Dockerfile.py'])('still removes empty lines in %s', async (path) => {
      const files = [{ path, content: 'one\n \t\ntwo' }];
      const config = createMockConfig({ output: { removeEmptyLines: true } });

      const result = await processFiles(files, config, vi.fn(), { initTaskRunner: mockInitTaskRunner });
      expect(result[0].content).toBe('one\ntwo');
    });

    it('removes empty lines in single-file components (.vue)', async () => {
      const files = [{ path: 'test.vue', content: 'a\n\nb' }];
      const config = createMockConfig({ output: { removeEmptyLines: true } });

      const result = await processFiles(files, config, vi.fn(), { initTaskRunner: mockInitTaskRunner });
      expect(result[0].content).toBe('a\nb');
    });

    it('should trim content', async () => {
      const files: RawFile[] = [{ path: 'test.js', content: '  hello  \n' }];
      const config = createMockConfig();

      const result = await processFiles(files, config, vi.fn(), { initTaskRunner: mockInitTaskRunner });

      expect(result).toEqual([{ path: 'test.js', content: 'hello' }]);
    });

    it('should add line numbers when showLineNumbers is true', async () => {
      const files: RawFile[] = [{ path: 'test.txt', content: 'Line 1\nLine 2\nLine 3' }];
      const config = createMockConfig({
        output: {
          showLineNumbers: true,
        },
      });

      const result = await processFiles(files, config, vi.fn(), { initTaskRunner: mockInitTaskRunner });

      expect(result).toEqual([{ path: 'test.txt', content: '1: Line 1\n2: Line 2\n3: Line 3' }]);
    });

    it('should not add line numbers when showLineNumbers is false', async () => {
      const files: RawFile[] = [{ path: 'test.txt', content: 'Line 1\nLine 2\nLine 3' }];
      const config = createMockConfig({
        output: {
          showLineNumbers: false,
        },
      });

      const result = await processFiles(files, config, vi.fn(), { initTaskRunner: mockInitTaskRunner });

      expect(result).toEqual([{ path: 'test.txt', content: 'Line 1\nLine 2\nLine 3' }]);
    });

    it('should handle empty content when showLineNumbers is true', async () => {
      const files: RawFile[] = [{ path: 'empty.txt', content: '' }];
      const config = createMockConfig({
        output: {
          showLineNumbers: true,
        },
      });

      const result = await processFiles(files, config, vi.fn(), { initTaskRunner: mockInitTaskRunner });

      expect(result).toEqual([{ path: 'empty.txt', content: '1: ' }]);
    });

    it('should pad line numbers correctly for files with many lines', async () => {
      const content = Array(100).fill('Line').join('\n');
      const files: RawFile[] = [{ path: 'long.txt', content }];
      const config = createMockConfig({
        output: {
          showLineNumbers: true,
        },
      });

      const result = await processFiles(files, config, vi.fn(), { initTaskRunner: mockInitTaskRunner });

      const lines = result[0].content.split('\n');
      expect(lines[0]).toBe('  1: Line');
      expect(lines[9]).toBe(' 10: Line');
      expect(lines[99]).toBe('100: Line');
    });

    it('should not add line numbers when compress is enabled', async () => {
      const files: RawFile[] = [{ path: 'test.txt', content: 'Line 1\nLine 2' }];
      const config = createMockConfig({
        output: {
          showLineNumbers: true,
          compress: true,
        },
      });

      const result = await processFiles(files, config, vi.fn(), { initTaskRunner: mockInitTaskRunner });

      expect(result).toEqual([{ path: 'test.txt', content: 'Line 1\nLine 2' }]);
    });
  });

  describe('transform ordering invariants', () => {
    it('removeEmptyLines collapses blank lines created by removeComments', async () => {
      // @repomix/strip-comments leaves a blank line where the comment was.
      // removeEmptyLines must run after it to clean up that line.
      const rawFiles: RawFile[] = [
        {
          path: 'file1.js',
          content: 'const a = 1;\n// comment that becomes blank\nconst b = 2;',
        },
      ];
      const config = createMockConfig({
        output: { removeComments: true, removeEmptyLines: true },
      });

      const result = await processFiles(rawFiles, config, () => {}, {
        initTaskRunner: mockInitTaskRunner,
      });

      // The blank line left by comment removal must be gone.
      expect(result[0].content).toBe('const a = 1;\nconst b = 2;');
      expect(result[0].content).not.toMatch(/\n\n/);
    });

    it('preserves blank lines when removeEmptyLines is disabled (no implicit cleanup)', async () => {
      const rawFiles: RawFile[] = [
        {
          path: 'file1.js',
          content: 'const a = 1;\n// comment\nconst b = 2;',
        },
      ];
      const config = createMockConfig({
        output: { removeComments: true, removeEmptyLines: false },
      });

      const result = await processFiles(rawFiles, config, () => {}, {
        initTaskRunner: mockInitTaskRunner,
      });

      // Comment is stripped but the blank line it left behind must remain.
      expect(result[0].content).toContain('\n\n');
      expect(result[0].content).not.toContain('// comment');
    });

    it('produces identical output with and without workers for comment-free input', async () => {
      const files = [{ path: 'plain.js', content: 'line1\n\nline2\nline3\n' }];
      const run = (removeComments: boolean) =>
        processFiles(files, createMockConfig({ output: { removeComments, removeEmptyLines: true } }), vi.fn(), {
          initTaskRunner: mockInitTaskRunner,
        });
      expect(await run(true)).toEqual(await run(false));
    });
  });

  describe.each([false, true])('transform order with removeComments=%s', (removeComments) => {
    it('applies truncateBase64 and removeEmptyLines together (base64 replaced and surrounding blanks cleaned up)', async () => {
      // truncateBase64Content matches a single contiguous run of base64 chars (its regex does
      // not span newlines), so this asserts combined behavior — base64 collapsed to a placeholder
      // and the blank lines around it tidied — rather than a strict ordering invariant.
      const longBase64 =
        'DTJXfKHG6xA1Wn+kye4TOF2Cp8zxFjtgharP9Bk+Y4it0vccQWaLsNX6H0RpjrPY/SJHbJG22wAlSm+Uud4DKE1yl7zhBitQdZq/5AkuU3idwucMMVZ7oMXqDzRZfqPI7RI3XIGmy/AVOl+Eqc7zGD1ih6zR9htAZYqv1PkeQ2iNstf8IUZrkLXa/yRJbpO43QInTHGWu+AFKk90mb7jCC1Sd5zB5gswVXqfxOkOM1h9osfsETZbgKXK7xQ5XoOozfIXPGGGq9D1Gj9kia7T+B1CZ4yx1vsgRWqPtNn+I0htkrfcASZLcJW63wQpTnOYveIHLFF2m8DlCi9UeZ7D6A==';
      const files: RawFile[] = [
        { path: 'test.js', content: `const a = 1;\n\nconst img = "${longBase64}";\n\nconst b = 2;` },
      ];
      const config = createMockConfig({
        output: { removeComments, truncateBase64: true, removeEmptyLines: true },
      });

      const result = await processFiles(files, config, vi.fn(), { initTaskRunner: mockInitTaskRunner });

      // The base64 should be truncated AND the blank lines around it should be cleaned up.
      expect(result[0].content).toContain('...');
      expect(result[0].content).not.toContain(longBase64);
      expect(result[0].content).not.toMatch(/\n\n/);
      expect(result[0].content).toBe(`const a = 1;\nconst img = "${longBase64.slice(0, 32)}...";\nconst b = 2;`);
    });

    it('showLineNumbers drops surrounding blank lines but labels lines with their source line numbers', async () => {
      const files: RawFile[] = [{ path: 'test.txt', content: '\n\nfoo\nbar\n\n' }];
      const config = createMockConfig({
        output: { removeComments, showLineNumbers: true },
      });

      const result = await processFiles(files, config, vi.fn(), { initTaskRunner: mockInitTaskRunner });

      expect(result[0].content).toBe('3: foo\n4: bar');
    });

    it('showLineNumbers keeps the indentation of the first line', async () => {
      const files: RawFile[] = [{ path: 'test.py', content: '\n\n    def f():\n        pass\n' }];
      const config = createMockConfig({
        output: { removeComments, showLineNumbers: true },
      });

      const result = await processFiles(files, config, vi.fn(), { initTaskRunner: mockInitTaskRunner });

      expect(result[0].content).toBe('3:     def f():\n4:         pass');
    });

    it('showLineNumbers drops leading lines that trim() treats as blank', async () => {
      // Ideographic space, CRLF and form feed are whitespace to trim().
      const files: RawFile[] = [{ path: 'test.txt', content: '\u3000\r\n\f\nfoo' }];
      const config = createMockConfig({
        output: { removeComments, showLineNumbers: true },
      });

      const result = await processFiles(files, config, vi.fn(), { initTaskRunner: mockInitTaskRunner });

      expect(result[0].content).toBe('3: foo');
    });

    it('showLineNumbers pads to the width of the last source line number', async () => {
      const files: RawFile[] = [{ path: 'test.txt', content: `${'\n'.repeat(8)}a\nb` }];
      const config = createMockConfig({
        output: { removeComments, showLineNumbers: true },
      });

      const result = await processFiles(files, config, vi.fn(), { initTaskRunner: mockInitTaskRunner });

      expect(result[0].content).toBe(' 9: a\n10: b');
    });

    it('showLineNumbers labels whitespace-only content as line 1', async () => {
      const files: RawFile[] = [{ path: 'test.txt', content: '\n  \n' }];
      const config = createMockConfig({
        output: { removeComments, showLineNumbers: true },
      });

      const result = await processFiles(files, config, vi.fn(), { initTaskRunner: mockInitTaskRunner });

      expect(result[0].content).toBe('1: ');
    });
  });
});
