import { Hono } from 'hono';
import { compress } from 'hono/compress';
import { HTTPException } from 'hono/http-exception';
import { stream } from 'hono/streaming';
import { afterEach, expect, test, vi } from 'vitest';
import { cloudLoggerMiddleware, handleRequestError } from '../src/middlewares/cloudLogger.js';
import { corsMiddleware } from '../src/middlewares/cors.js';
import { AppError } from '../src/utils/errorHandler.js';
import { logger } from '../src/utils/logger.js';

const origin = 'http://localhost:5173';
const corsHeaders = { 'access-control-allow-origin': origin, 'access-control-allow-credentials': 'true' };
const failure = Object.assign(new Error('unexpected failure', { cause: new Error('disconnected') }), { code: 'EPIPE' });
const fail = (): never => {
  throw failure;
};

afterEach(() => {
  vi.restoreAllMocks();
});

function setup(earlyFailure = false) {
  const info = vi.spyOn(logger, 'info').mockReturnThis();
  const error = vi.spyOn(logger, 'error').mockReturnThis();
  const stderr = vi.spyOn(console, 'error').mockImplementation(() => {});
  const app = new Hono();
  app.onError(handleRequestError);
  app.use(corsMiddleware);
  if (earlyFailure) app.use(fail);
  app.use(compress());
  app.use(cloudLoggerMiddleware());
  const request = () => app.request('/test?query=private', { method: 'POST', headers: { origin, 'cf-ray': 'ray' } });
  return { app, request, info, error, stderr };
}

test.each(['route', 'middleware before request ID', 'middleware after request ID', 'completion log'])(
  'logs a failure in the %s once and preserves the 500 response',
  async (place) => {
    const early = place === 'middleware before request ID';
    const { app, request, info, error, stderr } = setup(early);
    if (place === 'middleware after request ID') app.use(fail);
    if (place === 'completion log') info.mockReturnValueOnce(logger).mockImplementationOnce(fail);
    app.post('/test', place === 'route' ? fail : (c) => c.text('OK'));

    const response = await request();
    expect(response.status).toBe(500);
    expect(await response.text()).toBe('Internal Server Error');
    expect(Object.fromEntries(response.headers)).toEqual({
      ...corsHeaders,
      'content-type': 'text/plain; charset=UTF-8',
      vary: early ? 'Origin' : 'Accept-Encoding, Origin',
    });

    expect(error).toHaveBeenCalledTimes(1);
    const entry = error.mock.calls[0][0] as { requestId: string };
    expect(entry).toMatchObject({
      requestId: expect.stringMatching(/^req-/),
      method: 'POST',
      path: '/test',
      error: { message: failure.message, stack: failure.stack },
      code: failure.code,
      cause: expect.stringContaining('Error: disconnected'),
    });
    expect(stderr).not.toHaveBeenCalled();
    expect(JSON.stringify([info.mock.calls, error.mock.calls])).not.toContain('query=private');
    if (early) {
      expect(info).not.toHaveBeenCalled();
      return;
    }
    expect(info.mock.calls[0][0]).toMatchObject({ message: 'POST /test started', requestId: entry.requestId });
    if (place === 'completion log') {
      expect(entry).toMatchObject({
        source: 'cloudflare',
        cf: { ray: 'ray' },
        httpRequest: { requestUrl: 'http://localhost/test', latency: expect.any(Object) },
        memoryUsage: expect.any(String),
      });
    } else {
      expect(info.mock.calls[1][0]).toMatchObject({
        message: 'POST /test completed',
        requestId: entry.requestId,
        httpRequest: { status: 500 },
      });
    }
  },
);

test('does not expose the cause of a masked error', async () => {
  const { app, request, error } = setup();
  app.post('/test', () => {
    throw new AppError('clone failed', 500, { cause: new Error('private URL'), logMessage: 'masked diagnostic' });
  });
  await request();
  expect(error.mock.calls[0][0]).toMatchObject({ error: { message: 'masked diagnostic' } });
  expect(JSON.stringify(error.mock.calls)).not.toContain('private URL');
});

test('keeps HTTPException responses and middleware headers without logging an unexpected error', async () => {
  const { app, request, error, stderr } = setup();
  app.post('/test', (c) => {
    c.header('X-Request', 'kept');
    const res = new Response('slow down', { headers: { 'Retry-After': '2', 'Content-Type': 'text/custom' } });
    throw new HTTPException(429, { res });
  });
  const response = await request();
  expect(response.status).toBe(429);
  expect(await response.text()).toBe('slow down');
  expect(Object.fromEntries(response.headers)).toEqual({
    ...corsHeaders,
    'content-type': 'text/custom',
    'retry-after': '2',
    'x-request': 'kept',
    vary: 'Accept-Encoding, Origin',
  });
  expect(error).not.toHaveBeenCalled();
  expect(stderr).not.toHaveBeenCalled();
});

test('a stream failure after the first chunk stays outside the request error handler', async () => {
  const { app, request, error, stderr } = setup();
  let release!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  app.post('/test', (c) =>
    stream(c, async (s) => {
      await s.write('first');
      await pending;
      fail();
    }),
  );
  const response = await request();
  expect(response.status).toBe(200);
  expect(Object.fromEntries(response.headers)).toEqual({ ...corsHeaders, vary: 'Origin' });
  release();
  expect(await response.text()).toBe('first');
  expect(error).not.toHaveBeenCalled();
  expect(stderr).toHaveBeenCalledExactlyOnceWith(failure);
});
