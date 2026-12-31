import type { RepomixConfigMerged } from '../../config/configSchema.js';
import { logger } from '../../shared/logger.js';
import { getWorkerThreadCount, initTaskRunner } from '../../shared/processConcurrency.js';
import type { WrappedProgressCallback } from '../../shared/progressCallback.js';
import type { ProcessedFile } from '../file/fileTypes.js';
import type { GitDiffResult } from '../git/gitDiffHandle.js';
import type { GitLogResult } from '../git/gitLogHandle.js';
import { buildSplitOutputFilePath } from '../output/outputSplit.js';
import { calculateFileMetrics } from './calculateFileMetrics.js';
import { calculateGitDiffMetrics } from './calculateGitDiffMetrics.js';
import { calculateGitLogMetrics } from './calculateGitLogMetrics.js';
import { calculateOutputMetrics } from './calculateOutputMetrics.js';
import { type MetricsTaskRunner, runTokenCount } from './metricsWorkerRunner.js';
import type { TokenEncoding } from './TokenCounter.js';
import {
  contentCacheKey,
  getCached,
  setCached,
  tokenCountCacheFileExistsSync,
  tokenCountCacheSeenMarkerExistsSync,
} from './tokenCountCache.js';
import type { MetricsWorkerResult, MetricsWorkerTask } from './workers/calculateMetricsWorker.js';

export interface CalculateMetricsResult {
  totalFiles: number;
  totalCharacters: number;
  totalTokens: number;
  fileCharCounts: Record<string, number>;
  fileTokenCounts: Record<string, number>;
  gitDiffTokenCount: number;
  gitLogTokenCount: number;
}

export interface MetricsTaskRunnerWithWarmup {
  taskRunner: MetricsTaskRunner;
  warmupPromise: Promise<unknown>;
}

// Floor on how many metrics workers are warmed when the on-disk token-count
// cache file is present (the "warm-likely" path). On a fully warm run
// `calculateFileMetrics` serves every per-file count from the cache and
// dispatches zero worker tasks; only git diff / git log tokenization need
// the pool, which is 2-3 small dispatches that one warmed worker handles
// in well under a millisecond. Anything beyond this floor would pay a
// wasted ~225ms gpt-tokenizer BPE parse for no real work.
const METRICS_WARM_LIKELY_PREWARM = 1;

// Tokenizing creates mostly short-lived garbage, and V8 lets the young generation of every
// worker grow with it, up to 96 MB on 64-bit Node.js 26. With one worker per core that adds up
// to hundreds of megabytes, while a small young generation costs almost no extra time.
const METRICS_MAX_YOUNG_GENERATION_MB = 8;

/**
 * Create a metrics task runner and warm up a bounded number of worker threads
 * by triggering gpt-tokenizer initialization in parallel. The warm-up
 * overlaps the rest of the pack pipeline so the BPE table parse does not
 * land on the critical path before `calculateMetrics`.
 *
 * Pool capacity (`maxWorkerThreads`) is unchanged from the previous behavior:
 * `numOfTasks` flows through to Tinypool's standard `min(cpu, ceil(N/100))`
 * sizing. The new piece is the *eager warm-up count*:
 *
 *   - When THIS repo (identified by `rootDirs`) has populated the shared
 *     token-count cache before — i.e. both the global cache file AND the
 *     per-repo seen marker exist — the run is almost certainly "warm":
 *     per-file token counts will hit the cache and the only metrics
 *     workload left is a handful of git diff / log tokenizations. Warm
 *     a single worker for those and let any genuine miss spawn extra
 *     workers lazily on demand. This saves up to (maxThreads − 1) wasted
 *     ~225ms BPE parses per pack on high-vCPU hosts.
 *
 *   - Otherwise (global cache missing, OR cache present but THIS repo's
 *     marker missing — typical for first-pack-of-this-repo and for
 *     `--remote` whose temp dir path is unique each run), treat the run
 *     as "cold" and warm the full `maxThreads` workers in parallel
 *     exactly as before, so the BPE parses overlap collect/security/
 *     process instead of landing on the metrics critical path.
 *
 * The probe is two `existsSync` calls (sub-ms total). It is a best-effort
 * warm/cold predictor, not a correctness signal — a stale marker (entries
 * since FIFO-evicted) simply falls back to lazy worker spawn for the
 * misses, bounded by one BPE init per spawned worker.
 */
