import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import * as zlib from 'node:zlib';
import { extract as tarExtract } from 'tar';
import { RepomixError } from '../../shared/errorHandle.js';
import { logger } from '../../shared/logger.js';
import { redactUrl } from '../../shared/urlRedact.js';
import { createArchiveEntryFilter } from './archiveEntryFilter.js';
import {
  buildGitHubArchiveUrl,
  buildGitHubMasterArchiveUrl,
  buildGitHubTagArchiveUrl,
  checkGitHubResponse,
} from './gitHubArchiveApi.js';
import type { GitHubRepoInfo } from './gitRemoteParse.js';

export interface ArchiveDownloadOptions {
  timeout?: number; // Download timeout in milliseconds (default: 30000)
  retries?: number; // Number of retry attempts (default: 3)
  signal?: AbortSignal; // Cancels the download; no retry or fallback URL is tried afterwards
}

export interface ArchiveDownloadProgress {
  downloaded: number;
  total: number | null;
  percentage: number | null;
}

export type ProgressCallback = (progress: ArchiveDownloadProgress) => void;

export interface ArchiveDownloadDeps {
  fetch: typeof globalThis.fetch;
  pipeline: typeof pipeline;
  Transform: typeof Transform;
  tarExtract: typeof tarExtract;
  createGunzip: typeof zlib.createGunzip;
  createArchiveEntryFilter: typeof createArchiveEntryFilter;
  // Clock used to throttle progress updates; defaults to Date.now
  now?: () => number;
}

const defaultDeps: ArchiveDownloadDeps = {
  fetch: globalThis.fetch,
  pipeline,
  Transform,
  tarExtract,
  createGunzip: zlib.createGunzip,
  createArchiveEntryFilter,
  now: Date.now,
};

/**
 * Downloads and extracts a GitHub repository archive using streaming tar.gz extraction
 */
export const downloadGitHubArchive = async (
  repoInfo: GitHubRepoInfo,
  targetDirectory: string,
  options: ArchiveDownloadOptions = {},
  onProgress?: ProgressCallback,
  deps: ArchiveDownloadDeps = defaultDeps,
): Promise<void> => {
  const { timeout = 30000, retries = 3, signal } = options;

  let lastError: Error | null = null;

  // Try downloading with multiple URL formats: main branch, master branch (fallback), then tag format
  const archiveUrls = [
    buildGitHubArchiveUrl(repoInfo),
    buildGitHubMasterArchiveUrl(repoInfo),
    buildGitHubTagArchiveUrl(repoInfo),
  ].filter(Boolean) as string[];

  for (const archiveUrl of archiveUrls) {
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        logger.trace(`Downloading GitHub archive from: ${redactUrl(archiveUrl)} (attempt ${attempt}/${retries})`);

        await downloadAndExtractArchive(archiveUrl, targetDirectory, timeout, signal, onProgress, deps);

        logger.trace('Successfully downloaded and extracted GitHub archive');
        return; // Success - exit early
      } catch (error) {
        signal?.throwIfAborted();
        lastError = error as Error;
        logger.trace(`Archive download attempt ${attempt} failed:`, lastError.message);

        // If it's a 404-like error and we have more URLs to try, don't retry this URL
        const isNotFoundError =
          lastError instanceof RepomixError &&
          (lastError.message.includes('not found') || lastError.message.includes('404'));
        if (isNotFoundError && archiveUrls.length > 1) {
          break;
        }

        // If it's the last attempt, don't wait
        if (attempt < retries) {
          const delay = Math.min(1000 * 2 ** (attempt - 1), 5000); // Exponential backoff, max 5s
          logger.trace(`Retrying in ${delay}ms...`);
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      }
    }
  }

  // If we get here, all attempts failed
  throw new RepomixError(
    `Failed to download GitHub archive after ${retries} attempts. ${lastError?.message || 'Unknown error'}`,
  );
};

