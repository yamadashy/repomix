import { type ExecException, execFile } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import { promisify } from 'node:util';
import type { PackOptions, PackProgressCallback, PackResult, ProcessPackResult } from '../../types.js';
import { AppError } from '../../utils/errorHandler.js';
import { logMemoryUsage } from '../../utils/logger.js';
import { parseRemoteValue, runDefaultAction } from './repomix.js';
import { generateCacheKey } from './utils/cache.js';
import {
  cleanupOutputFile,
  cleanupTempDirectory,
  copyOutputToCurrentDirectory,
  createTempDirectory,
} from './utils/fileUtils.js';
import { cache } from './utils/sharedInstance.js';
import { buildUntrustedPackCliOptions } from './utils/untrustedPackOptions.js';
import { assertPublicHttpsRepoUrl } from './validateRemoteRepoUrl.js';

const execFileAsync = promisify(execFile);

// Git can repeat the URL, repository path or branch in its diagnostic.
function cloneLogMessage(error: ExecException, repoUrl: string, branch?: string): string {
  const fatal = error.stderr?.toString().match(/^fatal: (.+)$/m)?.[1];
  if (!fatal) return error.killed ? 'timed out' : 'git clone failed';

  // Git can omit credentials. Mask the URL it printed before a branch can split it and expose the query.
  let message = fatal.replace(/'https?:\/\/[^']*'|"https?:\/\/[^"]*"|https?:\/\/\S+/gi, '[redacted]');
  const path = new URL(repoUrl).pathname.slice(1).replace(/\.git$/, '');
  // A branch can contain the repository path or a quoted fragment.
  const values = [path && `${path}.git`, path, branch ?? ''].sort((a, b) => b.length - a.length);
  for (const value of values) {
    if (!value) continue;
    const literal = value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    message = message.replace(new RegExp(`(?<!\\w)${literal}(?!\\w)`, 'g'), '[redacted]');
  }
  return message.replace(/'[^']*'|"[^"]*"/g, '[redacted]').slice(0, 500);
}

async function cloneRepository(repoUrl: string, destPath: string, branch?: string): Promise<void> {
  // `assertPublicHttpsRepoUrl` only validates the URL the user supplied. Without
  // the config below, git would still follow an HTTP 3xx from that (public,
  // allowed) host to an internal one — e.g. a public https repo redirecting to
  // `http://169.254.169.254/…` — re-introducing the SSRF after the check passed.
  // Disallow redirects entirely, and pin the transport to https so a redirect
  // cannot switch protocol to file:// / ext:: either.
  const hardeningConfig = [
    '-c',
    'http.followRedirects=false',
    '-c',
    'protocol.allow=never',
    '-c',
    'protocol.https.allow=always',
  ];
  const args = [...hardeningConfig, 'clone', '--depth', '1', '--single-branch'];
  if (branch) {
    args.push('--branch', branch);
  }
  args.push('--', repoUrl, destPath);

  try {
    await execFileAsync('git', args, { timeout: 60_000, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } });
  } catch (error) {
    throw new AppError(
      'Failed to clone repository.\nThe repository may not be public or the URL may be invalid.',
      500,
      {
        cause: error,
        logMessage: cloneLogMessage(error as ExecException, repoUrl, branch),
      },
    );
  }
}

export async function processRemoteRepo(
  repoUrl: string,
  format: string,
  options: PackOptions,
  onProgress?: PackProgressCallback,
  deps = { cloneRepository },
): Promise<ProcessPackResult> {
  if (!repoUrl) {
    throw new AppError('Repository URL is required for remote processing', 400);
  }

  // Generate cache key
  const cacheKey = generateCacheKey(repoUrl, format, options, 'url');

  // Check if the result is already cached
  await onProgress?.('cache-check');
  const cachedResult = await cache.get(cacheKey);
  if (cachedResult) {
    return { result: cachedResult, cached: true };
  }

  // Clone the repository
  await onProgress?.('cloning');
  const parsed = parseRemoteValue(repoUrl);
  // Enforce a public-https-only allowlist before invoking git. `parseRemoteValue`
  // only checks the owner/repo shape, so without this a user could pass
  // file:// (local file read) or http(s):// to an internal host (SSRF).
  await assertPublicHttpsRepoUrl(parsed.repoUrl);
  const repoHost = new URL(parsed.repoUrl).hostname;
  const tempDirPath = await createTempDirectory();
  const outputFilePath = `repomix-output-${randomUUID()}.txt`;

  // CLI options for runDefaultAction (no 'remote' needed since we clone ourselves).
  // The clone is untrusted, same as an uploaded archive in processZipFile.ts.
  const cliOptions = buildUntrustedPackCliOptions({ outputFilePath, format, options, securityCheck: false });

  try {
    // Log memory usage before processing
    logMemoryUsage('Remote repository processing started', {
      repoHost,
      format,
    });

    // Clone the repository to temp directory
    await deps.cloneRepository(parsed.repoUrl, tempDirPath, parsed.remoteBranch);

    // Process the cloned repository
    await onProgress?.('processing');
    const packProgressCallback = (message: string) => {
      return onProgress?.('processing', message);
    };
    const result = await runDefaultAction([tempDirPath], tempDirPath, cliOptions, packProgressCallback);
    await copyOutputToCurrentDirectory(tempDirPath, process.cwd(), result.config.output.filePath);
    const { packResult } = result;

    // Read the generated file
    const content = await fs.readFile(outputFilePath, 'utf-8');

    // Create pack result
    const packResultData: PackResult = {
      content,
      format,
      metadata: {
        repository: repoUrl,
        timestamp: new Date().toISOString(),
        summary: {
          totalFiles: packResult.totalFiles,
          totalCharacters: packResult.totalCharacters,
          totalTokens: packResult.totalTokens,
        },
        topFiles: Object.entries(packResult.fileCharCounts)
          .map(([path, charCount]) => ({
            path,
            charCount: charCount as number,
            tokenCount: packResult.fileTokenCounts[path] || 0,
          }))
          .sort((a, b) => b.tokenCount - a.tokenCount)
          .slice(0, cliOptions.topFilesLen),
        allFiles: Object.entries(packResult.fileCharCounts)
          .map(([path, charCount]) => ({
            path,
            charCount: charCount as number,
            selected: true,
          }))
          .sort((a, b) => b.charCount - a.charCount),
      },
    };

    // Save the result to cache
    await cache.set(cacheKey, packResultData);

    // Log memory usage after processing
    logMemoryUsage('Remote repository processing completed', {
      repoHost,
      totalFiles: packResult.totalFiles,
      totalCharacters: packResult.totalCharacters,
      totalTokens: packResult.totalTokens,
    });

    return { result: packResultData, cached: false };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Error in remote repository processing:', error);
    if (error instanceof Error) {
      throw new AppError(
        `Remote repository processing failed.\nThe repository may not be public or there may be an issue with Repomix.\n\n${error.message}`,
        500,
      );
    }
    throw new AppError(
      'Remote repository processing failed.\nThe repository may not be public or there may be an issue with Repomix.',
      500,
    );
  } finally {
    await cleanupTempDirectory(tempDirPath);
    await cleanupOutputFile(outputFilePath);
  }
}
