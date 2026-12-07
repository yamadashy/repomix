import { logger } from '../../shared/logger.js';
import { type MetricsTaskRunner, runTokenCount } from './metricsWorkerRunner.js';
import type { TokenEncoding } from './TokenCounter.js';
import { contentCacheKey, getCached, isCacheDisabled, setCached } from './tokenCountCache.js';

// Target ~200K characters per chunk to balance tokenization throughput and worker round-trip overhead.
// Benchmarks show 200K is the sweet spot: fewer round-trips than 100K with enough chunks
// for good parallelism across available threads (e.g., 20 chunks for a 4M character output).
const TARGET_CHARS_PER_CHUNK = 200_000;
const MIN_CONTENT_LENGTH_FOR_PARALLEL = 1_000_000; // 1MB
const CHUNKS_PER_YIELD = 8;

const isHighSurrogate = (code: number): boolean => code >= 0xd800 && code <= 0xdbff;
const isLowSurrogate = (code: number): boolean => code >= 0xdc00 && code <= 0xdfff;

/**
 * Moves a chunk boundary back so that it never falls inside a character.
 *
 * `slice` cuts at UTF-16 code units, so a fixed boundary can split a surrogate pair
 * (emoji, rare CJK) or a CRLF pair. Tokenizing the halves separately counts the broken
 * sequence on both sides — a split pair inflates the total by two tokens — so the sum no
 * longer matches the single-pass count. Both cases move the boundary back one unit, which
 * can never reach the chunk start because a chunk is 200K units long.
 */
const alignChunkBoundary = (content: string, boundary: number): number => {
  if (boundary >= content.length) {
    return boundary;
  }
  let aligned = boundary;
  if (content.charCodeAt(aligned - 1) === 0x0d && content.charCodeAt(aligned) === 0x0a) {
    aligned--;
  }
  if (isHighSurrogate(content.charCodeAt(aligned - 1)) && isLowSurrogate(content.charCodeAt(aligned))) {
    aligned--;
  }
  return aligned;
};

// Count one piece of the output, serving it from the content-addressed token-count cache when
// this exact string was counted before. A piece's count depends only on its content, so a hit
// returns the same number a fresh tokenization would; the total is unchanged.
const countWithCache = async (
  content: string,
  encoding: TokenEncoding,
  path: string | undefined,
  taskRunner: MetricsTaskRunner,
): Promise<number> => {
  // With the cache disabled the key could never be used, so skip hashing
  if (isCacheDisabled()) {
    return runTokenCount(taskRunner, { content, encoding, path });
  }
  const key = contentCacheKey(encoding, content);
  const cached = getCached(key);
  if (cached !== undefined) {
    return cached;
  }
  const tokens = await runTokenCount(taskRunner, { content, encoding, path });
  setCached(key, tokens);
  return tokens;
};

export const calculateOutputMetrics = async (
  content: string,
  encoding: TokenEncoding,
  path: string | undefined,
  deps: { taskRunner: MetricsTaskRunner },
): Promise<number> => {
  const shouldRunInParallel = content.length > MIN_CONTENT_LENGTH_FOR_PARALLEL;

  try {
    logger.trace(`Starting output token count for ${path || 'output'}`);
    const startTime = process.hrtime.bigint();

    let result: number;

    if (shouldRunInParallel) {
      // Split content into chunks and count them in parallel. A boundary is aligned to a
      // character boundary so a pair is never tokenized as two halves. The chunk boundaries
      // define the reported total, so cached chunks are looked up per chunk rather than per file.
      const chunkResults: Promise<number>[] = [];
      const hashesChunks = !isCacheDisabled();
      for (let i = 0, index = 0; i < content.length; index++) {
        // Hashing a chunk for its cache key takes ~0.4 ms. Yield now and then so finished
        // workers get their next chunk while the remaining chunks are still being hashed.
        if (hashesChunks && index > 0 && index % CHUNKS_PER_YIELD === 0) {
          await new Promise<void>((resolve) => setImmediate(resolve));
        }
        const end = alignChunkBoundary(content, Math.min(i + TARGET_CHARS_PER_CHUNK, content.length));
        const chunk = content.slice(i, end);
        const chunkResult = countWithCache(
          chunk,
          encoding,
          path ? `${path}-chunk-${index}` : undefined,
          deps.taskRunner,
        );
        // Promise.all below observes the rejection; this only keeps a failure that settles
        // during a yield from being reported as unhandled first.
        chunkResult.catch(() => {});
        chunkResults.push(chunkResult);
        i = end;
      }

      // Sum up the results
      result = (await Promise.all(chunkResults)).reduce((sum, count) => sum + count, 0);
    } else {
      // Process small content directly
      result = await countWithCache(content, encoding, path, deps.taskRunner);
    }

    const endTime = process.hrtime.bigint();
    const duration = Number(endTime - startTime) / 1e6;
    logger.trace(`Output token count completed in ${duration.toFixed(2)}ms`);

    return result;
  } catch (error) {
    logger.error('Error during token count:', error);
    throw error;
  }
};
