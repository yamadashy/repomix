import pc from 'picocolors';
import type { RepomixConfigMerged } from '../../config/configSchema.js';
import { logger } from '../../shared/logger.js';
import { getProcessConcurrency, initTaskRunner } from '../../shared/processConcurrency.js';
import type { RepomixProgressCallback } from '../../shared/types.js';
import { type FileInclusionLevel, resolveFileLevel } from './fileLevelResolve.js';
import { type FileManipulator, getFileManipulator, removeEmptyLines } from './fileManipulate.js';
import type { ProcessedFile, RawFile } from './fileTypes.js';
import { truncateBase64Content } from './truncateBase64.js';
import type { FileProcessTask } from './workers/fileProcessWorker.js';

type GetFileManipulator = (filePath: string) => FileManipulator | null;

const BATCH_SIZE = 50;
const MAX_BATCH_CHARS = 1_000_000;

// JavaScriptCore (Bun) compiles the tree-sitter WASM separately in every worker, while V8
// shares the compiled code across threads. Each extra worker therefore pays a fixed JIT
// warm-up cost on Bun, so wall time behaves like `work / n + warmup * n`, which is minimized
// at n = sqrt(work / warmup). The divisor is fitted to measurements on macOS and Linux:
// ~400 files ran fastest with 3-4 workers, ~1,200 with 3-6 and ~8,200 with 9-11.
const BUN_COMPRESS_TASKS_PER_SQUARED_THREAD = 75;

// The JIT compiler threads need cores of their own. On Linux, once the workers occupy most
// of the cores they starve the compiler and stay in the slow WASM interpreter: 8 workers on
// 8 cores ran ~6x slower than 4. Half the cores was at or near the optimum on 3-18 cores.
// On 2 cores a second worker only pays off for large repositories (it was slower up to
// ~1,300 files and faster from ~2,000), which is where the square-root rule asks for 6+.
const BUN_COMPRESS_DUAL_CORE_SECOND_THREAD_MIN = 6;

// Parsing is expensive per file, so the default of 100 files per worker leaves small repositories
// waiting on one or two workers. Going past 6 workers gained almost nothing at this size.
const COMPRESS_FILES_PER_THREAD = 25;
const COMPRESS_MAX_THREAD_FLOOR = 6;

/**
 * Number of workers to allow at least when compressing, or undefined to use the default sizing.
 */
export const getFileProcessWorkerThreadFloor = (
  numOfCompressedFiles: number,
  isBun = Boolean(process.versions.bun),
  processConcurrency = getProcessConcurrency(),
): number | undefined => {
  // On Bun every extra worker compiles the WASM again, so few workers are faster there (see above).
  if (numOfCompressedFiles === 0 || isBun) {
    return undefined;
  }

  // Leave a core for the main thread and the other pools: on 2 cores a second worker made some repositories slower.
  return Math.min(
    COMPRESS_MAX_THREAD_FLOOR,
    processConcurrency - 1,
    Math.ceil(numOfCompressedFiles / COMPRESS_FILES_PER_THREAD),
  );
};

/**
 * Upper bound for the fileProcess worker pool, or undefined to use the default sizing.
 */
export const getFileProcessMaxWorkerThreads = (
  needsCompression: boolean,
  numOfTasks: number,
  isBun = Boolean(process.versions.bun),
  processConcurrency = getProcessConcurrency(),
): number | undefined => {
  // Comment removal is cheap enough that worker startup and messaging dominate.
  // Batching and the worker cap alone cut whole-run time by 8-14% on 2-4 Linux cores and 7% on VS Code on 18 cores.
  if (!needsCompression) {
    return Math.max(1, Math.min(4, Math.floor(processConcurrency / 2)));
  }

  if (!isBun) {
    return undefined;
  }

  const threadsForTasks = Math.ceil(Math.sqrt(numOfTasks / BUN_COMPRESS_TASKS_PER_SQUARED_THREAD));
  if (processConcurrency <= 2) {
    return threadsForTasks >= BUN_COMPRESS_DUAL_CORE_SECOND_THREAD_MIN ? Math.max(1, processConcurrency) : 1;
  }

  return Math.max(1, Math.min(threadsForTasks, Math.ceil(processConcurrency / 2)));
};

