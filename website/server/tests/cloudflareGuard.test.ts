import { Hono } from 'hono';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cloudflareGuardMiddleware } from '../src/middlewares/cloudflareGuard.js';
import * as logger from '../src/utils/logger.js';

function buildApp(environment: 'production' | 'development', secret?: string) {
  const guard = cloudflareGuardMiddleware({
    getSecret: () => secret,
    isProduction: () => environment === 'production',
  });
  const app = new Hono();
  app.use('/api/*', guard);
  app.post('/api/pack', (c) => c.text('ok'));
  return app;
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('cloudflareGuardMiddleware', () => {
  test.each([
    { state: 'missing', secret: undefined },
    { state: 'empty', secret: '' },
  ])('refuses requests when the production secret is $state', async ({ secret }) => {
    const logError = vi.spyOn(logger, 'logError').mockImplementation(() => {});
    const app = buildApp('production', secret);

    const res = await app.request('/api/pack', { method: 'POST' });

    expect(res.status).toBe(403);
    expect(await res.text()).toBe('Forbidden');
    expect(logError).toHaveBeenCalledWith('CLOUDFLARE_ORIGIN_SECRET not set in production');
  });

  test('throttles configuration errors while refusing every request', async () => {
    vi.useFakeTimers();
    const logError = vi.spyOn(logger, 'logError').mockImplementation(() => {});
    const app = buildApp('production');
    const request = () => app.request('/api/pack', { method: 'POST', headers: { 'x-origin-secret': 'untrusted' } });

    expect((await request()).status).toBe(403);
    expect((await request()).status).toBe(403);
    expect(logError).toHaveBeenCalledTimes(1);
    expect(logError).toHaveBeenCalledWith('CLOUDFLARE_ORIGIN_SECRET not set in production');

    vi.advanceTimersByTime(60_000);
    expect((await request()).status).toBe(403);
    expect(logError).toHaveBeenCalledTimes(2);
  });

  test.each([
    { header: 'test-secret', status: 200 },
    { header: 'wrong-value', status: 403 },
  ])('returns $status for the header "$header" in production', async ({ header, status }) => {
    const app = buildApp('production', 'test-secret');
    const res = await app.request('/api/pack', { method: 'POST', headers: { 'x-origin-secret': header } });
    expect(res.status).toBe(status);
  });

  test('allows development requests without a secret', async () => {
    const app = buildApp('development');
    const res = await app.request('/api/pack', { method: 'POST' });
    expect(res.status).toBe(200);
  });
});
