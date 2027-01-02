import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { Hono } from 'hono';
import { afterEach, expect, onTestFinished, test, vi } from 'vitest';
import { packAction } from '../src/actions/packAction.js';
import { cache } from '../src/domains/pack/utils/sharedInstance.js';
import { cloudflareGuardMiddleware } from '../src/middlewares/cloudflareGuard.js';
import { cloudLoggerMiddleware } from '../src/middlewares/cloudLogger.js';
import { logger } from '../src/utils/logger.js';

const repo = 'sample-group/sample-project';
// A short branch name must not damage the word "upstream" in Git's diagnostic.
const url = `https://example.invalid/${repo}/tree/up/sample-path`;
const azureUrl = "https://dev.azure.com/org/project/_git/repo?token=sample-secret#'https%3A";
const azureWithCredentials = new URL(azureUrl);
azureWithCredentials.username = 'user';
azureWithCredentials.password = 'sample-pass';
const app = new Hono().use(cloudLoggerMiddleware()).post('/api/pack', packAction);

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

async function requestPack(repository = url) {
  const query = `?repo=${encodeURIComponent(repository)}#sample-fragment`;
  const response = await app.request(`/api/pack${query}`, {
    method: 'POST',
    headers: { referer: `https://demo.invalid/en/${query}` },
    body: new URLSearchParams({ url: repository, format: 'plain' }),
  });
  const lines = gunzipSync(await response.arrayBuffer())
    .toString()
    .trim()
    .split('\n');
  return JSON.parse(lines[lines.length - 1]);
}

async function setupGit(diagnostic?: string) {
  const info = vi.spyOn(logger, 'info').mockReturnThis();
  const error = vi.spyOn(logger, 'error').mockReturnThis();
  const stderr = vi.spyOn(console, 'error').mockImplementation(() => {});
  const bin = await mkdtemp(join(tmpdir(), 'repomix-git-'));
  onTestFinished(() => rm(bin, { recursive: true, force: true }));
  const output = `remote: ${repo}\n    at sample-path:1:2\nfatal: ${diagnostic}\n`;
  const script = diagnostic
    ? `process.stderr.write(${JSON.stringify(output)}); process.exitCode = 128;`
    : "require('node:fs').writeFileSync(process.argv.at(-1) + '/README.md', 'offline fixture');";
  await writeFile(join(bin, 'git'), `#!/usr/bin/env node\n${script}\n`, { mode: 0o755 });
  vi.stubEnv('PATH', `${bin}${delimiter}${process.env.PATH}`);
  onTestFinished(() => {
    expect(JSON.stringify([info.mock.calls, error.mock.calls])).not.toMatch(
      /sample-|\bup\b|\?repo=|https?:\/\/example\.(invalid|com)/,
    );
  });
  return { info, error, stderr };
}

test('logs the host on success and cache hits while returning the full repository', async () => {
  const { info, stderr } = await setupGit();
  for (const cached of [false, true]) {
    expect((await requestPack()).data.metadata.repository).toBe(url);
    expect(info).toHaveBeenCalledWith(
      expect.objectContaining({ outcome: 'success', repoHost: 'example.invalid', cached }),
    );
  }
  for (const stage of ['started', 'completed']) {
    expect(info).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining(`Remote repository processing ${stage}`),
        repoHost: 'example.invalid',
      }),
    );
  }
  expect(info).toHaveBeenCalledWith(
    expect.objectContaining({
      httpRequest: expect.objectContaining({
        requestUrl: 'http://localhost/api/pack',
        referer: 'https://demo.invalid/en/',
      }),
    }),
  );
  expect(stderr).not.toHaveBeenCalled();
});

