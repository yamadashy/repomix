import fs from 'node:fs/promises';
import { join } from 'node:path';
import { constants, gunzipSync } from 'node:zlib';
import { strToU8, zipSync } from 'fflate';
import { Hono } from 'hono';
import { afterEach, expect, test, vi } from 'vitest';
import { packAction } from '../src/actions/packAction.js';
import { processZipFile } from '../src/domains/pack/processZipFile.js';
import { processRemoteRepo } from '../src/domains/pack/remoteRepo.js';
import { cleanupTempDirectory } from '../src/domains/pack/utils/fileUtils.js';
import { logger as serverLogger } from '../src/utils/logger.js';

// Repomix exposes the setter only. Observe the instance used by the installed
// package, including when CI links it to the root build.
const { logger: repomixLogger } = await import(new URL('./shared/logger.js', import.meta.resolve('repomix')).href);

afterEach(() => {
  vi.restoreAllMocks();
});

test('remote and ZIP packs share a fixed log level in either order and when overlapping', async () => {
  const changes = vi.spyOn(repomixLogger, 'setLogLevel');

  const levels = new Set<number>();
  const observe = () => {
    levels.add(repomixLogger.getLogLevel());
  };
  // Use a public IP literal to skip DNS and distinct paths to avoid cache hits.
  const remote = async (id: number) => {
    const { result, cached } = await processRemoteRepo(`https://1.1.1.1/sample/repo-${id}.git`, 'plain', {}, observe, {
      cloneRepository: async (_url, dir) => fs.writeFile(join(dir, 'remote.txt'), 'remote content'),
    });
    expect(cached).toBe(false);
    expect(result.content).toContain('remote content');
  };
  const zip = async () => {
    const file = new File([zipSync({ 'entry.txt': strToU8('uploaded content') })], 'example.zip');
    const { result } = await processZipFile(file, 'plain', {}, observe);
    expect(result.content).toContain('uploaded content');
  };

  await remote(1);
  await zip();
  await zip();
  await remote(2);
  await Promise.all([remote(3), zip()]);

  expect(levels).toEqual(new Set([-1]));
  expect(changes).not.toHaveBeenCalled();
  expect(process.env.REPOMIX_LOG_LEVEL).toBe('-1');
});

test('the server reports upload failures without logging archive names, entries or contents', async () => {
  const app = new Hono().post('/api/pack', packAction);
  const info = vi.spyOn(serverLogger, 'info').mockReturnThis();
  const errors = vi.spyOn(serverLogger, 'error').mockReturnThis();
  const stderr = vi.spyOn(console, 'error').mockImplementation(() => {});

  const upload = async (entries: Record<string, Uint8Array>) => {
    const form = new FormData();
    form.set('format', 'plain');
    form.set('file', new File([zipSync(entries)], 'example.zip', { type: 'application/zip' }));
    const response = await app.request('/api/pack', { method: 'POST', body: form });
    return gunzipSync(await response.arrayBuffer(), { finishFlush: constants.Z_SYNC_FLUSH }).toString();
  };

  const entries = { 'entry.txt': strToU8('uploaded content') };
  expect(await upload(entries)).toContain('uploaded content');
  const entry = 'entry.txt\n    at fakeFrame (hidden.ts:1:2)';
  const multiline = { [entry]: strToU8('uploaded content') };
  expect(await upload({ ...multiline, [`./${entry}`]: strToU8('duplicate') })).toContain('Duplicate file path');
  const frames = expect.stringMatching(/^ {4}at .+(\n {4}at .+)*$/);
  expect(errors).toHaveBeenCalledWith(
    expect.objectContaining({
      event: 'pack_completed',
      outcome: 'pack_error',
      statusCode: 400,
      error: expect.objectContaining({ name: 'AppError', stack: frames }),
    }),
  );

  const cause = Object.assign(new Error('disk failure'), { code: 'EIO' });
  const failure = Object.assign(new TypeError(`cannot pack ${entry}`, { cause }), { code: 'ERR_PACK' });
  vi.spyOn(fs, 'copyFile').mockRejectedValueOnce(failure);
  expect(await upload(multiline)).toContain('"type":"error"');
  expect(errors).toHaveBeenLastCalledWith(
    expect.objectContaining({
      outcome: 'pack_error',
      statusCode: 500,
      error: {
        name: 'TypeError',
        code: 'ERR_PACK',
        cause: { name: 'Error', code: 'EIO' },
        stack: frames,
      },
    }),
  );
  expect(JSON.stringify([info.mock.calls, errors.mock.calls])).not.toMatch(
    /example\.zip|entry\.txt|fakeFrame|hidden\.ts|uploaded content|cannot pack|disk failure|Duplicate file path/,
  );
  expect(stderr).not.toHaveBeenCalled();
});

test('failed cleanup reports the filesystem code without the uploaded path', async () => {
  const stderr = vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(fs, 'rm').mockRejectedValueOnce(Object.assign(new Error('unlink entry.txt'), { code: 'EIO' }));
  await cleanupTempDirectory('repomix-test');
  expect(stderr).toHaveBeenCalledWith(expect.any(String), 'EIO');
});

test.each(['ENOENT', 'EACCES'])(
  'ZIP and remote output cleanup handle %s without replacing the pack error',
  async (code) => {
    const error = Object.assign(new Error('unlink failed'), { code });
    const unlink = vi.spyOn(fs, 'unlink').mockRejectedValue(error);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(processZipFile(new File([], 'empty.zip'), 'plain', {})).rejects.toThrow('Failed to extract ZIP');
    await expect(
      processRemoteRepo('https://1.1.1.1/sample/missing.git', 'plain', {}, undefined, {
        cloneRepository: async () => {
          throw new Error('clone failed');
        },
      }),
    ).rejects.toThrow('clone failed');

    expect(unlink).toHaveBeenCalledTimes(2);
    expect(warn).toHaveBeenCalledTimes(code === 'ENOENT' ? 0 : 2);
    if (code !== 'ENOENT') expect(warn).toHaveBeenCalledWith('Failed to cleanup output file:', error);
  },
);
