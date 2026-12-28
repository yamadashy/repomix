import path from 'node:path';
import { setImmediate } from 'node:timers/promises';
import pc from 'picocolors';
import type { RepomixConfigMerged } from '../../config/configSchema.js';
import { logger } from '../../shared/logger.js';
import type { RepomixProgressCallback } from '../../shared/types.js';
import {
  readRawFile as defaultReadRawFile,
  type FileReadResult,
  type FileSkipReason,
  type ReadFile,
  readFileAsync,
  readFileBlocking,
} from './fileRead.js';
import type { RawFile } from './fileTypes.js';

// Concurrency limit for parallel file reads on the main thread.
// 50 balances I/O throughput with FD/memory safety across different machines.
const FILE_COLLECT_CONCURRENCY = 50;

// Blocking reads run in slices of this length. Between slices the event loop gets a turn, which keeps
// the spinner and the git subprocesses moving. A single read that stalls (hung network mount, cloud
// placeholder file) cannot be interrupted, so callers that serve other requests must not opt in.
const BLOCKING_SLICE_MS = 10;

// A slice that got through fewer files than this (over 0.2ms per file) means that the storage is slow,
// such as a cold disk or a network drive. Waiting for several files at once is then the better choice.
const MIN_FILES_PER_SLICE = 50;

// How many files to read in parallel after a slow slice before trying blocking reads again.
const PARALLEL_BATCH_SIZE = 500;

export interface SkippedFileInfo {
  path: string;
  reason: FileSkipReason;
}

export interface FileCollectResults {
  rawFiles: RawFile[];
  skippedFiles: SkippedFileInfo[];
}

type FileTask = (index: number, readFile: ReadFile) => Promise<void>;

/** Call `task` for every index from `start` up to `end`, several at a time, with asynchronous reads. */
const runInParallel = async (start: number, end: number, task: FileTask): Promise<void> => {
  let nextIndex = start;

  const worker = async () => {
    while (nextIndex < end) {
      await task(nextIndex++, readFileAsync);
    }
  };

  await Promise.all(Array.from({ length: Math.min(FILE_COLLECT_CONCURRENCY, end - start) }, () => worker()));
};

/**
 * Call `task` for every index below `count`: one at a time with blocking reads while files arrive
 * quickly, and in parallel with asynchronous reads while they do not.
 */
const runAdaptively = async (count: number, task: FileTask): Promise<void> => {
  let nextIndex = 0;

  while (nextIndex < count) {
    const sliceStart = nextIndex;
    const sliceDeadline = performance.now() + BLOCKING_SLICE_MS;
    while (nextIndex < count && performance.now() < sliceDeadline) {
      await task(nextIndex++, readFileBlocking);
    }
    await setImmediate();

    if (nextIndex < count && nextIndex - sliceStart < MIN_FILES_PER_SLICE) {
      const batchEnd = Math.min(nextIndex + PARALLEL_BATCH_SIZE, count);
      await runInParallel(nextIndex, batchEnd, task);
      nextIndex = batchEnd;
    }
  }
};

export const collectFiles = async (
  filePaths: string[],
  rootDir: string,
  config: RepomixConfigMerged,
  progressCallback: RepomixProgressCallback = () => {},
  deps = {
    readRawFile: defaultReadRawFile,
  },
  blockingFileReads = false,
): Promise<FileCollectResults> => {
  const startTime = process.hrtime.bigint();
  logger.trace(`Starting file collection for ${filePaths.length} files`);

  let completedTasks = 0;
  const totalTasks = filePaths.length;
  const maxFileSize = config.input.maxFileSize;

  const results: { filePath: string; result: FileReadResult }[] = Array.from({ length: totalTasks });

  const collectFile: FileTask = async (index, readFile) => {
    const filePath = filePaths[index];
    const result = await deps.readRawFile(path.resolve(rootDir, filePath), maxFileSize, readFile);
    results[index] = { filePath, result };

    completedTasks++;
    progressCallback(`Collect file... (${completedTasks}/${totalTasks}) ${pc.dim(filePath)}`);
    logger.trace(`Collect files... (${completedTasks}/${totalTasks}) ${filePath}`);
  };

  if (blockingFileReads) {
    await runAdaptively(totalTasks, collectFile);
  } else {
    await runInParallel(0, totalTasks, collectFile);
  }

  const rawFiles: RawFile[] = [];
  const skippedFiles: SkippedFileInfo[] = [];

  for (const { filePath, result } of results) {
    if (result.content !== null) {
      rawFiles.push({ path: filePath, content: result.content });
    } else if (result.skippedReason) {
      skippedFiles.push({ path: filePath, reason: result.skippedReason });
    }
  }

  const endTime = process.hrtime.bigint();
  const duration = Number(endTime - startTime) / 1e6;
  logger.trace(`File collection completed in ${duration.toFixed(2)}ms`);

  return { rawFiles, skippedFiles };
};