export const createMetricsTaskRunner = (
  rootDirs: ReadonlyArray<string>,
  numOfTasks: number,
  encoding: TokenEncoding,
  signal?: AbortSignal,
  deps = {
    initTaskRunner,
  },
): MetricsTaskRunnerWithWarmup => {
  const taskRunner = deps.initTaskRunner<MetricsWorkerTask, MetricsWorkerResult>({
    numOfTasks,
    workerType: 'calculateMetrics',
    runtime: 'worker_threads',
    maxYoungGenerationSizeMb: METRICS_MAX_YOUNG_GENERATION_MB,
    signal,
  });

  const { maxThreads } = getWorkerThreadCount(numOfTasks);
  const cacheWarmLikely = tokenCountCacheFileExistsSync() && tokenCountCacheSeenMarkerExistsSync(rootDirs);
  const prewarmCount = cacheWarmLikely ? Math.min(maxThreads, METRICS_WARM_LIKELY_PREWARM) : maxThreads;

  const warmupPromise = Promise.all(
    Array.from({ length: prewarmCount }, () => taskRunner.run({ content: '', encoding }).catch(() => 0)),
  );

  return { taskRunner, warmupPromise };
};

const defaultDeps = {
  calculateFileMetrics,
  calculateOutputMetrics,
  calculateGitDiffMetrics,
  calculateGitLogMetrics,
  initTaskRunner,
  taskRunner: undefined as MetricsTaskRunner | undefined,
};

/** One output, one output in pieces to concatenate, or the parts of a split output. */
export type OutputForMetrics = string | string[] | { pieces: string[] };

/**
 * Extract the "wrapper" portion of a generated output: the output minus every file's content.
 * Returns `null` if any file's content cannot be located in the output (e.g., the template
 * escaped it, the output was split, or the processedFiles order does not match the output order).
 *
 * Assumes `processedFilesInOutputOrder` lists files in the same order they appear in the output,
 * and removes what `output.indexOf(content, cursor)` finds in the joined output.
 */
export const extractOutputWrapper = (
  pieces: ReadonlyArray<string>,
  processedFilesInOutputOrder: ReadonlyArray<ProcessedFile>,
): string | null => {
  const wrapperSegments: string[] = [];
  let next = 0;
  let rest = ''; // the text between the previous content and pieces[next]
  for (const { content } of processedFilesInOutputOrder) {
    // Empty file contents produce no occurrence in the output, so skip them
    // (their contribution to sum-of-file-tokens is zero anyway).
    if (content.length === 0) continue;

    let index = rest.indexOf(content);
    while (index === -1) {
      if (next === pieces.length) return null;
      // Usually the content is the next piece. Take it without copying it, unless it already
      // starts in `rest`, which the first 64 characters can rule out.
      const start = content.slice(0, 64);
      if (pieces[next] === content && !(rest + start.slice(0, -1)).includes(start)) {
        index = rest.length;
        next++;
        break;
      }

      const position = pieces.indexOf(content, next);
      const end = position === -1 ? pieces.length : Math.max(position, next + 1);
      rest += pieces.slice(next, end).join('');
      next = end;
      index = rest.indexOf(content);
    }
    wrapperSegments.push(rest.slice(0, index));
    rest = rest.slice(index + content.length);
  }
  wrapperSegments.push(rest, pieces.slice(next).join(''));
  return wrapperSegments.join('');
};

export const canUseFastOutputTokenPath = (config: RepomixConfigMerged): boolean => {
  if (config.output.splitOutput !== undefined) return false;
  if (config.output.parsableStyle) return false;
  const style = config.output.style;
  return style === 'xml' || style === 'markdown' || style === 'plain';
};