/**
 * Apply lightweight transforms on the main thread after worker processing.
 * All lightweight transforms are centralized here to avoid duplication with workers.
 *
 * Transform order: [removeComments → compress] (worker) → truncateBase64 → removeEmptyLines → trim → showLineNumbers
 * - showLineNumbers drops surrounding blank lines itself but labels each line with its source line number.
 * - removeEmptyLines runs after removeComments so that empty lines created by comment removal are cleaned up.
 */
export const applyLightweightTransforms = (
  files: ProcessedFile[],
  config: RepomixConfigMerged,
  progressCallback: RepomixProgressCallback,
  deps: { getFileManipulator: GetFileManipulator },
  // Optional precomputed inclusion levels keyed by file path. When provided,
  // the showLineNumbers guard reuses them instead of recomputing via
  // resolveFileLevel; callers without the map fall back to recomputing.
  fileLevels?: Map<string, FileInclusionLevel>,
): ProcessedFile[] => {
  const totalFiles = files.length;
  const results: ProcessedFile[] = Array.from({ length: totalFiles }) as ProcessedFile[];

  for (let i = 0; i < totalFiles; i++) {
    const file = files[i];
    let content = file.content;

    if (config.output.truncateBase64) {
      content = truncateBase64Content(content);
    }

    if (config.output.removeEmptyLines) {
      // Files without a comment manipulator still get their empty lines removed.
      const manipulator = deps.getFileManipulator(file.path);
      content = manipulator ? manipulator.removeEmptyLines(content) : removeEmptyLines(content);
    }

    // Line numbers are suppressed for compressed files (their content is
    // restructured signatures, not line-faithful source), matching the global
    // compress behavior on a per-file basis.
    const level = fileLevels?.get(file.path) ?? resolveFileLevel(file.path, config.output);
    if (config.output.showLineNumbers && level !== 'compress') {
      // Drop leading blank lines without trim() so the first line keeps its
      // indentation, and start numbering after them so line N stays labelled N.
      // A blank line holds only whitespace as trim() defines it (\s, CR included).
      const leadingBlankLines = content.match(/^(?:[^\S\n]*\n)*/)?.[0] ?? '';
      const body = content.slice(leadingBlankLines.length).trimEnd();
      const firstLineNumber = body === '' ? 1 : leadingBlankLines.split('\n').length;
      const lines = body.split('\n');
      const padding = (firstLineNumber + lines.length - 1).toString().length;
      const numberedLines = lines.map(
        (line, idx) => `${(firstLineNumber + idx).toString().padStart(padding)}: ${line}`,
      );
      content = numberedLines.join('\n');
    } else {
      content = content.trim();
    }

    results[i] = { path: file.path, content };

    if ((i + 1) % 50 === 0 || i === totalFiles - 1) {
      progressCallback(`Processing file... (${i + 1}/${totalFiles}) ${pc.dim(file.path)}`);
    }
  }

  return results;
};

/**
 * Process files through a two-phase pipeline:
 *
 * 1. Heavy transforms (worker threads, skipped when not needed):
 *    removeComments → compress
 *
 * 2. Lightweight transforms (main thread, always applied):
 *    truncateBase64 → removeEmptyLines → trim → showLineNumbers
 *
 * removeEmptyLines intentionally runs after removeComments so that
 * empty lines created by comment removal are cleaned up.
 */
