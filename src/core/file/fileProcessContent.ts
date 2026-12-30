import type { RepomixConfigMerged } from '../../config/configSchema.js';
import { logger } from '../../shared/logger.js';
import { parseFile } from '../treeSitter/parseFile.js';
import { type FileInclusionLevel, resolveFileLevel } from './fileLevelResolve.js';
import { getCommentRemover, removeEmptyLines, shouldRemoveEmptyLinesInWorker } from './fileManipulate.js';
import type { RawFile } from './fileTypes.js';

/**
 * Run the worker transforms. Base64 truncation must precede empty-line removal,
 * so when requested, leave both to the main thread.
 */
export const processContent = async (
  rawFile: RawFile,
  config: RepomixConfigMerged,
  level?: FileInclusionLevel,
  deps = {
    getCommentRemover,
    parseFile,
  },
): Promise<string> => {
  const processStartAt = process.hrtime.bigint();
  let processedContent = rawFile.content;
  const removeComments = config.output.removeComments ? deps.getCommentRemover(rawFile.path) : null;
  const dropEmptyLines = shouldRemoveEmptyLinesInWorker(config.output);

  logger.trace(`Processing file: ${rawFile.path}`);

  // Compress when this file resolves to the 'compress' level. The level is
  // normally precomputed in the main thread and threaded through; fall back to
  // resolving it here when it is not supplied. This honors per-file
  // output.patterns overrides and the global output.compress setting.
  const effectiveLevel = level ?? resolveFileLevel(rawFile.path, config.output);
  // Only fuse the two line passes when compression doesn't need the original line breaks.
  if (dropEmptyLines && effectiveLevel !== 'compress') {
    processedContent = removeComments ? removeComments(processedContent, true) : removeEmptyLines(processedContent);
  } else if (removeComments) {
    processedContent = removeComments(processedContent);
  }

  if (effectiveLevel === 'compress') {
    // Compression is best-effort. parseFile returns undefined when it cannot
    // compress a file (unsupported language, parse failure, or a tree-sitter
    // WASM abort on a pathological file); in that case we keep the uncompressed
    // content so a single file's failure never aborts the entire pack. The
    // catch is a safety net: parseFile is designed not to throw.
    try {
      const parsedContent = await deps.parseFile(processedContent, rawFile.path, config);
      if (parsedContent === undefined) {
        logger.trace(`Could not compress ${rawFile.path}. Using uncompressed content.`);
      }
      processedContent = parsedContent ?? processedContent;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      logger.warn(`Failed to compress ${rawFile.path}, using uncompressed content: ${message}`);
    }
    if (dropEmptyLines) {
      processedContent = removeEmptyLines(processedContent);
    }
  }

  const processEndAt = process.hrtime.bigint();
  logger.trace(`Processed file: ${rawFile.path}. Took: ${(Number(processEndAt - processStartAt) / 1e6).toFixed(2)}ms`);

  return processedContent;
};