export const calculateMetrics = async (
  processedFiles: ProcessedFile[],
  outputPromise: Promise<OutputForMetrics>,
  progressCallback: WrappedProgressCallback,
  config: RepomixConfigMerged,
  gitDiffResult: GitDiffResult | undefined,
  gitLogResult: GitLogResult | undefined,
  overrideDeps: Partial<typeof defaultDeps> = {},
  // Only applies to the pool created here; an injected taskRunner carries its own.
  poolSignal?: AbortSignal,
): Promise<CalculateMetricsResult> => {
  const deps = { ...defaultDeps, ...overrideDeps };
  const signal = deps.taskRunner ? undefined : poolSignal;
  if (signal?.aborted) {
    // Output generation may already be in flight even though we won't await it.
    outputPromise.catch(() => {});
    throw signal.reason;
  }

  progressCallback('Calculating metrics...');

  // Initialize a single task runner for all metrics calculations
  const taskRunner =
    deps.taskRunner ??
    deps.initTaskRunner<MetricsWorkerTask, MetricsWorkerResult>({
      numOfTasks: processedFiles.length,
      workerType: 'calculateMetrics',
      runtime: 'worker_threads',
      maxYoungGenerationSizeMb: METRICS_MAX_YOUNG_GENERATION_MB,
      signal,
    });
  const workerDeps = { taskRunner, signal };

  try {
    const metricsTargetPaths = processedFiles.map((file) => file.path);

    // Start output-independent metrics immediately so they can overlap with output generation
    // when output is passed as a promise
    const fileMetricsPromise = deps.calculateFileMetrics(
      processedFiles,
      metricsTargetPaths,
      config.tokenCount.encoding,
      progressCallback,
      workerDeps,
    );
    const gitDiffMetricsPromise = deps.calculateGitDiffMetrics(config, gitDiffResult, workerDeps);
    const gitLogMetricsPromise = deps.calculateGitLogMetrics(config, gitLogResult, workerDeps);

    // Prevent unhandled rejections if `await outputPromise` throws before Promise.all
    fileMetricsPromise.catch(() => {});
    gitDiffMetricsPromise.catch(() => {});
    gitLogMetricsPromise.catch(() => {});

    // Await the output (waits for output generation to complete)
    const resolvedOutput = await outputPromise;
    signal?.throwIfAborted();
    const outputParts =
      typeof resolvedOutput === 'string'
        ? [[resolvedOutput]]
        : 'pieces' in resolvedOutput
          ? [resolvedOutput.pieces]
          : resolvedOutput.map((part) => [part]);

    // Fast path: reuse per-file token counts plus a single cheap tokenization of
    // the output "wrapper" (output minus file contents) instead of re-tokenizing
    // the full ~4 MB output in 200 KB chunks. Falls back to calculateOutputMetrics
    // for JSON/parsable-XML/split output where indexOf can't find verbatim content.
    const singleOutput = canUseFastOutputTokenPath(config) && outputParts.length === 1 ? outputParts[0] : null;
    const outputWrapper = singleOutput !== null ? extractOutputWrapper(singleOutput, processedFiles) : null;
    if (singleOutput !== null && outputWrapper === null) {
      logger.trace('Fast-path unavailable, falling back to full output tokenization');
    }

    const outputMetricsPromise: Promise<number[]> =
      outputWrapper !== null
        ? (async () => {
            // Dispatch wrapper tokenization immediately — a worker may already be
            // idle while file metrics batches still occupy the other workers.
            // The wrapper string is byte-stable across runs whenever the file
            // set, headers, instructions, and template format are unchanged, so
            // we reuse the same content-addressed disk cache as per-file token
            // counts. Any change to the wrapper automatically misses.
            const wrapperCacheKey = contentCacheKey(config.tokenCount.encoding, outputWrapper);
            const cachedWrapperTokens = getCached(wrapperCacheKey);
            const wrapperTokensPromise =
              cachedWrapperTokens !== undefined
                ? Promise.resolve(cachedWrapperTokens)
                : runTokenCount(taskRunner, {
                    content: outputWrapper,
                    encoding: config.tokenCount.encoding,
                  }).then((tokens) => {
                    setCached(wrapperCacheKey, tokens);
                    return tokens;
                  });
            const [allFileMetrics, wrapperTokens] = await Promise.all([fileMetricsPromise, wrapperTokensPromise]);
            const fileTokensSum = allFileMetrics.reduce((sum, f) => sum + f.tokenCount, 0);
            logger.trace(
              `Fast-path output tokens: files=${fileTokensSum}, wrapper=${wrapperTokens} (${outputWrapper.length} chars)`,
            );
            return [fileTokensSum + wrapperTokens];
          })()
        : Promise.all(
            outputParts.map((part, index) => {
              const partPath =
                outputParts.length > 1
                  ? buildSplitOutputFilePath(config.output.filePath, index + 1)
                  : config.output.filePath;
              return deps.calculateOutputMetrics(part.join(''), config.tokenCount.encoding, partPath, workerDeps);
            }),
          );

    const [fileMetrics, outputTokenCounts, gitDiffTokenCount, gitLogTokenCount] = await Promise.all([
      fileMetricsPromise,
      outputMetricsPromise,
      gitDiffMetricsPromise,
      gitLogMetricsPromise,
    ]);

    const totalTokens = outputTokenCounts.reduce((sum, count) => sum + count, 0);
    const totalFiles = processedFiles.length;
    const totalCharacters = outputParts.flat().reduce((sum, piece) => sum + piece.length, 0);

    // Build character counts for all files
    // Null prototype: a plain object drops a file named `__proto__` on assignment.
    const fileCharCounts: Record<string, number> = Object.create(null);
    for (const file of processedFiles) {
      fileCharCounts[file.path] = file.content.length;
    }

    // Build per-file token counts
    const fileTokenCounts: Record<string, number> = Object.create(null);
    for (const file of fileMetrics) {
      fileTokenCounts[file.path] = file.tokenCount;
    }

    return {
      totalFiles,
      totalCharacters,
      totalTokens,
      fileCharCounts,
      fileTokenCounts,
      gitDiffTokenCount: gitDiffTokenCount,
      gitLogTokenCount: gitLogTokenCount.gitLogTokenCount,
    };
  } finally {
    // Cleanup the task runner after all calculations are complete (only if we created it)
    if (!deps.taskRunner) {
      await taskRunner.cleanup();
      // Prefer the abort reason over a worker result or a pool termination error, even during cleanup.
      signal?.throwIfAborted();
    }
  }
};
