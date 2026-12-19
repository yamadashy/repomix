import { Hono } from 'hono';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { getClientInfo } from '../src/utils/clientInfo.js';
import { RateLimiter } from '../src/utils/rateLimit.js';

afterEach(() => {
  vi.useRealTimers();
});

describe('RateLimiter', () => {
  test('blocks after maxRequests within the window and resets afterwards', () => {
    vi.useFakeTimers();
    const limiter = new RateLimiter(1000, 2);

    expect(limiter.isAllowed('a')).toBe(true);
    expect(limiter.isAllowed('a')).toBe(true);
    expect(limiter.isAllowed('a')).toBe(false);
    expect(limiter.getRemainingTime('a')).toBe(1000);

    vi.advanceTimersByTime(1001);
    expect(limiter.isAllowed('a')).toBe(true);
  });

  test('prunes expired entries', () => {
    vi.useFakeTimers();
    const limiter = new RateLimiter(1000, 3);

    for (let i = 0; i < 100; i++) {
      limiter.isAllowed(`ip-${i}`);
    }
    expect(limiter.size).toBe(100);

    vi.advanceTimersByTime(1001);
    limiter.isAllowed('fresh');

    expect(limiter.size).toBe(1);
    expect(limiter.getRemainingTime('ip-0')).toBe(0);
  });

  test('keeps the map bounded by evicting the oldest entries', () => {
    vi.useFakeTimers();
    const limiter = new RateLimiter(60_000, 3, 10);

    for (let i = 0; i < 50; i++) {
      vi.advanceTimersByTime(1);
      limiter.isAllowed(`ip-${i}`);
      expect(limiter.size).toBeLessThanOrEqual(10);
    }

    expect(limiter.getRemainingTime('ip-0')).toBe(0);
    expect(limiter.getRemainingTime('ip-49')).toBeGreaterThan(0);
  });

  test('rotating x-forwarded-for cannot bypass the limit when cf-connecting-ip is present', async () => {
    const limiter = new RateLimiter(60_000, 3);
    const app = new Hono();
    app.get('/', (c) => (limiter.isAllowed(getClientInfo(c).ip) ? c.text('ok') : c.text('limited', 429)));

    const statuses: number[] = [];
    for (let i = 0; i < 5; i++) {
      const res = await app.request('/', {
        headers: {
          'cf-connecting-ip': '203.0.113.7',
          'x-forwarded-for': `198.51.100.${i}, 203.0.113.7`,
        },
      });
      statuses.push(res.status);
    }

    expect(statuses).toEqual([200, 200, 200, 429, 429]);
  });
});
