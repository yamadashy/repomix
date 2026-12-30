import type { RepomixConfigMerged } from '../../config/configSchema.js';
import { logger } from '../../shared/logger.js';
import type { parseFile } from '../treeSitter/parseFile.js';
import { type FileInclusionLevel, resolveFileLevel } from './fileLevelResolve.js';
import { getCommentRemover, removeEmptyLines, rtrimLines } from './fileManipulate.js';
import type { RawFile } from './fileTypes.js';
import { truncateBase64Content } from './truncateBase64.js';

const showLineNumbers = (content: string): string => {
  // Skip leading blank lines but keep the first line's indentation and source number.
  const leadingBlankLines = content.match(/^(?:[^\S\n]*\n)*/)?.[0] ?? '';
  const body = content.slice(leadingBlankLines.length).trimEnd();
  const firstLineNumber = body === '' ? 1 : leadingBlankLines.split('\n').length;
  const lines = body.split('\n');
  const padding = (firstLineNumber + lines.length - 1).toString().length;
  return lines.map((line, idx) => `${(firstLineNumber + idx).toString().padStart(padding)}: ${line}`).join('\n');
};

export const processContent = async (
  rawFile: RawFile,
  config: RepomixConfigMerged,
  level?: FileInclusionLevel,
  deps: {
    getCommentRemover?: typeof getCommentRemover;
    parseFile?: typeof parseFile;
    truncateBase64Content?: typeof truncateBase64Content;
  } = {},
): Promise<string> => {
  const { output } = config;
  const compress = (level ?? resolveFileLevel(rawFile.path, output)) === 'compress';
  let content = rawFile.content;

  // Only combine the line passes when neither compression nor base64 truncation
  // needs to see the blank lines left by comment removal.
  const remove = output.removeComments ? (deps.getCommentRemover ?? getCommentRemover)(rawFile.path) : null;
  const stripped = remove?.(content);
  const dropEmptyLinesWithComments = stripped != null && output.removeEmptyLines && !compress && !output.truncateBase64;
  if (stripped != null) {
    content = rtrimLines(stripped, dropEmptyLinesWithComments);
  }

  if (compress) {
    // Only the worker imports tree-sitter, keeping it out of the main thread's startup path.
    if (!deps.parseFile) throw new Error('Compression requires a parser');
    // parseFile returns undefined for unsupported files or parse failures.
    // Even if it throws, keep the uncompressed content and finish processing it.
    try {
      const parsedContent = await deps.parseFile(content, rawFile.path, config);
      if (parsedContent === undefined) {
        logger.trace(`Could not compress ${rawFile.path}. Using uncompressed content.`);
      }
      content = parsedContent ?? content;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      logger.warn(`Failed to compress ${rawFile.path}, using uncompressed content: ${message}`);
    }
  }

  if (output.truncateBase64) {
    content = (deps.truncateBase64Content ?? truncateBase64Content)(content);
  }
  if (output.removeEmptyLines && !dropEmptyLinesWithComments) {
    content = removeEmptyLines(content);
  }

  // Compressed signatures no longer correspond to source line numbers.
  return output.showLineNumbers && !compress ? showLineNumbers(content) : content.trim();
};
