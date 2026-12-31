/**
 * Credential redaction for repository URLs.
 *
 * Remote URLs are routinely written with credentials inline
 * (`https://<token>@github.com/owner/repo.git`), especially in CI. Any such URL
 * that reaches console output, a trace log, or an error message persists the
 * credential in terminal scrollback, CI build logs, and log aggregation systems
 * (CWE-532), long after the command itself has finished.
 *
 * The helpers below accept either a bare URL or arbitrary text that embeds one:
 * git echoes the full command line back in its failure messages, so an error
 * from a failed clone carries the remote URL even though it is not a URL itself.
 */

const REDACTED = '***';

// Query parameters that carry a credential rather than a routing value.
const CREDENTIAL_QUERY_KEYS = [
  'access_token',
  'api_key',
  'apikey',
  'auth',
  'job_token',
  'password',
  'private_token',
  'pwd',
  'secret',
  'token',
];

// A hostname cannot exceed 253 characters (RFC 1035), so bounding the lookahead
// below costs nothing real. It has to be bounded: the userinfo repetition
// backtracks once per '@' in the token, and re-running an unbounded lookahead on
// each of those attempts is quadratic in the token length — which an untrusted
// caller (an MCP client passing `remote`) could use to stall the event loop.
const MAX_HOST = 256;

// The span from the start of the userinfo through the last '@' before the path
// begins, written as a repetition of `<chunk>@` rather than a greedy
// `[^/\s]*@`. Both find the same last '@', but the repetition is unambiguous —
// each iteration consumes exactly one '@' — so it cannot backtrack quadratically
// on a token containing many of them.
//
// Only '/' and whitespace terminate the search, deliberately not '?' or '#': a
// password containing either of those unencoded is malformed but still a real
// secret, and stopping early would leave it in the clear. The cost is that a
// path-less URL with an '@' inside its query gets over-redacted, which is a far
// better failure than printing a credential.
const USERINFO = '(?:[^@/\\s]*@)+';

// `scheme://userinfo@host`. All of the userinfo is replaced, not just the
// password half: the credential is often the username alone
// (`https://<token>@github.com/...`).
const SCHEME_USERINFO_PATTERN = new RegExp(`([a-z][a-z0-9+.-]{0,31}://)${USERINFO}`, 'gi');

// scp-style `user:password@host:path`, which carries no scheme. Redacted only
// when the userinfo contains a ':', so ordinary SSH remotes stay readable:
// in `git@github.com:owner/repo` the username is a fixed literal, never a secret,
// and authentication happens out of band via the SSH key. The trailing lookahead
// requires the `host:path` that every scp-style remote has, so unrelated text
// like `failed at 12:30@example.com` is left alone.
const SCP_USERINFO_PATTERN = new RegExp(`(^|\\s)[^/@\\s:]+:${USERINFO}(?=[^\\s:]{1,${MAX_HOST}}:)`, 'g');

// The i flag covers literal letters and hex digits, but T and t encode as
// different bytes (%54 and %74). Match either without rewriting the key.
const percentByte = (char: string): string => `%${char.charCodeAt(0).toString(16)}`;
const credentialKeyPattern = (key: string): string =>
  Array.from(key, (char) => {
    const forms = new Set([char, percentByte(char), percentByte(char.toUpperCase())]);
    return `(?:${[...forms].join('|')})`;
  }).join('');

// The value runs to the end of the parameter. Sub-delimiters such as ',' and '('
// are legal unencoded in a query value, so stopping at them would leave most of a
// credential in the clear. Redaction therefore absorbs any punctuation that
// closes the URL in a log line (a trailing quote, say) — losing a character of
// the surrounding message is the acceptable side of this trade.
const CREDENTIAL_QUERY_PATTERN = new RegExp(
  `([?&])(${CREDENTIAL_QUERY_KEYS.map(credentialKeyPattern).join('|')})=[^&#\\s]*`,
  'gi',
);

/**
 * Replaces credentials embedded in a URL with a placeholder.
 * Must be applied to every URL that reaches a logger or an error message.
 */
export const redactUrl = (value: string): string =>
  value
    .replace(SCHEME_USERINFO_PATTERN, `$1${REDACTED}@`)
    .replace(SCP_USERINFO_PATTERN, `$1${REDACTED}@`)
    .replace(CREDENTIAL_QUERY_PATTERN, `$1$2=${REDACTED}`);

// The startup list is a trust notice. Keep {file} and shell syntax visible,
// even when that leaves a credential containing shell characters in plain sight.
export const redactProcessorCommand = (command: string, platform: NodeJS.Platform = process.platform): string => {
  // Keep a leading & for later query parameters. cmd.exe also interprets
  // escapes (^) and variable expansions (%NAME% and !NAME!).
  // Keep %HH bytes together, but preserve %CD% unless its closing % starts another encoded byte.
  const pieces =
    platform === 'win32'
      ? /&?(?:[^\s&;|<>()${}`"'\\^!%]|%[\da-f]{2}(?=$|[^%]|%[\da-f]{2}))+/gi
      : /&?[^\s&;|<>()${}`"'\\]+/g;
  return command.replace(pieces, (piece) => {
    // The scp-style matcher mistakes the name and tag in img:tag@sha256:... for credentials.
    if (!piece.includes('://') && /^[^?&]*@sha(?:256|512):[0-9a-fA-F]+$/.test(piece)) {
      return piece;
    }
    const masked = redactUrl(piece);
    // The scp-style matcher can take a leading & for part of the username.
    return piece.startsWith('&') && !masked.startsWith('&') ? `&${masked}` : masked;
  });
};

/**
 * Extracts an error's message with any embedded credentials redacted.
 *
 * Node's `execFile` rejects with the full command line in `error.message`, so a
 * `git clone` against a credentialed remote leaks the credential to whoever
 * formats that message. Redacting at the point of formatting keeps the guarantee
 * from depending on which call site handles the failure.
 */
export const redactErrorMessage = (error: unknown): string =>
  redactUrl(error instanceof Error ? error.message : String(error));

/**
 * Returns a copy of CLI options or config with URL credentials redacted.
 *
 * Verbose runs dump the whole options object into the trace log, which would
 * otherwise print these verbatim no matter how carefully the individual call
 * sites redact. Typed structurally so this module stays independent of `cli/`.
 */
export const redactOptionsForLog = <
  T extends { remote?: string; skillSourceUrl?: string; input?: { processors?: { command: string }[] } },
>(
  options: T,
): T => {
  const redacted = { ...options };
  if (typeof redacted.remote === 'string') {
    redacted.remote = redactUrl(redacted.remote);
  }
  if (typeof redacted.skillSourceUrl === 'string') {
    redacted.skillSourceUrl = redactUrl(redacted.skillSourceUrl);
  }
  if (redacted.input?.processors) {
    const processors = redacted.input.processors.map((p) => ({ ...p, command: redactProcessorCommand(p.command) }));
    redacted.input = { ...redacted.input, processors };
  }
  return redacted;
};