/**
 * Downloads and extracts a tar.gz archive from a single URL using streaming pipeline.
 * The HTTP response is streamed through gunzip and tar extract directly to disk,
 * without writing a temporary archive file.
 */
const downloadAndExtractArchive = async (
  archiveUrl: string,
  targetDirectory: string,
  timeout: number,
  signal: AbortSignal | undefined,
  onProgress?: ProgressCallback,
  deps: ArchiveDownloadDeps = defaultDeps,
): Promise<void> => {
  const controller = new AbortController();
  const timeoutId = setTimeout(controller.abort.bind(controller), timeout);

  try {
    // Aborting the fetch also errors the response body, which tears down the
    // extraction pipeline below.
    const response = await deps.fetch(archiveUrl, {
      signal: signal ? AbortSignal.any([controller.signal, signal]) : controller.signal,
    });

    checkGitHubResponse(response);

    if (!response.body) {
      throw new RepomixError('No response body received');
    }

    const totalSize = response.headers.get('content-length');
    const total = totalSize ? Number.parseInt(totalSize, 10) : null;
    let downloaded = 0;
    let lastProgressUpdate = 0;
    const now = deps.now ?? Date.now;

    const nodeStream = Readable.fromWeb(response.body as import('node:stream/web').ReadableStream);

    // Transform stream for progress tracking
    const progressStream = new deps.Transform({
      transform(chunk, _encoding, callback) {
        downloaded += chunk.length;

        // Update progress at most every 100ms to avoid too frequent updates
        const currentTime = now();
        if (onProgress && currentTime - lastProgressUpdate > 100) {
          lastProgressUpdate = currentTime;
          onProgress({
            downloaded,
            total,
            percentage: total ? Math.round((downloaded / total) * 100) : null,
          });
        }

        callback(null, chunk);
      },
      flush(callback) {
        if (onProgress) {
          onProgress({
            downloaded,
            total,
            percentage: total ? 100 : null,
          });
        }
        callback();
      },
    });

    // Stream: HTTP response -> progress tracking -> gunzip -> tar extract to disk
    // strip: 1 removes the top-level "repo-branch/" directory from archive paths
    // filter: skips binary files (e.g. images, fonts, executables) to avoid unnecessary disk I/O
    // tar v8's extract() is not a writable stream: it reads the gunzipped chunks from `input`
    // (any async iterable) and resolves once every entry is written, so it is the pipeline's
    // destination function.
    const entryFilter = deps.createArchiveEntryFilter();
    const extractToDisk = async (source: AsyncIterable<Uint8Array>): Promise<void> => {
      await deps.tarExtract({
        cwd: targetDirectory,
        strip: 1,
        filter: (entryPath: string) => entryFilter(entryPath),
        input: source,
      });
    };
    const gunzipStream = deps.createGunzip();

    try {
      // Once the body is fully read, aborting the fetch no longer reaches the buffered
      // chunks, so the caller's signal is also given to the pipeline. The download
      // timeout is not, to keep extraction of an already downloaded archive unbounded.
      if (signal) {
        await deps.pipeline(nodeStream, progressStream, gunzipStream, extractToDisk, { signal });
      } else {
        await deps.pipeline(nodeStream, progressStream, gunzipStream, extractToDisk);
      }
    } finally {
      // Explicitly destroy streams to release handles.
      // Bun's pipeline() may not fully clean up, causing subsequent worker_threads to hang.
      nodeStream.destroy();
      progressStream.destroy();
      gunzipStream.destroy();
    }
  } finally {
    clearTimeout(timeoutId);
  }
};

/**
 * Checks if archive download is supported for the given repository info
 */
export const isArchiveDownloadSupported = (_repoInfo: GitHubRepoInfo): boolean => {
  // Archive download is supported for all GitHub repositories
  // In the future, we might add conditions here (e.g., size limits, private repos)
  return true;
};
