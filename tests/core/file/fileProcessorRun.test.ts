import * as fs from 'node:fs/promises';
import path from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  applyFileProcessors,
  logFileProcessorStatus,
  runProcessorCommand,
} from '../../../src/core/file/fileProcessorRun.js';
import type { RawFile } from '../../../src/core/file/fileTypes.js';
import { logger, repomixLogLevels } from '../../../src/shared/logger.js';
import { createTempDir } from '../../testing/tempDir.js';
import { createMockConfig } from '../../testing/testUtils.js';

describe('fileProcessorRun', () => {
  beforeEach(() => {
    vi.spyOn(logger, 'warn').mockImplementation(() => {});
    vi.spyOn(logger, 'note').mockImplementation(() => {});
    vi.spyOn(logger, 'log').mockImplementation(() => {});
    vi.spyOn(logger, 'trace').mockImplementation(() => {});
  });

  const rawFiles: RawFile[] = [
    { path: 'a.json', content: '{"a":1}' },
    { path: 'b.ts', content: 'const b = 1;' },
  ];
  const processorUrl = 'https://verify-user@example.invalid/x?token=verify-value';
  const maskedUrl = 'https://***@example.invalid/x?token=***';

  describe('applyFileProcessors gating', () => {
    it('returns files unchanged when the gate is off, even with processors configured', async () => {
      const config = createMockConfig({
        enableFileProcessors: false,
        input: { processors: [{ pattern: '**/*.json', command: 'cat {file}' }] },
      });
      const runProcessorCommandMock = vi.fn();

      const result = await applyFileProcessors(rawFiles, '/root', config, () => {}, {
        runProcessorCommand: runProcessorCommandMock,
      });

      expect(result).toBe(rawFiles);
      expect(runProcessorCommandMock).not.toHaveBeenCalled();
    });

    it('returns files unchanged when the gate key is absent (library/MCP default)', async () => {
      // createMockConfig omits enableFileProcessors entirely — the real default for
      // library pack()/runCli() callers and MCP, which never inject the gate.
      const config = createMockConfig({
        input: { processors: [{ pattern: '**/*.json', command: 'cat {file}' }] },
      });
      expect(config.enableFileProcessors).toBeUndefined();
      const runProcessorCommandMock = vi.fn();

      const result = await applyFileProcessors(rawFiles, '/root', config, () => {}, {
        runProcessorCommand: runProcessorCommandMock,
      });

      expect(result).toBe(rawFiles);
      expect(runProcessorCommandMock).not.toHaveBeenCalled();
    });

    it('returns files unchanged when enabled but no processors configured', async () => {
      const config = createMockConfig({ enableFileProcessors: true });
      const runProcessorCommandMock = vi.fn();

      const result = await applyFileProcessors(rawFiles, '/root', config, () => {}, {
        runProcessorCommand: runProcessorCommandMock,
      });

      expect(result).toBe(rawFiles);
      expect(runProcessorCommandMock).not.toHaveBeenCalled();
    });

    it('returns files unchanged when enabled but no file matches', async () => {
      const config = createMockConfig({
        enableFileProcessors: true,
        input: { processors: [{ pattern: '**/*.md', command: 'cat {file}' }] },
      });
      const runProcessorCommandMock = vi.fn();

      const result = await applyFileProcessors(rawFiles, '/root', config, () => {}, {
        runProcessorCommand: runProcessorCommandMock,
      });

      expect(result).toBe(rawFiles);
      expect(runProcessorCommandMock).not.toHaveBeenCalled();
    });
  });

  describe('applyFileProcessors transforms', () => {
    it('replaces matching file content with command stdout', async () => {
      const config = createMockConfig({
        enableFileProcessors: true,
        input: { processors: [{ pattern: '**/*.json', command: 'toon {file}' }] },
      });
      const runProcessorCommandMock = vi.fn().mockResolvedValue('a: 1');

      const result = await applyFileProcessors(rawFiles, '/root', config, () => {}, {
        runProcessorCommand: runProcessorCommandMock,
      });

      expect(result).toEqual([
        { path: 'a.json', content: 'a: 1' },
        { path: 'b.ts', content: 'const b = 1;' },
      ]);
      // Only the matching file spawns a command
      expect(runProcessorCommandMock).toHaveBeenCalledTimes(1);
      expect(runProcessorCommandMock).toHaveBeenCalledWith(
        expect.objectContaining({ command: 'toon {file}', content: '{"a":1}', cwd: '/root' }),
      );
    });

    it('applies the first matching processor only (first match wins)', async () => {
      const config = createMockConfig({
        enableFileProcessors: true,
        input: {
          processors: [
            { pattern: '**/*.json', command: 'first {file}' },
            { pattern: 'a.json', command: 'second {file}' },
          ],
        },
      });
      const runProcessorCommandMock = vi.fn().mockResolvedValue('transformed');

      await applyFileProcessors([{ path: 'a.json', content: '{}' }], '/root', config, () => {}, {
        runProcessorCommand: runProcessorCommandMock,
      });

      expect(runProcessorCommandMock).toHaveBeenCalledWith(expect.objectContaining({ command: 'first {file}' }));
      // Exactly one processor runs per file — no chaining.
      expect(runProcessorCommandMock).toHaveBeenCalledTimes(1);
    });

    it('passes a unique temp file path preserving the extension', async () => {
      const config = createMockConfig({
        enableFileProcessors: true,
        input: { processors: [{ pattern: '**/*.json', command: 'toon {file}' }] },
      });
      const runProcessorCommandMock = vi.fn().mockResolvedValue('out');

      await applyFileProcessors(
        [
          { path: 'dir1/index.json', content: '{}' },
          { path: 'dir2/index.json', content: '{}' },
        ],
        '/root',
        config,
        () => {},
        { runProcessorCommand: runProcessorCommandMock },
      );

      const tempPaths = runProcessorCommandMock.mock.calls.map((call) => call[0].tempFilePath as string);
      expect(tempPaths).toHaveLength(2);
      expect(tempPaths[0]).not.toBe(tempPaths[1]);
      expect(tempPaths.every((p) => p.endsWith('.json'))).toBe(true);
    });

    it('drops an unsafe extension from the temp path to avoid shell variable expansion', async () => {
      const config = createMockConfig({
        enableFileProcessors: true,
        input: { processors: [{ pattern: '**/*', command: 'toon {file}' }] },
      });
      const runProcessorCommandMock = vi.fn().mockResolvedValue('out');

      await applyFileProcessors([{ path: 'payload.%PATH%', content: 'x' }], '/root', config, () => {}, {
        runProcessorCommand: runProcessorCommandMock,
      });

      const tempFilePath = runProcessorCommandMock.mock.calls[0][0].tempFilePath as string;
      expect(tempFilePath).not.toContain('%');
    });

    it('uses the configured timeout for a processor', async () => {
      const config = createMockConfig({
        enableFileProcessors: true,
        input: { processors: [{ pattern: '**/*.json', command: 'toon {file}', timeout: 1234 }] },
      });
      const runProcessorCommandMock = vi.fn().mockResolvedValue('out');

      await applyFileProcessors([{ path: 'a.json', content: '{}' }], '/root', config, () => {}, {
        runProcessorCommand: runProcessorCommandMock,
      });

      expect(runProcessorCommandMock).toHaveBeenCalledWith(expect.objectContaining({ timeout: 1234 }));
    });
  });

  describe('applyFileProcessors error handling', () => {
    it('throws a RepomixError when a processor fails with the default (fail) mode', async () => {
      const config = createMockConfig({
        enableFileProcessors: true,
        input: { processors: [{ pattern: '**/*.json', command: 'toon {file}' }] },
      });
      const runProcessorCommandMock = vi.fn().mockRejectedValue(new Error('boom'));

      await expect(
        applyFileProcessors([{ path: 'a.json', content: '{}' }], '/root', config, () => {}, {
          runProcessorCommand: runProcessorCommandMock,
        }),
      ).rejects.toThrow(/File processor failed for "a\.json"/);
    });

    const skipConfig = createMockConfig({
      enableFileProcessors: true,
      input: { processors: [{ pattern: '**/*.json', command: 'tool {file}', timeout: 1234, onError: 'skip' }] },
    });

    const expectSkippedFailure = async (error: Error, reason: string) => {
      const result = await applyFileProcessors(rawFiles, '/root', skipConfig, () => {}, {
        runProcessorCommand: vi.fn().mockRejectedValue(error),
      });
      expect(result).toEqual(rawFiles);
      expect(logger.warn).toHaveBeenCalledExactlyOnceWith(
        `File processor for "a.json" failed (${reason}), using original content. Run with --verbose for command output.`,
      );
    };

    it.each([
      [{ code: 3 }, 'exit code 3'],
      [{ code: 1 }, 'exit code 1'],
      [{ signal: 'SIGTERM' }, 'signal SIGTERM'],
      [{ killed: true, signal: 'SIGKILL' }, 'timed out after 1234ms'],
      [{ code: 'ERR_CHILD_PROCESS_STDIO_MAXBUFFER' }, 'output exceeded 64 MiB'],
      [{ code: 'ERR_CHILD_PROCESS_STDIO_MAXBUFFER', killed: true }, 'output exceeded 64 MiB'],
      [{ code: 127 }, 'command not found'],
      [
        {
          code: 1,
          stderr: "'tool' is not recognized as an internal or external command,\r\noperable program or batch file.",
        },
        'command not found',
      ],
      [{}, 'unknown error'],
      [{ stderr: '' }, 'command failed'],
    ])('warns once and keeps the original content on skip for %j', async (fields, reason) => {
      const error = Object.assign(new Error('Command failed: tool /tmp/file\nfile contents'), {
        stderr: 'file contents',
        ...fields,
      });
      await expectSkippedFailure(error, reason);
    });

    it.each([
      ['ENOSPC', "ENOSPC: no space left on device, open '/tmp/0.json'"],
      ['ENOENT', "ENOENT: no such file or directory, open '/tmp/0.json'"],
      ['E2BIG', 'spawn E2BIG'],
    ])('reports %s when writing the temp file or spawning the shell fails', async (code, message) => {
      await expectSkippedFailure(Object.assign(new Error(message), { code }), message);
    });

    it('keeps the spawn error when the working directory is missing', async () => {
      const missing = path.join(await createTempDir('repomix-proc-test-'), 'missing');
      expect(await applyFileProcessors(rawFiles, missing, skipConfig)).toEqual(rawFiles);
      expect(logger.warn).toHaveBeenCalledExactlyOnceWith(expect.stringMatching(/failed \(spawn .*ENOENT\),/));
    });

    it('omits the command even when an exec error has no status or stderr', async () => {
      const cmd = 'tool /tmp/file';
      await expectSkippedFailure(Object.assign(new Error(`could not run ${cmd}`), { cmd }), 'command failed');
    });

    it('redacts and bounds a multiline error without a process exit or stderr', async () => {
      const message = `cannot use https://verify-user@example.invalid/x?token=value\r\n${'x'.repeat(600)}`;
      await expectSkippedFailure(
        new Error(message),
        'cannot use https://***@example.invalid/x?token=*** '.padEnd(500, 'x'),
      );
    });

    it('logs the command and capped stderr once per skipped file at debug level, redacting URLs before truncation', async () => {
      vi.spyOn(logger, 'getLogLevel').mockReturnValue(repomixLogLevels.DEBUG);
      const debug = vi.spyOn(logger, 'debug').mockImplementation(() => {});
      const command = 'tool "https://example.invalid/?token=command-value" {file}';
      const config = createMockConfig({
        enableFileProcessors: true,
        input: { processors: [{ pattern: '**/*', command, onError: 'skip' }] },
      });
      const makeStderr = (content: string) =>
        `${content}\n${'x'.repeat(470)} https://long-credential-value@example.invalid/${'y'.repeat(500)}`;

      const result = await applyFileProcessors(rawFiles, '/root', config, () => {}, {
        runProcessorCommand: async ({ content }) => {
          const stderr = makeStderr(content);
          throw Object.assign(new Error(`Command failed: ${command}\n${stderr}`), { code: 3, stderr });
        },
      });

      expect(result).toEqual(rawFiles);
      expect(logger.warn).toHaveBeenCalledTimes(2);
      expect(debug).toHaveBeenCalledTimes(2);
      for (const file of rawFiles) {
        expect(logger.warn).toHaveBeenCalledWith(expect.stringContaining(`"${file.path}" failed (exit code 3)`));
        expect(debug).toHaveBeenCalledWith(
          '  Command: tool "https://example.invalid/?token=***" {file}\n' +
            `  Stderr: ${makeStderr(file.content).replace('long-credential-value', '***').slice(0, 500)}`,
        );
      }
    });

    it('throws when a processor command is missing the {file} placeholder', async () => {
      const config = createMockConfig({
        enableFileProcessors: true,
        input: { processors: [{ pattern: '**/*.json', command: `toon ${processorUrl}` }] },
      });
      const runProcessorCommandMock = vi.fn();

      await expect(
        applyFileProcessors([{ path: 'a.json', content: '{}' }], '/root', config, () => {}, {
          runProcessorCommand: runProcessorCommandMock,
        }),
      ).rejects.toThrow(`must contain the {file} placeholder.\n  Command: toon ${maskedUrl}`);
      expect(runProcessorCommandMock).not.toHaveBeenCalled();
    });

    it('waits for all in-flight commands to settle before failing (fail mode)', async () => {
      const config = createMockConfig({
        enableFileProcessors: true,
        input: { processors: [{ pattern: '**/*.json', command: 'toon {file}' }] },
      });

      // File "a" fails immediately; file "b" resolves only after we release it.
      // The fail must not surface until b's command has settled, so the temp dir
      // is never torn down while a command is still running.
      let releaseB: (value: string) => void = () => {};
      const bSettled = { done: false };
      const runProcessorCommandMock = vi.fn((params: { content: string }) => {
        if (params.content === 'A') {
          return Promise.reject(new Error('boom'));
        }
        return new Promise<string>((resolve) => {
          releaseB = (value) => {
            bSettled.done = true;
            resolve(value);
          };
        });
      });

      const resultPromise = applyFileProcessors(
        [
          { path: 'a.json', content: 'A' },
          { path: 'b.json', content: 'B' },
        ],
        '/root',
        config,
        () => {},
        { runProcessorCommand: runProcessorCommandMock },
      );
      // Track whether the overall promise rejects before we release "b". A regression
      // to fail-fast (Promise.all + immediate cleanup) would settle it here — the whole
      // point this test guards against.
      let rejectedEarly = false;
      resultPromise.catch(() => {
        rejectedEarly = true;
      });

      // Creating the temp dir can take longer than the wait below on a slow disk. Until "b"
      // has started, releaseB does nothing and the test would hang.
      await vi.waitFor(() => expect(runProcessorCommandMock).toHaveBeenCalledTimes(2));

      // Let the microtask/timer queue flush so "a" has rejected; the overall promise
      // must still be pending because "b" has not settled yet.
      await new Promise((resolve) => setTimeout(resolve, 10));
      expect(rejectedEarly).toBe(false);
      expect(bSettled.done).toBe(false);

      releaseB('transformed-b');
      await expect(resultPromise).rejects.toThrow(/File processor failed for "a\.json"/);
      expect(bSettled.done).toBe(true);
      expect(runProcessorCommandMock).toHaveBeenCalledTimes(2);
    });

    it('caps the number of concurrent processor commands', async () => {
      const config = createMockConfig({
        enableFileProcessors: true,
        input: { processors: [{ pattern: '**/*.json', command: 'toon {file}' }] },
      });

      let active = 0;
      let peak = 0;
      const runProcessorCommandMock = vi.fn(async () => {
        active++;
        peak = Math.max(peak, active);
        await new Promise((resolve) => setTimeout(resolve, 5));
        active--;
        return 'out';
      });

      const files = Array.from({ length: 40 }, (_, i) => ({ path: `f${i}.json`, content: '{}' }));
      await applyFileProcessors(files, '/root', config, () => {}, { runProcessorCommand: runProcessorCommandMock });

      // The module-level semaphore caps concurrency at min(8, cpus); it must run
      // several in parallel (not serialize) but never exceed the hard ceiling of 8.
      expect(peak).toBeGreaterThan(1);
      expect(peak).toBeLessThanOrEqual(8);
      expect(runProcessorCommandMock).toHaveBeenCalledTimes(40);
    });

    it('shares the concurrency cap across concurrent per-root calls', async () => {
      // The module-level semaphore must bound the combined concurrency of two
      // applyFileProcessors calls (the multi-root case), not 8-per-call.
      const config = createMockConfig({
        enableFileProcessors: true,
        input: { processors: [{ pattern: '**/*.json', command: 'toon {file}' }] },
      });

      let active = 0;
      let peak = 0;
      const runProcessorCommandMock = vi.fn(async () => {
        active++;
        peak = Math.max(peak, active);
        await new Promise((resolve) => setTimeout(resolve, 5));
        active--;
        return 'out';
      });

      const makeFiles = (prefix: string) =>
        Array.from({ length: 20 }, (_, i) => ({ path: `${prefix}/f${i}.json`, content: '{}' }));

      await Promise.all([
        applyFileProcessors(makeFiles('a'), '/root-a', config, () => {}, {
          runProcessorCommand: runProcessorCommandMock,
        }),
        applyFileProcessors(makeFiles('b'), '/root-b', config, () => {}, {
          runProcessorCommand: runProcessorCommandMock,
        }),
      ]);

      expect(peak).toBeGreaterThan(1);
      expect(peak).toBeLessThanOrEqual(8);
      expect(runProcessorCommandMock).toHaveBeenCalledTimes(40);
    });

    it('accepts empty stdout as valid content but warns when it blanks a non-empty file', async () => {
      const config = createMockConfig({
        enableFileProcessors: true,
        input: { processors: [{ pattern: '**/*.json', command: 'toon {file}' }] },
      });
      const runProcessorCommandMock = vi.fn().mockResolvedValue('');

      const result = await applyFileProcessors([{ path: 'a.json', content: '{"a":1}' }], '/root', config, () => {}, {
        runProcessorCommand: runProcessorCommandMock,
      });

      expect(result).toEqual([{ path: 'a.json', content: '' }]);
      expect(logger.warn).toHaveBeenCalledWith(expect.stringContaining('produced empty output'));
    });

    const failProcessor = (error: unknown) => {
      const config = createMockConfig({
        enableFileProcessors: true,
        input: { processors: [{ pattern: '**/*.json', command: 'toon {file}', timeout: 1234 }] },
      });
      return applyFileProcessors(rawFiles, '/root', config, () => {}, {
        runProcessorCommand: vi.fn().mockRejectedValue(error),
      });
    };

    const commandFailure = (stderr: string) =>
      Object.assign(new Error(`Command failed: /bin/sh -c toon /tmp/0.json\n${stderr}`), { code: 3, stderr });

    it('reports the configured command, exit code and stderr once in fail mode', async () => {
      await expect(failProcessor(commandFailure('line one\n  line two\n'))).rejects.toMatchObject({
        name: 'RepomixError',
        message:
          'File processor failed for "a.json".\n' +
          '  Pattern: **/*.json\n' +
          '  Command: toon {file}\n' +
          '  Error: exit code 3\n' +
          '  Stderr: line one\n  line two\n' +
          '  Set "onError": "skip" on this processor to fall back to the original content instead.',
      });
    });

    it('masks URLs in the fatal command and stderr while passing the original command to the processor', async () => {
      const command = `tool --url "${processorUrl}" {file}`;
      const config = createMockConfig({
        enableFileProcessors: true,
        input: { processors: [{ pattern: '**/*.json', command }] },
      });
      const run = vi.fn().mockRejectedValue(commandFailure(`failed to reach ${processorUrl}`));

      await expect(
        applyFileProcessors(rawFiles, '/root', config, () => {}, { runProcessorCommand: run }),
      ).rejects.toThrow(
        `  Command: tool --url "${maskedUrl}" {file}\n  Error: exit code 3\n  Stderr: failed to reach ${maskedUrl}\n`,
      );
      expect(run).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ command }));
    });

    it('masks a URL repeated in an unexpected error with no exit status or stderr', async () => {
      await expect(failProcessor(new Error(`cannot use ${processorUrl}`))).rejects.toThrow(`cannot use ${maskedUrl}`);
    });

    it('only marks stderr as truncated when it exceeds the limit', async () => {
      const limit = 'x'.repeat(500);
      await expect(failProcessor(commandFailure(limit))).rejects.toMatchObject({
        message: expect.stringContaining(`  Stderr: ${limit}\n  Set`),
      });
      await expect(failProcessor(commandFailure(`${limit}tail`))).rejects.toMatchObject({
        message: expect.stringContaining(
          `  Stderr: ${limit}\n  Stderr truncated after 500 characters. Run with --verbose to see the full output.\n  Set`,
        ),
      });
    });

    it('shows all stderr with --verbose without repeating it in the stack trace', async () => {
      vi.spyOn(logger, 'getLogLevel').mockReturnValue(repomixLogLevels.DEBUG);
      const stderr = `first line\n${'x'.repeat(500)}\nlast line`;
      await expect(failProcessor(commandFailure(stderr))).rejects.toMatchObject({
        message: expect.stringContaining(`  Stderr: ${stderr}\n  Set`),
        stack: expect.not.stringContaining('first line'),
      });
    });

    it.each([
      [{ killed: true, signal: 'SIGKILL' }, 'timed out after 1234ms'],
      [{ code: 'ERR_CHILD_PROCESS_STDIO_MAXBUFFER' }, 'output exceeded 64 MiB'],
      [{ signal: 'SIGTERM' }, 'signal SIGTERM'],
      [{ code: 127 }, 'command not found'],
      [{ code: 3 }, 'exit code 3'],
    ])('reports %j without the raw exec message when stderr is empty', async (fields, reason) => {
      const error = Object.assign(new Error('Command failed: /bin/sh -c toon /tmp/0.json'), fields);
      await expect(failProcessor(error)).rejects.toMatchObject({
        message: expect.stringContaining(`  Error: ${reason}\n  Set`),
      });
    });

    it.each([new Error('unexpected failure'), Object.assign(new Error('spawn /bin/sh ENOENT'), { code: 'ENOENT' })])(
      'keeps the original message when there is no exit status or stderr: %s',
      async (error) => {
        await expect(failProcessor(error)).rejects.toThrow(error.message);
      },
    );

    it('keeps stderr even if the command timed out', async () => {
      const error = Object.assign(new Error('Command failed'), { killed: true, stderr: 'stalled' });
      await expect(failProcessor(error)).rejects.toThrow('timed out after 1234ms\n  Stderr: stalled');
    });

    it('removes the temp directory after processing', async () => {
      const config = createMockConfig({
        enableFileProcessors: true,
        input: { processors: [{ pattern: '**/*.json', command: 'toon {file}' }] },
      });
      let capturedTempPath = '';
      const runProcessorCommandMock = vi.fn((params: { tempFilePath: string }) => {
        capturedTempPath = params.tempFilePath;
        return Promise.resolve('out');
      });

      await applyFileProcessors([{ path: 'a.json', content: '{}' }], '/root', config, () => {}, {
        runProcessorCommand: runProcessorCommandMock,
      });

      // The per-invocation temp dir must be gone once processing completes.
      await expect(fs.access(path.dirname(capturedTempPath))).rejects.toThrow();
    });
  });

  describe('runProcessorCommand', () => {
    it('writes content to the temp file, substitutes {file}, and returns stdout', async () => {
      const tempDir = await createTempDir('repomix-proc-test-');
      const tempFilePath = path.join(tempDir, '0-a.json');
      const execFileAsyncMock = vi.fn().mockResolvedValue({ stdout: 'transformed output', stderr: '' });
      const deps = { execFileAsync: execFileAsyncMock, platform: process.platform };

      const result = await runProcessorCommand(
        {
          command: 'toon {file}',
          content: '{"a":1}',
          tempFilePath,
          timeout: 5000,
          cwd: tempDir,
        },
        deps,
      );

      expect(result).toBe('transformed output');
      // The file content was actually written to the temp path
      await expect(fs.readFile(tempFilePath, 'utf8')).resolves.toBe('{"a":1}');

      // The command string passed to the shell must contain the substituted (quoted)
      // temp path, not the literal placeholder.
      const shellArgs = execFileAsyncMock.mock.calls[0][1] as string[];
      const commandArg = shellArgs[shellArgs.length - 1];
      expect(commandArg).not.toContain('{file}');
      expect(commandArg).toContain('0-a.json');
    });

    it('substitutes every {file} occurrence', async () => {
      const tempDir = await createTempDir('repomix-proc-test-');
      const tempFilePath = path.join(tempDir, '0-a.json');
      const execFileAsyncMock = vi.fn().mockResolvedValue({ stdout: 'out', stderr: '' });
      const deps = { execFileAsync: execFileAsyncMock, platform: process.platform };

      await runProcessorCommand(
        { command: 'diff {file} {file}', content: 'x', tempFilePath, timeout: 5000, cwd: tempDir },
        deps,
      );
      const shellArgs = execFileAsyncMock.mock.calls[0][1] as string[];
      const commandArg = shellArgs[shellArgs.length - 1];
      expect(commandArg).not.toContain('{file}');
      // Both placeholders replaced with the temp path.
      expect(commandArg.match(/0-a\.json/g)).toHaveLength(2);
    });

    it.each([
      ['npx tool {file}', '"npx tool "{file}""'],
      ['tool {file} | findstr "x"', '"tool "{file}" | findstr "x""'],
      ['"C:\\Program Files\\tool.exe" {file}', '""C:\\Program Files\\tool.exe" "{file}""'],
      ['""C:\\Program Files\\tool.exe" {file}"', '""C:\\Program Files\\tool.exe" "{file}""'],
      ['""C:\\Program Files\\tool.exe" {file}" ', '""C:\\Program Files\\tool.exe" "{file}"" '],
    ])('passes one outer pair of quotes to cmd.exe for %j', async (command, expected) => {
      const cwd = await createTempDir('repomix-proc-test-');
      const tempFilePath = path.join(cwd, 'input file.txt');
      const execFileAsync = vi.fn().mockResolvedValue({ stdout: 'out' });

      await runProcessorCommand(
        { command, content: 'x', tempFilePath, timeout: 5000, cwd },
        { execFileAsync, platform: 'win32' },
      );

      const [shell, args, options] = execFileAsync.mock.calls[0];
      expect(shell).toBe(process.env.ComSpec || 'cmd.exe');
      expect(args).toEqual(['/d', '/s', '/c', expected.replace('{file}', tempFilePath)]);
      expect(options.windowsVerbatimArguments).toBe(true);
    });

    it('runs a quoted executable with a quoted argument and {file} last', async () => {
      const cwd = await createTempDir('repomix-proc-test-');
      const nodeDir = path.join(cwd, 'Node tools');
      // A directory junction needs no special privileges on Windows.
      await fs.symlink(path.dirname(process.execPath), nodeDir, 'junction');
      const nodePath = path.join(nodeDir, path.basename(process.execPath));
      const script = "process.stdout.write(process.argv[1] + require('node:fs').readFileSync(process.argv[2], 'utf8'))";

      const result = await runProcessorCommand({
        command: `"${nodePath}" -e "${script}" "two words: " {file}`,
        content: 'hello',
        tempFilePath: path.join(cwd, 'input file.txt'),
        timeout: 10000,
        cwd,
      });
      expect(result).toBe('two words: hello');
    });

    // Real-shell tests exercise the execFile wiring the mocked tests can't (exit codes,
    // timeouts, and shell quoting). Skipped on Windows where the POSIX tools differ.
    const describePosix = process.platform === 'win32' ? describe.skip : describe;
    describePosix('real shell', () => {
      it('echoes the temp file back (cat), even when the temp dir path contains a space', async () => {
        const tempDir = await createTempDir('repomix-proc test-');
        const tempFilePath = path.join(tempDir, '0-a.txt');

        const result = await runProcessorCommand({
          command: 'cat {file}',
          content: 'hello world',
          tempFilePath,
          timeout: 10000,
          cwd: tempDir,
        });
        expect(result).toBe('hello world');
      });

      it('escapes a single quote in the temp path (quoteForShell)', async () => {
        const tempDir = await createTempDir('repomix-proc-test-');
        // A single quote in the path would break naive single-quoting; quoteForShell
        // must escape it so the real shell resolves the file.
        const tempFilePath = path.join(tempDir, "it's-0.txt");

        const result = await runProcessorCommand({
          command: 'cat {file}',
          content: 'quoted ok',
          tempFilePath,
          timeout: 10000,
          cwd: tempDir,
        });
        expect(result).toBe('quoted ok');
      });

      it('rejects when the real command exits non-zero', async () => {
        const tempDir = await createTempDir('repomix-proc-test-');
        const tempFilePath = path.join(tempDir, '0-a.txt');

        await expect(
          runProcessorCommand({
            command: 'cat {file} && exit 3',
            content: 'x',
            tempFilePath,
            timeout: 10000,
            cwd: tempDir,
          }),
        ).rejects.toThrow();
      });

      it('rejects (killed) when the real command exceeds its timeout', async () => {
        const tempDir = await createTempDir('repomix-proc-test-');
        const tempFilePath = path.join(tempDir, '0-a.txt');

        await expect(
          runProcessorCommand({
            command: 'sleep 5 # {file}',
            content: 'x',
            tempFilePath,
            timeout: 100,
            cwd: tempDir,
          }),
        ).rejects.toMatchObject({ killed: true });
      });
    });
  });

  describe('logFileProcessorStatus', () => {
    it('shows every active command at startup and masks only URL credentials', () => {
      const plainCommand = 'tool --name "two words" {file} | format --url https://example.invalid/x?ref=main';
      const config = createMockConfig({
        enableFileProcessors: true,
        input: {
          processors: [
            { pattern: '**/*.json', command: plainCommand },
            { pattern: '**/*.ts', command: `tool --url "${processorUrl}" {file} | format` },
          ],
        },
      });

      logFileProcessorStatus(config);

      expect(logger.log).toHaveBeenCalledWith(expect.stringContaining('2 file processor(s) active'));
      expect(logger.log).toHaveBeenCalledWith(expect.stringContaining(`**/*.json → ${plainCommand}`));
      expect(logger.log).toHaveBeenCalledWith(
        expect.stringContaining(`**/*.ts → tool --url "${maskedUrl}" {file} | format`),
      );
      expect(logger.note).not.toHaveBeenCalled();
    });

    it('logs a disabled notice when processors are configured but the gate is off', () => {
      const config = createMockConfig({
        enableFileProcessors: false,
        input: { processors: [{ pattern: '**/*.json', command: 'toon {file}' }] },
      });

      logFileProcessorStatus(config);

      expect(logger.note).toHaveBeenCalledWith(expect.stringContaining('disabled at this entry point'));
    });

    it('logs nothing when no processors are configured', () => {
      const config = createMockConfig({ enableFileProcessors: true });

      logFileProcessorStatus(config);

      expect(logger.log).not.toHaveBeenCalled();
      expect(logger.note).not.toHaveBeenCalled();
    });
  });
});