test.each([
  ["repository 'https://example.com/.git' not found", 'repository [redacted] not found', 'https://example.com'],
  ['repository o.git or o not found', 'repository [redacted] or [redacted] not found', 'https://example.com/o'],
  [`repository '${url}' not found`, 'repository [redacted] not found'],
  ['Remote branch up not found in upstream origin', 'Remote branch [redacted] not found in upstream origin'],
  [
    "Remote branch feature'private'tail not found",
    'Remote branch [redacted] not found',
    "https://example.invalid/owner/repo/tree/feature'private'tail",
  ],
  // Bitbucket's at parameter preserves slashes in the branch and its clone path starts with scm/.
  ...['feature/owner/repo/private', 'feature/scm/owner/repo/private'].map((branch) => [
    `Remote branch ${branch} not found`,
    'Remote branch [redacted] not found',
    `https://example.invalid/projects/owner/repos/repo?at=${branch}`,
  ]),
  [
    'Branch repo not found in owner/repo',
    'Branch [redacted] not found in [redacted]',
    'https://example.invalid/owner/repo/tree/repo',
  ],
  [
    'cannot reach https://example.invalid/owner/repo.git',
    'cannot reach [redacted]',
    'https://example.invalid/owner/repo/tree/https',
  ],
  [
    "unable to access 'https://dev.azure.com/org/project/_git/repo?token=sample-secret/': Could not resolve host: dev.azure.com",
    'unable to access [redacted]: Could not resolve host: dev.azure.com',
    azureUrl,
  ],
  [
    "unable to access 'https://dev.azure.com/org/project/_git/repo?token=sample-secret/': The requested URL returned error: 403",
    'unable to access [redacted]: The requested URL returned error: 403',
    azureWithCredentials.href,
  ],
  [
    "unable to access 'https://dev.azure.com/org/project/_git/repo?label='&token=sample-secret/': The requested URL returned error: 403",
    'unable to access [redacted]: The requested URL returned error: 403',
    "https://dev.azure.com/org/project/_git/repo?label='&token=sample-secret",
  ],
  [
    "unable to access 'https://host/o/r/': SSL: no alternative certificate subject name matches target host name 'host'",
    'unable to access [redacted]: SSL: no alternative certificate subject name matches target host name [redacted]',
  ],
  [`Authentication failed for "${url}"`, 'Authentication failed for [redacted]'],
  [`unable to access ${url}: Connection timed out`, 'unable to access [redacted] Connection timed out'],
  [
    `unable to access '${url}': Could not resolve host: example.invalid`,
    'unable to access [redacted]: Could not resolve host: example.invalid',
  ],
  [`TLS handshake failed for ${repo}.git`, 'TLS handshake failed for [redacted]'],
  [`The requested URL returned error: 503 for ${repo}`, 'The requested URL returned error: 503 for [redacted]'],
  [
    `unexpected response for http://example.invalid/${repo} 'sample-secret'`,
    'unexpected response for [redacted] [redacted]',
  ],
])('keeps the Git reason from %s', async (diagnostic, message, repository = url) => {
  const { error, stderr } = await setupGit(diagnostic);
  vi.spyOn(cache, 'get').mockResolvedValue(undefined);
  expect(await requestPack(repository)).toEqual({
    type: 'error',
    message: 'Failed to clone repository.\nThe repository may not be public or the URL may be invalid.',
  });
  expect(error).toHaveBeenCalledTimes(1);
  expect(error).toHaveBeenCalledWith(
    expect.objectContaining({
      outcome: 'pack_error',
      statusCode: 500,
      requestId: expect.any(String),
      durationMs: expect.any(Number),
      repoHost: new URL(repository).hostname,
      error: expect.objectContaining({ name: 'Error', code: 128, message, stack: expect.stringMatching(/^ {4}at /) }),
    }),
  );
  expect(stderr).not.toHaveBeenCalled();
});

test('retains the original exception and logs the message of an unexpected remote pack failure', async () => {
  const { error, stderr } = await setupGit();
  vi.spyOn(cache, 'get').mockResolvedValue(undefined);
  const failure = new Error('unexpected pack failure');
  vi.spyOn(cache, 'set').mockRejectedValueOnce(failure);
  expect((await requestPack()).type).toBe('error');
  expect(stderr).toHaveBeenCalledWith('Error in remote repository processing:', failure);
  expect(stderr.mock.calls[0][1].stack).toBe(failure.stack);
  expect(error).toHaveBeenCalledWith(
    expect.objectContaining({
      outcome: 'pack_error',
      error: { message: expect.stringContaining(failure.message), stack: expect.stringContaining(failure.message) },
    }),
  );
});

test('keeps scanner paths in request logs and origin guard warnings', async () => {
  const info = vi.spyOn(logger, 'info').mockReturnThis();
  const warn = vi.spyOn(logger, 'warn').mockReturnThis();
  const guard = cloudflareGuardMiddleware({ getSecret: () => 'fixture', isProduction: () => true });
  const path = '/wp-login.php';
  await app.request(path);
  await new Hono().use(guard).request(path);
  expect(info).toHaveBeenCalledWith(
    expect.objectContaining({
      message: 'GET /wp-login.php completed',
      httpRequest: expect.objectContaining({ requestUrl: 'http://localhost/wp-login.php' }),
    }),
  );
  expect(warn).toHaveBeenCalledWith(expect.objectContaining({ path }));
});
