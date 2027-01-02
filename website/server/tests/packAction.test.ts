import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createServer, type IncomingMessage, request } from 'node:http';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { buffer } from 'node:stream/consumers';
import zlib from 'node:zlib';
import { getRequestListener } from '@hono/node-server';
import { Hono } from 'hono';
import { compress } from 'hono/compress';
import { afterEach, expect, onTestFinished, test, vi } from 'vitest';
import { packAction } from '../src/actions/packAction.js';
import { cache } from '../src/domains/pack/utils/sharedInstance.js';
import { AppError } from '../src/utils/errorHandler.js';
import { logger } from '../src/utils/logger.js';

const url = 'https://example.invalid/fixture/pack';
const result = (content: string) => ({
  content,
  format: 'plain',
  metadata: { repository: url, timestamp: '2026-01-01T00:00:00.000Z' },
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

// Use the Node adapter and a real socket. fetch transparently decodes gzip
// and accepts a missing trailer, so keep the wire bytes for strict gunzip.
async function postPack() {
  const app = new Hono().use(compress()).post('/api/pack', packAction);
  const server = createServer(getRequestListener(app.fetch, { overrideGlobalObjects: false }));
  const disconnected = new Promise<void>((resolve) => {
    server.once('request', (_, res) => res.once('close', resolve));
  });
  server.listen(0, '127.0.0.1');
  onTestFinished(async () => {
    server.closeAllConnections();
    await server[Symbol.asyncDispose]();
  });
  await once(server, 'listening');
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Expected a TCP listener');

  const response = await new Promise<IncomingMessage>((resolve, reject) => {
    const req = request(
      `http://127.0.0.1:${address.port}/api/pack`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Accept-Encoding': 'gzip' },
      },
      resolve,
    );
    req.on('error', reject);
    req.end(new URLSearchParams({ url, format: 'plain' }).toString());
  });
  expect(response.statusCode).toBe(200);
  expect(response.headers['content-encoding']).toBe('gzip');
  return { response, disconnected };
}

async function readLines() {
  const { response } = await postPack();
  const body = zlib.gunzipSync(await buffer(response)).toString();
  expect(body.endsWith('\n')).toBe(true);
  return body
    .trimEnd()
    .split('\n')
    .map((line) => JSON.parse(line));
}

const progress = { type: 'progress', stage: 'cache-check' };

test.each(['small', 'large'])('finishes gzip after the complete %s cached result', async (size) => {
  // Random data keeps the compressed result large enough to span many chunks.
  const data = result(size === 'small' ? 'hello' : randomBytes(3 * 1024 * 1024).toString('base64'));
  vi.spyOn(cache, 'get').mockResolvedValue(data);
  expect(await readLines()).toEqual([progress, { type: 'result', data }]);
});

test('finishes gzip after a streamed pack error', async () => {
  vi.spyOn(cache, 'get').mockRejectedValue(new AppError('Pack failed'));
  expect(await readLines()).toEqual([progress, { type: 'error', message: 'Pack failed' }]);
});

test('flushes progress and closes gzip on disconnect while the pack still caches and logs its result', async () => {
  // Only the clone is a fixture. Exercise the real pack and cache on a miss.
  const bin = await mkdtemp(join(tmpdir(), 'repomix-pack-git-'));
  onTestFinished(() => rm(bin, { recursive: true, force: true }));
  await writeFile(
    join(bin, 'git'),
    `#!/usr/bin/env node
if (!process.argv.includes('clone')) process.exit(1);
require('node:fs').writeFileSync(process.argv.at(-1) + '/README.md', 'offline fixture');
`,
    { mode: 0o755 },
  );
  vi.stubEnv('PATH', `${bin}${delimiter}${process.env.PATH}`);

  let release!: () => void;
  const pending = new Promise<undefined>((resolve) => {
    release = () => resolve(undefined);
  });
  const lookup = vi.spyOn(cache, 'get').mockReturnValueOnce(pending);
  const createGzip = vi.spyOn(zlib, 'createGzip');
  const info = vi.spyOn(logger, 'info');
  let closedBeforePack: boolean;
  try {
    const { response, disconnected } = await postPack();
    let line = '';
    for await (const chunk of response.pipe(zlib.createGunzip())) {
      line += chunk.toString();
      if (line.endsWith('\n')) break;
    }
    expect(JSON.parse(line)).toEqual(progress);
    expect(response.complete).toBe(false);
    response.destroy();
    await disconnected;
    closedBeforePack = createGzip.mock.results[0].value.closed;
  } finally {
    release();
  }

  await vi.waitFor(
    () => {
      expect(info).toHaveBeenCalledWith(
        expect.objectContaining({
          event: 'pack_completed',
          outcome: 'success',
          repoHost: 'example.invalid',
          cached: false,
        }),
      );
    },
    { timeout: 4000 },
  );
  const [key] = lookup.mock.calls[0];
  expect(JSON.stringify(info.mock.calls)).not.toContain('fixture/pack');
  expect((await cache.get(key))?.content).toContain('offline fixture');
  expect(closedBeforePack).toBe(true);
});
