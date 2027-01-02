import { inspect } from 'node:util';
import type { Context, ErrorHandler, Next } from 'hono';
import { getClientInfo } from '../utils/clientInfo.js';
import { AppError } from '../utils/errorHandler.js';
import { buildCfLogField, logError, logger } from '../utils/logger.js';
import { formatMemoryUsage, getMemoryUsage } from '../utils/memory.js';
import { calculateLatency } from '../utils/time.js';

// Augment Hono's context type
declare module 'hono' {
  interface ContextVariableMap {
    requestId: string;
    requestErrorContext?: Record<string, unknown>;
  }
}

// Middleware can fail before cloudLogger runs.
function getRequestId(c: Context): string {
  const requestId = c.get('requestId') ?? `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  c.set('requestId', requestId);
  return requestId;
}

export const handleRequestError: ErrorHandler = (error, c) => {
  // Match Hono's default handler, including headers already set by middleware.
  if ('getResponse' in error) {
    const response = error.getResponse();
    return c.newResponse(response.body, response);
  }

  const { method, path } = c.req;
  // Keep the code and cause that console.error printed, except when logError masks a clone failure.
  const masked = error instanceof AppError && error.logMessage;
  logError(`${method} ${path} failed`, error, {
    requestId: getRequestId(c),
    method,
    path,
    ...('code' in error && { code: error.code }),
    ...(!masked && error.cause !== undefined && { cause: inspect(error.cause) }),
    ...c.get('requestErrorContext'),
  });
  return c.text('Internal Server Error', 500);
};

// Extract trace context from Cloud Run's X-Cloud-Trace-Context header
// Format: TRACE_ID/SPAN_ID;o=TRACE_TRUE
function extractTraceContext(c: Context): { trace?: string; spanId?: string } {
  const traceHeader = c.req.header('x-cloud-trace-context');
  if (!traceHeader) return {};

  const projectId = process.env.GOOGLE_CLOUD_PROJECT || process.env.GCP_PROJECT;
  const [traceSpan] = traceHeader.split(';');
  const [traceId, spanId] = traceSpan.split('/');

  if (!traceId) return {};

  return {
    trace: projectId ? `projects/${projectId}/traces/${traceId}` : traceId,
    spanId,
  };
}

// Main logging middleware for Hono
export function cloudLoggerMiddleware() {
  return async function cloudLoggerMiddleware(c: Context, next: Next) {
    const requestId = getRequestId(c);
    const startTime = Date.now();

    // Collect basic request information
    const method = c.req.method;
    const url = new URL(c.req.url);
    const requestUrl = url.origin + url.pathname;
    const clientInfo = getClientInfo(c);

    // Extract trace context for Cloud Run distributed tracing
    const traceContext = extractTraceContext(c);

    const cf = buildCfLogField(clientInfo);

    // Log request start
    logger.info({
      message: `${method} ${url.pathname} started`,
      requestId,
      // Cloud Logging trace correlation field
      ...(traceContext.trace && { 'logging.googleapis.com/trace': traceContext.trace }),
      ...(traceContext.spanId && { 'logging.googleapis.com/spanId': traceContext.spanId }),
      source: clientInfo.source,
      ...(cf && { cf }),
      httpRequest: {
        requestMethod: method,
        requestUrl,
        userAgent: clientInfo.userAgent,
        referer: clientInfo.referer,
        remoteIp: clientInfo.ip,
      },
    });

    try {
      // Execute the request
      await next();

      // Calculate response time and memory usage
      const responseTime = calculateLatency(startTime);
      const memoryUsage = getMemoryUsage();

      // Log successful request completion
      logger.info({
        message: `${method} ${url.pathname} completed`,
        requestId,
        ...(traceContext.trace && { 'logging.googleapis.com/trace': traceContext.trace }),
        ...(traceContext.spanId && { 'logging.googleapis.com/spanId': traceContext.spanId }),
        source: clientInfo.source,
        ...(cf && { cf }),
        httpRequest: {
          requestMethod: method,
          requestUrl,
          status: c.res.status,
          responseSize: c.res.headers.get('content-length'),
          latency: responseTime,
          userAgent: clientInfo.userAgent,
          referer: clientInfo.referer,
          remoteIp: clientInfo.ip,
        },
        memoryUsage: formatMemoryUsage(memoryUsage),
      });
    } catch (error) {
      // Calculate response time even for errors
      const responseTime = calculateLatency(startTime);
      const memoryUsage = getMemoryUsage();

      // Hono handles route errors inside next(). If this middleware itself
      // fails, pass its diagnostics to the same handler for a single log entry.
      c.set('requestErrorContext', {
        ...(traceContext.trace && { 'logging.googleapis.com/trace': traceContext.trace }),
        ...(traceContext.spanId && { 'logging.googleapis.com/spanId': traceContext.spanId }),
        source: clientInfo.source,
        ...(cf && { cf }),
        httpRequest: {
          requestMethod: method,
          requestUrl,
          latency: responseTime,
          userAgent: clientInfo.userAgent,
          referer: clientInfo.referer,
          remoteIp: clientInfo.ip,
        },
        memoryUsage: formatMemoryUsage(memoryUsage),
      });

      // Re-throw the error to be handled by Hono's error handler
      throw error;
    }
  };
}
