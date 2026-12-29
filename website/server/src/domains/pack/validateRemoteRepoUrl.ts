import { lookup as dnsLookup } from 'node:dns/promises';
import { BlockList, isIP } from 'node:net';
import { AppError } from '../../utils/errorHandler.js';

/**
 * SSRF / LFI hardening for the website server's remote-repo clone path.
 *
 * The public `/api/pack` endpoint clones a user-supplied repository URL with
 * `git clone`. `git-url-parse` (used by `parseRemoteValue`) only validates the
 * `owner/repo` shape, not the protocol or host, so on its own it accepts
 * `file://` (local filesystem read) and `http(s)://` to internal addresses
 * (SSRF against cloud metadata, Docker/internal services). Unlike the CLI, the
 * website only ever needs to clone *public* repositories over HTTPS, so we
 * enforce a strict allowlist here, immediately before the git invocation.
 *
 * See GHSA-mr87-43mh-8c3p (file:// LFI, issue #1704) and
 * GHSA-qv5g-86jf-gc7v (http:// SSRF, issue #1703).
 */

const REJECT_MESSAGE = 'Invalid repository URL. Only public https:// repository URLs are allowed.';

// Injected so tests can drive the DNS-resolution branch deterministically.
type LookupAllFn = (hostname: string, options: { all: true }) => Promise<Array<{ address: string; family: number }>>;

export interface ValidateUrlDeps {
  lookup: LookupAllFn;
}

const defaultDeps: ValidateUrlDeps = {
  lookup: (hostname, options) => dnsLookup(hostname, options),
};

// Private, loopback, link-local, and IANA special-purpose ranges that must
// never be reachable from the pack endpoint.
//
// `net.BlockList` matches on the parsed address bytes rather than the string,
// so non-canonical spellings collapse onto the same rule: expanded IPv6
// (`0:0:0:0:0:0:0:1`) and IPv4-mapped addresses in either dotted or hex form
// (`::ffff:127.0.0.1` / `::ffff:7f00:1`) all hit the matching entry. Hand-rolled
// string checks miss those forms — and `new URL()` canonicalizes IPv4-mapped
// literals to the hex form, so the bypass is reachable in practice.
const buildBlockedRanges = (): BlockList => {
  const list = new BlockList();

  const blockedIpv4Ranges = [
    ['0.0.0.0', 8], // "this" network / unspecified
    ['10.0.0.0', 8], // RFC 1918 private
    ['100.64.0.0', 10], // CGNAT
    ['127.0.0.0', 8], // loopback
    ['169.254.0.0', 16], // link-local (incl. 169.254.169.254 cloud metadata)
    ['172.16.0.0', 12], // RFC 1918 private (incl. Docker default bridge)
    ['192.0.0.0', 24], // IETF protocol assignments
    ['192.0.2.0', 24], // TEST-NET-1
    ['192.168.0.0', 16], // RFC 1918 private
    ['198.18.0.0', 15], // benchmarking
    ['198.51.100.0', 24], // TEST-NET-2
    ['203.0.113.0', 24], // TEST-NET-3
    ['224.0.0.0', 4], // multicast
    ['240.0.0.0', 4], // reserved, including 255.255.255.255 (broadcast)
  ] as const;

  for (const [ip, prefix] of blockedIpv4Ranges) {
    list.addSubnet(ip, prefix, 'ipv4');
    list.addSubnet(`64:ff9b::${ip}`, 96 + prefix, 'ipv6'); // NAT64 (RFC 6052)
    list.addSubnet(`::ffff:0:${ip}`, 96 + prefix, 'ipv6'); // IPv4-translated
    list.addSubnet(`::${ip}`, 96 + prefix, 'ipv6'); // IPv4-compatible

    // 6to4 puts the IPv4 bits immediately after 2002::/16.
    const hex = Buffer.from(ip.split('.').map(Number)).toString('hex');
    list.addSubnet(`2002:${hex.slice(0, 4)}:${hex.slice(4)}::`, 16 + prefix, 'ipv6');
  }

  // IPv6
  list.addAddress('::', 'ipv6'); // unspecified
  list.addAddress('::1', 'ipv6'); // loopback
  list.addSubnet('fc00::', 7, 'ipv6'); // unique local address
  list.addSubnet('fe80::', 10, 'ipv6'); // link-local
  list.addSubnet('fec0::', 10, 'ipv6'); // site-local (deprecated but still resolvable)
  list.addSubnet('ff00::', 8, 'ipv6'); // multicast

  return list;
};

const blockedRanges = buildBlockedRanges();

/**
 * Returns true if the given IP literal points at a private, loopback,
 * link-local, or otherwise reserved address that the server must not clone.
 */
export const isBlockedIpAddress = (ip: string): boolean => {
  const family = isIP(ip);
  if (family === 4) {
    return blockedRanges.check(ip, 'ipv4');
  }
  if (family === 6) {
    // BlockList maps IPv4-mapped IPv6 addresses onto the IPv4 rules above.
    return blockedRanges.check(ip, 'ipv6');
  }
  return false;
};

const isBlockedHostname = (hostname: string): boolean => {
  const host = hostname.toLowerCase().replace(/\.$/, ''); // drop trailing FQDN dot
  return (
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host === 'metadata.google.internal' ||
    host.endsWith('.internal')
  );
};

/**
 * Rejects any repository URL that is not a public https:// URL.
 *
 * @throws {AppError} 400 for non-https protocols, or hosts resolving to
 *   private/reserved addresses.
 */
export const assertPublicHttpsRepoUrl = async (repoUrl: string, deps: ValidateUrlDeps = defaultDeps): Promise<void> => {
  let url: URL;
  try {
    url = new URL(repoUrl);
  } catch {
    // Non-URL forms reach here (e.g. SSH `git@host:owner/repo`). The website
    // only clones public HTTPS repos, so anything unparsable is rejected.
    throw new AppError(REJECT_MESSAGE, 400);
  }

  // Blocks file:// (LFI), http://, ssh://, git://, ftp:// (SSRF).
  if (url.protocol !== 'https:') {
    throw new AppError(REJECT_MESSAGE, 400);
  }

  // `url.hostname` keeps brackets around IPv6 literals; strip them for matching.
  const hostname = url.hostname.replace(/^\[/, '').replace(/\]$/, '');

  if (isBlockedHostname(hostname)) {
    throw new AppError(REJECT_MESSAGE, 400);
  }

  if (isIP(hostname)) {
    if (isBlockedIpAddress(hostname)) {
      throw new AppError(REJECT_MESSAGE, 400);
    }
    return;
  }

  // For DNS names, resolve and reject if the target points at a private or
  // reserved address. This catches metadata hostname aliases, DNS rebinding to
  // internal ranges, and decimal/octal IP obfuscation the resolver expands.
  // A lookup failure is not treated as blocked: an unresolvable host simply
  // won't clone, so there is no SSRF value, and we avoid rejecting legitimate
  // repositories on transient DNS errors. (A rebind after this check but before
  // git resolves is a residual TOCTOU risk; the protocol allowlist and literal
  // checks above remain the primary defense.)
  try {
    const addresses = await deps.lookup(hostname, { all: true });
    if (addresses.some(({ address }) => isBlockedIpAddress(address))) {
      throw new AppError(REJECT_MESSAGE, 400);
    }
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    // DNS resolution failed — leave it to git clone, which will error out.
  }
};
