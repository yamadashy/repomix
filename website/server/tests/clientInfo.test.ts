import { Hono } from 'hono';
import { describe, expect, test } from 'vitest';
import { getClientInfo } from '../src/utils/clientInfo.js';

const resolveIp = async (headers: Record<string, string>): Promise<string> => {
  const app = new Hono();
  app.get('/', (c) => c.text(getClientInfo(c).ip));
  const res = await app.request('/', { headers });
  return res.text();
};

describe('getClientInfo ip resolution', () => {
  test('prefers cf-connecting-ip over a spoofed x-forwarded-for', async () => {
    const ip = await resolveIp({
      'cf-connecting-ip': '203.0.113.7',
      'x-forwarded-for': '198.51.100.1, 203.0.113.7, 172.70.0.1',
      'x-real-ip': '198.51.100.2',
    });
    expect(ip).toBe('203.0.113.7');
  });

  test('ignores a whitespace-only cf-connecting-ip', async () => {
    const ip = await resolveIp({ 'cf-connecting-ip': '   ', 'x-real-ip': '192.0.2.20' });
    expect(ip).toBe('192.0.2.20');
  });

  test('falls back to x-real-ip without cf-connecting-ip', async () => {
    const ip = await resolveIp({
      'x-forwarded-for': '198.51.100.1, 192.0.2.10',
      'x-real-ip': '192.0.2.20',
    });
    expect(ip).toBe('192.0.2.20');
  });

  test('uses the rightmost x-forwarded-for hop, not the client-supplied leftmost one', async () => {
    const ip = await resolveIp({ 'x-forwarded-for': '198.51.100.1, 192.0.2.10' });
    expect(ip).toBe('192.0.2.10');
  });

  test('returns 0.0.0.0 when no IP header is present', async () => {
    expect(await resolveIp({})).toBe('0.0.0.0');
  });
});
