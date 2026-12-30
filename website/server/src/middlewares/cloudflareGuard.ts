import { timingSafeEqual } from 'node:crypto';
import type { Context, Next } from 'hono';
import { getClientInfo } from '../utils/clientInfo.js';
import { logError, logWarning } from '../utils/logger.js';

const ERROR_LOG_INTERVAL_MS = 60_000;

const defaultDeps = {
  getSecret: () => process.env.CLOUDFLARE_ORIGIN_SECRET,
  isProduction: () => process.env.NODE_ENV === 'production',
};

function safeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) {
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

export function cloudflareGuardMiddleware(deps = defaultDeps) {
  let lastSecretErrorLogAt = 0;

  return async function cloudflareGuardMiddleware(c: Context, next: Next) {
    const secret = deps.getSecret();
    if (!secret) {
      if (deps.isProduction()) {
        const now = Date.now();
        if (now - lastSecretErrorLogAt >= ERROR_LOG_INTERVAL_MS) {
          lastSecretErrorLogAt = now;
          logError('CLOUDFLARE_ORIGIN_SECRET not set in production');
        }
        return c.text('Forbidden', 403);
      }
      await next();
      return;
    }

    const header = c.req.header('x-origin-secret') ?? '';
    if (!safeCompare(header, secret)) {
      const { ip } = getClientInfo(c);
      logWarning('Cloudflare origin guard blocked request', {
        ip,
        path: c.req.path,
      });
      return c.text('Forbidden', 403);
    }

    await next();
  };
}
