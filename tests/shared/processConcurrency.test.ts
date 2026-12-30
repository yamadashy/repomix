import os from 'node:os';
import type { Tinypool } from 'tinypool';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  cleanupWorkerPool,
  createWorkerPool,
  getProcessConcurrency,
  getWorkerThreadCount,
  initTaskRunner,
  type WorkerRuntime,
} from '../../src/shared/processConcurrency.js';

// Stand-in for the Tinypool class, injected through deps so no real worker is spawned.
const createMockTinypool = () =>
  vi.fn().mockImplementation(function (this: unknown) {
    (this as Record<string, unknown>).run = vi.fn();
    (this as Record<string, unknown>).destroy = vi.fn();
    return this;
  });

describe('processConcurrency', () => {
  let MockTinypool: ReturnType<typeof createMockTinypool>;
  let deps: { Tinypool: typeof Tinypool };

  beforeEach(() => {
    MockTinypool = createMockTinypool();
    deps = { Tinypool: MockTinypool as unknown as typeof Tinypool };
  });

  describe('getProcessConcurrency', () => {
    it('should use os.availableParallelism when available', () => {
      const mockAvailableParallelism = vi.fn().mockReturnValue(4);
      vi.spyOn(os, 'availableParallelism').mockImplementation(mockAvailableParallelism);

      const result = getProcessConcurrency();

      expect(result).toBe(4);
      expect(mockAvailableParallelism).toHaveBeenCalled();
    });
  });

  describe('getWorkerThreadCount', () => {
    beforeEach(() => {
      vi.spyOn(os, 'availableParallelism').mockReturnValue(8);
    });

    it('should return minimum 1 thread', () => {
      const { minThreads, maxThreads } = getWorkerThreadCount(1);

      expect(minThreads).toBe(1);
      expect(maxThreads).toBe(1);
    });

    it('should limit max threads based on number of tasks', () => {
      const { minThreads, maxThreads } = getWorkerThreadCount(1000);

      expect(minThreads).toBe(1);
      expect(maxThreads).toBe(8); // Limited by CPU count: Math.min(8, 1000/100) = 8
    });

    it('should scale max threads based on task count', () => {
      const { maxThreads: maxThreads1 } = getWorkerThreadCount(200);
      const { maxThreads: maxThreads2 } = getWorkerThreadCount(400);

      expect(maxThreads2).toBeGreaterThan(maxThreads1);
    });

    it('should handle large numbers of tasks', () => {
      const { minThreads, maxThreads } = getWorkerThreadCount(10000);

      expect(minThreads).toBe(1);
      expect(maxThreads).toBe(8); // Limited by CPU count: Math.min(8, 10000/100) = 8
    });

    it('should handle zero tasks', () => {
      const { minThreads, maxThreads } = getWorkerThreadCount(0);

      expect(minThreads).toBe(1);
      expect(maxThreads).toBe(1);
    });

    it('should cap max threads when maxWorkerThreads is provided', () => {
      // CPU has 8 cores, 1000 tasks would normally give 8 threads
      const { maxThreads } = getWorkerThreadCount(1000, 3);

      expect(maxThreads).toBe(3);
    });

    it('should raise the task-based count to workerThreadFloor, but not past the cores or the cap', () => {
      expect(getWorkerThreadCount(100, undefined, 4).maxThreads).toBe(4);
      expect(getWorkerThreadCount(600, undefined, 4).maxThreads).toBe(6);
      expect(getWorkerThreadCount(100, undefined, 12).maxThreads).toBe(8);
      expect(getWorkerThreadCount(100, 3, 4).maxThreads).toBe(3);
      expect(getWorkerThreadCount(100, undefined, 0).maxThreads).toBe(1);
    });

    it('should not exceed task-based limit even with higher maxWorkerThreads', () => {
      // 200 tasks → ceil(200/100) = 2 threads, maxWorkerThreads=6 should not increase it
      const { maxThreads } = getWorkerThreadCount(200, 6);

      expect(maxThreads).toBe(2);
    });

    it('should ignore maxWorkerThreads when undefined', () => {
      const { maxThreads } = getWorkerThreadCount(1000, undefined);

      expect(maxThreads).toBe(8);
    });
  });

  describe('initWorker', () => {
    beforeEach(() => {
      vi.spyOn(os, 'availableParallelism').mockReturnValue(4);
    });

    it('should initialize Tinypool with correct configuration', () => {
      const tinypool = createWorkerPool({ numOfTasks: 500, workerType: 'fileProcess', runtime: 'child_process' }, deps);

      expect(MockTinypool).toHaveBeenCalledWith({
        filename: expect.stringContaining('fileProcessWorker.js'),
        runtime: 'child_process',
        minThreads: 1,
        maxThreads: 4, // Math.min(4, 500/100) = 4
        idleTimeout: 5000,
        teardown: 'onWorkerTermination',
        workerData: {
          workerType: 'fileProcess',
          logLevel: 2,
        },
        env: expect.objectContaining({
          REPOMIX_LOG_LEVEL: '2',
          FORCE_COLOR: expect.any(String),
          TERM: expect.any(String),
        }),
      });
      expect(tinypool).toBe(MockTinypool.mock.instances[0]);
    });

    it.each<[WorkerRuntime, string[], string[] | undefined]>([
      [
        'worker_threads',
        ['--no-warnings', '--input-type=module', '--enable-source-maps'],
        ['--no-warnings', '--enable-source-maps'],
      ],
      [
        'worker_threads',
        ['-e', "console.log('--input-type=module')", '--input-type', 'module'],
        ['-e', "console.log('--input-type=module')"],
      ],
      [
        'worker_threads',
        ['--no-warnings', '--input_type=module', '--enable-source-maps'],
        ['--no-warnings', '--enable-source-maps'],
      ],
      [
        'worker_threads',
        ['--eval', "console.log('--input_type=module')", '--input_type', 'module'],
        ['--eval', "console.log('--input_type=module')"],
      ],
      ['worker_threads', ['-p', '--input-type=commonjs', '-e', '1'], ['-p', '-e', '1']],
      // A library caller can supply its own execArgv: an eval operand is still source, not an option.
      [
        'worker_threads',
        ['--eval', '--input-type', '--no-warnings', '--input-type=module'],
        ['--eval', '--input-type', '--no-warnings'],
      ],
      ['worker_threads', ['-e', "console.log('--input-type')", '--enable-source-maps'], undefined],
      ['child_process', ['--input-type', 'module'], undefined],
    ])('handles argument inheritance for %s with %j', async (runtime, args, expected) => {
      const original = process.execArgv;
      try {
        process.execArgv = args;
        const pool = createWorkerPool({ numOfTasks: 1, workerType: 'securityCheck', runtime }, deps);
        await cleanupWorkerPool(pool);
        const options = MockTinypool.mock.calls[0].at(0);
        if (expected) {
          expect(options).toHaveProperty('execArgv', expected);
        } else {
          expect(options).not.toHaveProperty('execArgv');
        }
      } finally {
        process.execArgv = original;
      }
    });

    it('should initialize Tinypool with worker_threads runtime when specified', () => {
      const tinypool = createWorkerPool(
        { numOfTasks: 500, workerType: 'securityCheck', runtime: 'worker_threads' },
        deps,
      );

      expect(MockTinypool).toHaveBeenCalledWith({
        filename: expect.stringContaining('securityCheckWorker.js'),
        runtime: 'worker_threads',
        minThreads: 1,
        maxThreads: 4, // Math.min(4, 500/100) = 4
        idleTimeout: 5000,
        teardown: 'onWorkerTermination',
        workerData: {
          workerType: 'securityCheck',
          logLevel: 2,
        },
      });
      expect(tinypool).toBe(MockTinypool.mock.instances[0]);
    });

    it('should pass workerThreadFloor on to the pool size', () => {
      createWorkerPool(
        { numOfTasks: 100, workerType: 'fileProcess', runtime: 'child_process', workerThreadFloor: 3 },
        deps,
      );

      expect(MockTinypool).toHaveBeenCalledWith(expect.objectContaining({ maxThreads: 3 }));
    });

    it('should limit only the young generation of the workers when asked to', async () => {
      const pool = createWorkerPool(
        { numOfTasks: 100, workerType: 'calculateMetrics', runtime: 'worker_threads', maxYoungGenerationSizeMb: 8 },
        deps,
      );

      // The pool raised the listener limits of the real stdout and stderr
      await cleanupWorkerPool(pool);

      // Any other key here would also change the old generation limit or the stack size
      expect(MockTinypool.mock.calls[0][0]?.resourceLimits).toEqual({ maxYoungGenerationSizeMb: 8 });
    });
  });

  describe('initTaskRunner', () => {
    beforeEach(() => {
      vi.spyOn(os, 'availableParallelism').mockReturnValue(4);
    });

    it('should return a TaskRunner with run and cleanup methods', () => {
      const taskRunner = initTaskRunner({ numOfTasks: 100, workerType: 'fileProcess', runtime: 'child_process' }, deps);

      expect(taskRunner).toHaveProperty('run');
      expect(taskRunner).toHaveProperty('cleanup');
      expect(typeof taskRunner.run).toBe('function');
      expect(typeof taskRunner.cleanup).toBe('function');
    });

    it('should pass runtime parameter to createWorkerPool', () => {
      const taskRunner = initTaskRunner(
        { numOfTasks: 100, workerType: 'calculateMetrics', runtime: 'worker_threads' },
        deps,
      );

      expect(MockTinypool).toHaveBeenCalledWith(
        expect.objectContaining({
          runtime: 'worker_threads',
          workerData: expect.objectContaining({
            workerType: 'calculateMetrics',
          }),
        }),
      );
      expect(taskRunner).toHaveProperty('run');
      expect(taskRunner).toHaveProperty('cleanup');
    });

    it('delegates run and cleanup to the underlying pool', async () => {
      const runMock = vi.fn().mockResolvedValue('result');
      const destroyMock = vi.fn().mockResolvedValue(undefined);
      MockTinypool.mockImplementation(function (this: unknown) {
        (this as Record<string, unknown>).run = runMock;
        (this as Record<string, unknown>).destroy = destroyMock;
        return this as Tinypool;
      });

      const taskRunner = initTaskRunner<{ payload: string }, string>(
        {
          numOfTasks: 10,
          workerType: 'fileProcess',
          runtime: 'worker_threads',
        },
        deps,
      );

      await expect(taskRunner.run({ payload: 'x' })).resolves.toBe('result');
      expect(runMock).toHaveBeenCalledWith({ payload: 'x' });

      await taskRunner.cleanup();
      expect(destroyMock).toHaveBeenCalled();
    });

    describe('with an abort signal', () => {
      const setupPool = () => {
        const runMock = vi.fn().mockResolvedValue('result');
        const destroyMock = vi.fn().mockResolvedValue(undefined);
        MockTinypool.mockImplementation(function (this: unknown) {
          (this as Record<string, unknown>).run = runMock;
          (this as Record<string, unknown>).destroy = destroyMock;
          return this as Tinypool;
        });
        return { runMock, destroyMock };
      };

      it('destroys the pool when the signal fires and refuses new tasks', async () => {
        const { runMock, destroyMock } = setupPool();
        const controller = new AbortController();
        const taskRunner = initTaskRunner<{ payload: string }, string>(
          {
            numOfTasks: 10,
            workerType: 'securityCheck',
            runtime: 'worker_threads',
            signal: controller.signal,
          },
          deps,
        );

        controller.abort();

        expect(destroyMock).toHaveBeenCalledTimes(1);
        await expect(taskRunner.run({ payload: 'x' })).rejects.toMatchObject({ name: 'AbortError' });
        expect(runMock).not.toHaveBeenCalled();
      });

      it('cleanup waits for the teardown started by the abort', async () => {
        const { destroyMock } = setupPool();
        let finishDestroy: () => void = () => {};
        destroyMock.mockReturnValue(new Promise<void>((resolve) => (finishDestroy = resolve)));
        const controller = new AbortController();
        const taskRunner = initTaskRunner(
          {
            numOfTasks: 10,
            workerType: 'securityCheck',
            runtime: 'worker_threads',
            signal: controller.signal,
          },
          deps,
        );

        controller.abort();
        let cleanedUp = false;
        const cleanupPromise = taskRunner.cleanup().then(() => {
          cleanedUp = true;
        });
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(cleanedUp).toBe(false);

        finishDestroy();
        await cleanupPromise;
        expect(cleanedUp).toBe(true);
        expect(destroyMock).toHaveBeenCalledTimes(1);
      });

      it('stops listening once cleaned up', async () => {
        const { destroyMock } = setupPool();
        const controller = new AbortController();
        const taskRunner = initTaskRunner(
          {
            numOfTasks: 10,
            workerType: 'securityCheck',
            runtime: 'worker_threads',
            signal: controller.signal,
          },
          deps,
        );

        await taskRunner.cleanup();
        controller.abort();

        expect(destroyMock).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('piped stream listener limit', () => {
    let stdoutBaseline: number;
    let stderrBaseline: number;

    beforeEach(() => {
      stdoutBaseline = process.stdout.getMaxListeners();
      stderrBaseline = process.stderr.getMaxListeners();
      vi.spyOn(os, 'availableParallelism').mockReturnValue(4);
      MockTinypool.mockImplementation(function (this: unknown) {
        (this as Record<string, unknown>).destroy = vi.fn().mockResolvedValue(undefined);
        return this as Tinypool;
      });
    });

    afterEach(() => {
      // Keep a failed assertion from leaking a raised limit into other tests.
      process.stdout.setMaxListeners(stdoutBaseline);
      process.stderr.setMaxListeners(stderrBaseline);
    });

    it('restores the limit even when destroy rejects', async () => {
      MockTinypool.mockImplementation(function (this: unknown) {
        (this as Record<string, unknown>).destroy = vi.fn().mockRejectedValue(new Error('destroy failed'));
        return this as Tinypool;
      });
      const pool = createWorkerPool({ numOfTasks: 1000, workerType: 'fileProcess', runtime: 'worker_threads' }, deps);

      await cleanupWorkerPool(pool);

      expect(process.stdout.getMaxListeners()).toBe(stdoutBaseline);
    });

    it('adds up overlapping pools and restores in any order', async () => {
      const first = createWorkerPool({ numOfTasks: 1000, workerType: 'fileProcess', runtime: 'worker_threads' }, deps);
      const second = createWorkerPool(
        { numOfTasks: 1000, workerType: 'securityCheck', runtime: 'worker_threads' },
        deps,
      );
      expect(process.stdout.getMaxListeners()).toBe(stdoutBaseline + 8);

      await cleanupWorkerPool(first);
      expect(process.stdout.getMaxListeners()).toBe(stdoutBaseline + 4);
      await cleanupWorkerPool(second);
      expect(process.stdout.getMaxListeners()).toBe(stdoutBaseline);
    });

    it('does not lower a limit it never raised', async () => {
      process.stdout.setMaxListeners(0);
      const pool = createWorkerPool({ numOfTasks: 1000, workerType: 'fileProcess', runtime: 'worker_threads' }, deps);
      // Something else sets a finite limit while the pool is alive.
      process.stdout.setMaxListeners(10);

      await cleanupWorkerPool(pool);

      expect(process.stdout.getMaxListeners()).toBe(10);
    });

    it('raises stdout/stderr max listeners by the worker count while a worker_threads pool lives', async () => {
      const stdoutBefore = process.stdout.getMaxListeners();
      const stderrBefore = process.stderr.getMaxListeners();

      const pool = createWorkerPool({ numOfTasks: 1000, workerType: 'fileProcess', runtime: 'worker_threads' }, deps);
      expect(process.stdout.getMaxListeners()).toBe(stdoutBefore + 4);
      expect(process.stderr.getMaxListeners()).toBe(stderrBefore + 4);

      await cleanupWorkerPool(pool);
      // A second cleanup must not lower the limit again.
      await cleanupWorkerPool(pool);
      expect(process.stdout.getMaxListeners()).toBe(stdoutBefore);
      expect(process.stderr.getMaxListeners()).toBe(stderrBefore);
    });

    it('leaves the limit alone for child_process pools', async () => {
      const before = process.stdout.getMaxListeners();
      const pool = createWorkerPool({ numOfTasks: 1000, workerType: 'fileProcess', runtime: 'child_process' }, deps);
      expect(process.stdout.getMaxListeners()).toBe(before);
      await cleanupWorkerPool(pool);
      expect(process.stdout.getMaxListeners()).toBe(before);
    });

    it('keeps an unlimited (0) limit unlimited', async () => {
      const before = process.stdout.getMaxListeners();
      process.stdout.setMaxListeners(0);
      try {
        const pool = createWorkerPool({ numOfTasks: 1000, workerType: 'fileProcess', runtime: 'worker_threads' }, deps);
        expect(process.stdout.getMaxListeners()).toBe(0);
        await cleanupWorkerPool(pool);
        expect(process.stdout.getMaxListeners()).toBe(0);
      } finally {
        process.stdout.setMaxListeners(before);
      }
    });
  });

  describe('cleanupWorkerPool', () => {
    it('calls destroy on standard Node runtime', async () => {
      const destroy = vi.fn().mockResolvedValue(undefined);
      const pool = { destroy } as unknown as Tinypool;

      await cleanupWorkerPool(pool);

      expect(destroy).toHaveBeenCalled();
    });

    it('skips destroy under Bun runtime', async () => {
      const destroy = vi.fn();
      const pool = { destroy } as unknown as Tinypool;
      // Bun exposes process.versions.bun. Stub it for this test.
      // Track whether the property originally existed so we can fully remove
      // it on restore — assigning back `undefined` would leave the key
      // defined-but-undefined and mutate process.versions for the rest of
      // the suite.
      const hadBun = Object.hasOwn(process.versions, 'bun');
      const original = process.versions.bun;
      Object.defineProperty(process.versions, 'bun', { value: '1.0.0', configurable: true });

      try {
        await cleanupWorkerPool(pool);
        expect(destroy).not.toHaveBeenCalled();
      } finally {
        if (hadBun) {
          Object.defineProperty(process.versions, 'bun', { value: original, configurable: true });
        } else {
          delete (process.versions as Record<string, unknown>).bun;
        }
      }
    });

    it('swallows destroy errors so shutdown never throws', async () => {
      const pool = {
        destroy: vi.fn().mockRejectedValue(new Error('teardown failed')),
      } as unknown as Tinypool;

      await expect(cleanupWorkerPool(pool)).resolves.toBeUndefined();
    });
  });
});
