import type { Context } from 'hono';

export type RequestSource = 'cloudflare' | 'direct';

export interface ClientInfo {
  ip: string;
  userAgent?: string;
  referer?: string;
  cfRay?: string;
  cfCountry?: string;
  cfAsn?: string;
  source: RequestSource;
}

// Stash the resolved ClientInfo on the Hono context so cloudLogger, rateLimit,
// cloudflareGuard, and packAction don't each re-run the ~7 header lookups per
// request.
declare module 'hono' {
  interface ContextVariableMap {
    clientInfo: ClientInfo;
  }
}

export function getClientInfo(c: Context): ClientInfo {
  // Lazy memoization: the first caller on this request populates the context;
  // every subsequent getClientInfo() returns the cached object.
  const cached = c.get('clientInfo');
  if (cached) return cached;
  const fresh = resolveClientInfo(c);
  c.set('clientInfo', fresh);
  return fresh;
}

function resolveClientInfo(c: Context): ClientInfo {
  const ip = resolveClientIp(c);

  const userAgent = c.req.header('user-agent');
  // The website can pass a repository URL in the page query.
  const header = c.req.header('referer');
  const page = header && URL.parse(header);
  const referer =
    page && (page.protocol === 'http:' || page.protocol === 'https:') ? page.origin + page.pathname : undefined;

  // Cloudflare-injected headers. `cf-ray` is added on every proxied request,
  // so its presence distinguishes traffic that came through Cloudflare from
  // requests that hit Cloud Run directly (typically bots that discovered the
  // origin URL and spoofed the Host header).
  // `cf-asn` is not added by default — enable it via a Cloudflare Transform
  // Rule (`HTTP Request Header Modification`) that sets `cf-asn` from
  // `ip.src.asnum`.
  //
  // NOTE: These fields are a heuristic for log triage only. Any client hitting
  // the origin directly can set `cf-ray` / `cf-ipcountry` / `cf-asn` to
  // arbitrary values, so `source` and the `cf.*` values must never be used for
  // auth, rate-limiting, or any access-control decision. Trust is anchored by
  // `cloudflareGuardMiddleware` + `CLOUDFLARE_ORIGIN_SECRET`, not by these.
  // (`cf-connecting-ip`, used for `ip` above, relies on that same guard; see
  // resolveClientIp.)
  const cfRay = c.req.header('cf-ray');
  const cfCountry = c.req.header('cf-ipcountry');
  const cfAsn = c.req.header('cf-asn');
  const source: RequestSource = cfRay ? 'cloudflare' : 'direct';

  return {
    ip,
    userAgent,
    referer,
    cfRay,
    cfCountry,
    cfAsn,
    source,
  };
}

// Production runs Cloudflare -> Cloud Run, and `/api/*` only accepts requests
// that carry the Cloudflare origin secret (`cloudflareGuardMiddleware`), so
// `cf-connecting-ip` is set by Cloudflare itself and is the trustworthy source.
//
// The leftmost `x-forwarded-for` value must not be used: Cloudflare and Cloud
// Run append to a client-supplied header instead of replacing it, so the
// leftmost entry is whatever the client sent. Outside Cloudflare (local dev,
// etc.) fall back to `x-real-ip`, then the rightmost (proxy-appended) hop.
function resolveClientIp(c: Context): string {
  const cfConnectingIp = c.req.header('cf-connecting-ip')?.trim();
  if (cfConnectingIp) return cfConnectingIp;

  const realIp = c.req.header('x-real-ip')?.trim();
  if (realIp) return realIp;

  const forwardedFor = c.req.header('x-forwarded-for');
  if (forwardedFor) {
    const hops = forwardedFor.split(',');
    const lastHop = hops[hops.length - 1]?.trim();
    if (lastHop) return lastHop;
  }

  return '0.0.0.0';
}
