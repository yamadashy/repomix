import module from 'node:module';
import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { compress } from 'hono/compress';
import { timeout } from 'hono/timeout';
import { packAction } from './actions/packAction.js';
import { bodyLimitMiddleware } from './middlewares/bodyLimit.js';
import { botGuardMiddleware } from './middlewares/botGuard.js';
import { cloudflareGuardMiddleware } from './middlewares/cloudflareGuard.js';
import { cloudLoggerMiddleware, handleRequestError } from './middlewares/cloudLogger.js';
import { corsMiddleware } from './middlewares/cors.js';
import { rateLimitMiddleware } from './middlewares/rateLimit.js';
import { turnstileMiddleware } from './middlewares/turnstile.js';
import { logInfo, logMemoryUsage } from './utils/logger.js';
import { getProcessConcurrency } from './utils/processConcurrency.js';

// Check if running in warmup mode (for compile cache generation)
const isWarmupMode = (): boolean => {
  return process.env.WARMUP_MODE === 'true';
};

// Skip server initialization in warmup mode
if (!isWarmupMode()) {
  const API_TIMEOUT_MS = 35_000;

  // Log server metrics on startup
  logInfo('Server starting', {
    metrics: {
      processConcurrency: getProcessConcurrency(),
      compileCacheDir: module.getCompileCacheDir(),
    },
  });

  // Log initial memory usage
  logMemoryUsage('Server startup', {
    processConcurrency: getProcessConcurrency(),
  });

  const app = new Hono();
  app.onError(handleRequestError);

  // Configure CORS
  app.use('/*', corsMiddleware);

  // Block direct access bypassing Cloudflare (API routes only, health check excluded)
  app.use('/api/*', cloudflareGuardMiddleware());

  // Enable compression
  app.use(compress());

  // Set timeout for API routes
  app.use('/api', timeout(API_TIMEOUT_MS));

  // Setup custom logger
  app.use('*', cloudLoggerMiddleware());

  // Block bot/crawler requests from triggering pack operations
  app.use('/api/*', botGuardMiddleware());

  // Apply rate limiting to API routes
  app.use('/api/*', rateLimitMiddleware());

  // Health check endpoint
  app.get('/health', (c) => c.text('OK'));

  // Main packing endpoint — Turnstile is scoped to /api/pack only so docs and
  // health endpoints remain challenge-free for SEO/LLMO crawlers.
  app.post('/api/pack', turnstileMiddleware(), bodyLimitMiddleware, packAction);

  // Start server
  const port = process.env.PORT ? Number.parseInt(process.env.PORT, 10) : 3000;
  logInfo(`Server starting on port ${port}`);

  serve({
    fetch: app.fetch,
    port,
  });
}
