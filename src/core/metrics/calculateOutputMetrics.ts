import { logger } from '../../shared/logger.js';
import { type MetricsTaskRunner, runTokenCount } from './metricsWorkerRunner.js';
import type { TokenEncoding } from './TokenCounter.js';

// Target ~200K characters per chunk to balance tokenization throughput and worker round-trip overhead.
// Benchmarks show 200K is the sweet spot: fewer round-trips than 100K with enough chunks
// for good parallelism across available threads (e.g., 20 chunks for a 4M character output).
const TARGET_CHARS_PER_CHUNK = 200_000;
const MIN_CONTENT_LENGTH_FOR_PARALLEL = 1_000_000; // 1MB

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
      // Split content into chunks for parallel processing
      const chunks: string[] = [];

      for (let i = 0; i < content.length; ) {
        const end = alignChunkBoundary(content, Math.min(i + TARGET_CHARS_PER_CHUNK, content.length));
        chunks.push(content.slice(i, end));
        i = end;
      }

      // Process chunks in parallel
      const chunkResults = await Promise.all(
        chunks.map(async (chunk, index) => {
          return runTokenCount(deps.taskRunner, {
            content: chunk,
            encoding,
            path: path ? `${path}-chunk-${index}` : undefined,
          });
        }),
      );

      // Sum up the results
      result = chunkResults.reduce((sum, count) => sum + count, 0);
    } else {
      // Process small content directly
      result = await runTokenCount(deps.taskRunner, {
        content,
        encoding,
        path,
      });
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