export const processFiles = async (
  rawFiles: RawFile[],
  config: RepomixConfigMerged,
  progressCallback: RepomixProgressCallback,
  deps = {
    initTaskRunner,
    getFileManipulator,
  },
  signal?: AbortSignal,
): Promise<ProcessedFile[]> => {
  const startTime = process.hrtime.bigint();
  let files: ProcessedFile[];

  // Use each file's inclusion level, normally precomputed by the packager against
  // the per-root-relative path (the same basis include/ignore use) and threaded on
  // rawFile.level, falling back to resolving it from the path for callers that
  // build RawFiles directly. Files at the 'directory-only' level are dropped from
  // the content output entirely — their paths still appear in the directory
  // structure, which is built from the search results rather than from
  // processedFiles. The levels are cached by path and reused by
  // applyLightweightTransforms so the glob matching is not repeated.
  const fileLevels = new Map<string, FileInclusionLevel>();
  const leveledFiles = rawFiles.flatMap((rawFile) => {
    const level = rawFile.level ?? resolveFileLevel(rawFile.path, config.output);
    fileLevels.set(rawFile.path, level);
    return level !== 'directory-only' ? [{ rawFile, level }] : [];
  });

  // Only compress (tree-sitter) and removeComments (AST manipulation) justify worker thread overhead.
  // Compression can be requested globally or per-file via output.patterns, so check the resolved
  // levels rather than the global compress flag alone.
  const numOfCompressedFiles = leveledFiles.filter((entry) => entry.level === 'compress').length;
  const needsCompression = numOfCompressedFiles > 0;
  const useWorkers = needsCompression || config.output.removeComments;

  if (useWorkers) {
    // Phase 1: Heavy processing via workers (removeComments, compress)
    logger.trace(`Starting file processing for ${leveledFiles.length} files using worker pool`);

    const taskRunner = deps.initTaskRunner<FileProcessTask, ProcessedFile[]>({
      numOfTasks: leveledFiles.length,
      workerType: 'fileProcess',
      runtime: 'worker_threads',
      maxWorkerThreads: getFileProcessMaxWorkerThreads(needsCompression, leveledFiles.length),
      workerThreadFloor: getFileProcessWorkerThreadFloor(numOfCompressedFiles),
      signal,
    });

    try {
      // Parsing costs far more than sending a file. On 18 cores, compressing in batches of 50 was
      // 1-6% slower because the last large batch kept one worker busy while the others sat idle.
      const batchSize = needsCompression ? 1 : BATCH_SIZE;
      const batches: FileProcessTask[] = [];
      // Holding the results of many large files at once can exhaust the worker heap.
      let batch: FileProcessTask | undefined;
      let chars = 0;
      for (const file of leveledFiles) {
        const length = file.rawFile.content.length;
        if (!batch || batch.files.length === batchSize || chars + length > MAX_BATCH_CHARS) {
          batch = { files: [], config };
          batches.push(batch);
          chars = 0;
        }
        batch.files.push(file);
        chars += length;
      }

      let completedFiles = 0;
      const batchResults = await Promise.all(
        batches.map(async (batch) => {
          const results = await taskRunner.run(batch);
          completedFiles += batch.files.length;
          const lastPath = batch.files[batch.files.length - 1].rawFile.path;
          const message = `Processing file... (${completedFiles}/${leveledFiles.length})`;
          progressCallback(`${message} ${pc.dim(lastPath)}`);
          logger.trace(`${message} ${lastPath}`);
          return results;
        }),
      );
      files = batchResults.flat();
    } catch (error) {
      logger.error('Error during file processing:', error);
      throw error;
    } finally {
      await taskRunner.cleanup();
    }

    // Phase 2: Lightweight transforms (no progress - already reported by workers)
    files = applyLightweightTransforms(files, config, () => {}, deps, fileLevels);
  } else {
    // No heavy processing needed - apply lightweight transforms directly
    logger.trace(`Starting file processing for ${leveledFiles.length} files in main thread (lightweight mode)`);
    const inputFiles = leveledFiles.map(({ rawFile }) => ({ path: rawFile.path, content: rawFile.content }));
    files = applyLightweightTransforms(inputFiles, config, progressCallback, deps, fileLevels);
  }

  const endTime = process.hrtime.bigint();
  const duration = Number(endTime - startTime) / 1e6;
  logger.trace(`File processing completed in ${duration.toFixed(2)}ms`);

  return files;
};
