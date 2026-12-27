/**
 * File parsing using tree-sitter for the compress feature.
 *
 * Why we use web-tree-sitter (WASM) instead of node-tree-sitter (native bindings):
 *
 * 1. Cross-platform compatibility: WASM works identically across all platforms
 *    without requiring native compilation.
 *
 * 2. Easy installation: No build tools (Python, C++ compiler, node-gyp) required.
 *    Users can install Repomix with just `npm install` on any environment.
 *
 * 3. Fewer dependencies: All language parsers are bundled in a single package
 *    (@repomix/tree-sitter-wasms) instead of 15+ separate native packages.
 *
 * 4. Reliability: Native modules can fail to build on certain Node.js versions
 *    (e.g., Node.js v23 has known issues with node-tree-sitter).
 *
 * The performance overhead of WASM is acceptable for the compress feature's use case.
 */

import type { Tree } from 'web-tree-sitter';
import type { RepomixConfigMerged } from '../../config/configSchema.js';
import { logger } from '../../shared/logger.js';
import type { SupportedLang } from './languageConfig.js';
import { LanguageParser } from './languageParser.js';
import { getNodeEndRow, type ParseContext } from './parseStrategies/BaseParseStrategy.js';

interface CapturedChunk {
  content: string;
  startRow: number;
  endRow: number;
  independentColumn?: number;
}

let languageParserSingleton: LanguageParser | null = null;

export const CHUNK_SEPARATOR = '⋮----';

// Compression is best-effort: this function never throws. On any failure it
// returns undefined so callers can fall back to the uncompressed content. This
// matters because tree-sitter runs on WASM, where a pathological file can
// trigger a runtime abort; without this, a single bad file would crash the
// whole pack. The success path is fully wrapped so a partially-built result is
// never returned on error.
export const parseFile = async (
  fileContent: string,
  filePath: string,
  config: RepomixConfigMerged,
  deps = {
    createLanguageParser: (): LanguageParser => new LanguageParser(),
  },
): Promise<string | undefined> => {
  // Split the file content into individual lines
  const lines = fileContent.split('\n');

  let tree: Tree | null | undefined;
  try {
    const languageParser = await getLanguageParserSingleton(deps.createLanguageParser);

    const lang: SupportedLang | undefined = languageParser.guessTheLang(filePath);
    if (lang === undefined) {
      // Language not supported: fall back to uncompressed content quietly.
      return undefined;
    }

    const query = await languageParser.getQueryForLang(lang);
    const parser = await languageParser.getParserForLang(lang);
    const processedChunks = new Set<string>();
    const capturedChunks: CapturedChunk[] = [];

    // Parse the file content into an Abstract Syntax Tree (AST)
    tree = parser.parse(fileContent);
    if (!tree) {
      logger.debug(`Failed to parse file: ${filePath}`);
      return undefined;
    }

    // Get the appropriate parse strategy for the language
    const parseStrategy = await languageParser.getStrategyForLang(lang);

    // Create parse context
    const context: ParseContext = {
      fileContent,
      lines,
      tree,
      query,
      config,
    };

    // Apply the query to the AST and get the captures
    const captures = query.captures(tree.rootNode);

    // Sort captures by their start position
    captures.sort((a, b) => a.node.startPosition.row - b.node.startPosition.row);

    for (const capture of captures) {
      const captureResult = parseStrategy.parseCapture(capture, lines, processedChunks, context);
      if (captureResult !== null) {
        const content = (typeof captureResult === 'string' ? captureResult : captureResult.content).trim();
        const startRow = typeof captureResult === 'string' ? capture.node.startPosition.row : captureResult.startRow;
        capturedChunks.push({
          content,
          startRow,
          independentColumn:
            typeof captureResult !== 'string' && captureResult.independent
              ? capture.node.startPosition.column
              : undefined,
          // A strategy may emit lines past the node (e.g. a Ruby =begin block the
          // grammar ends early), so cover the emitted lines for adjacency merging
          endRow: Math.max(getNodeEndRow(capture.node), startRow + countLines(content) - 1),
        });
      }
    }

    const filteredChunks = filterDuplicatedChunks(capturedChunks, lines);
    const mergedChunks = mergeAdjacentChunks(filteredChunks);

    return mergedChunks
      .map((chunk) => chunk.content)
      .join(`\n${CHUNK_SEPARATOR}\n`)
      .trim();
  } catch (error: unknown) {
    // Any failure here (language preparation, parsing, or a WASM runtime abort)
    // degrades to uncompressed content instead of aborting the whole pack.
    //
    // Note on hard WASM aborts (e.g. "table index is out of bounds"): such an
    // abort can leave this worker's shared tree-sitter runtime degraded. The
    // parser singleton is reused for the worker's lifetime, so later files routed
    // to the same worker may also fall back to uncompressed output. This is
    // bounded per worker and surfaced by the warning below. Recovering the
    // runtime would require recycling the worker, which is out of scope here; the
    // init-failure path is already retried by getLanguageParserSingleton.
    const message = error instanceof Error ? error.message : String(error);
    logger.warn(`Failed to compress ${filePath}, using uncompressed content: ${message}`);
    return undefined;
  } finally {
    tree?.delete();
  }
};

const getLanguageParserSingleton = async (createLanguageParser: () => LanguageParser) => {
  if (!languageParserSingleton) {
    // Assign only after init() succeeds. Otherwise a failed init would leave an
    // uninitialized parser cached for the rest of the worker's lifetime, so
    // every subsequent file would throw "not initialized" and silently lose
    // compression. Keeping the singleton null lets the next call retry init.
    const parser = createLanguageParser();
    await parser.init();
    languageParserSingleton = parser;
  }
  return languageParserSingleton;
};
/**
 * Clean up the language parser singleton by deleting all loaded parsers
 */
export const cleanupLanguageParser = async (): Promise<void> => {
  if (languageParserSingleton) {
    try {
      await languageParserSingleton.dispose();
      logger.debug('Language parser singleton deleted');
    } catch (err) {
      logger.debug('Language parser dispose threw', err);
    } finally {
      languageParserSingleton = null;
    }
  }
};

const countLines = (text: string): number => {
  let count = 1;
  for (let i = text.indexOf('\n'); i !== -1; i = text.indexOf('\n', i + 1)) {
    count++;
  }
  return count;
};

const filterDuplicatedChunks = (chunks: CapturedChunk[], lines: string[]): CapturedChunk[] => {
  // Group chunks by their start row
  const chunksByStartRow = new Map<number, CapturedChunk[]>();

  for (const chunk of chunks) {
    const startRow = chunk.startRow;
    if (!chunksByStartRow.has(startRow)) {
      chunksByStartRow.set(startRow, []);
    }
    chunksByStartRow.get(startRow)?.push(chunk);
  }

  // Keep the longest overlapping capture plus independent captures such as JSX comments.
  const filteredChunks: CapturedChunk[] = [];
  for (const [startRow, rowChunks] of chunksByStartRow) {
    if (rowChunks.length === 1) {
      filteredChunks.push(rowChunks[0]);
      continue;
    }
    let longest: CapturedChunk | undefined;
    for (const chunk of rowChunks) {
      if (chunk.independentColumn === undefined && (!longest || chunk.content.length > longest.content.length)) {
        longest = chunk;
      }
    }
    // Signatures can already contain JSX in default parameters. Compare at the
    // source column so an identical comment in the body still survives.
    const retainedColumn = longest ? lines[startRow].indexOf(longest.content.split('\n', 1)[0]) : -1;
    const kept: CapturedChunk[] = [];
    for (const chunk of rowChunks) {
      if (chunk === longest) {
        kept.push(chunk);
      } else if (chunk.independentColumn !== undefined) {
        if (retainedColumn < 0 || chunk.independentColumn < retainedColumn) {
          kept.push(chunk);
          continue;
        }
        const offset = chunk.independentColumn - retainedColumn;
        if (longest?.content.startsWith(chunk.content, offset)) {
          continue;
        }
        // An outside comment can cover just the first line of a JSX comment.
        const newline = chunk.content.indexOf('\n');
        if (newline !== -1 && longest?.content.startsWith(chunk.content.slice(0, newline).trimEnd(), offset)) {
          kept.push({ ...chunk, content: chunk.content.slice(newline + 1) });
        } else {
          kept.push(chunk);
        }
      }
    }
    filteredChunks.push({
      startRow,
      endRow: kept.reduce((end, chunk) => Math.max(end, chunk.endRow), startRow),
      content: kept.map((chunk) => chunk.content).join('\n'),
    });
  }

  // Sort filtered chunks by start row
  return filteredChunks.sort((a, b) => a.startRow - b.startRow);
};

const mergeAdjacentChunks = (chunks: CapturedChunk[]): CapturedChunk[] => {
  if (chunks.length <= 1) {
    return chunks;
  }

  const merged: CapturedChunk[] = [];
  // Use array accumulation instead of string += to avoid O(k²) copying.
  // Each += creates a new string copying all previous content; accumulating
  // content parts and joining once is O(k) total.
  let contentParts: string[] = [chunks[0].content];
  let startRow = chunks[0].startRow;
  let endRow = chunks[0].endRow;

  for (let i = 1; i < chunks.length; i++) {
    const current = chunks[i];

    if (endRow + 1 === current.startRow) {
      // Adjacent: accumulate content part
      contentParts.push(current.content);
      endRow = current.endRow;
    } else {
      // Gap: finalize previous merged chunk and start a new one
      merged.push({ content: contentParts.join('\n'), startRow, endRow });
      contentParts = [current.content];
      startRow = current.startRow;
      endRow = current.endRow;
    }
  }

  // Finalize the last merged chunk
  merged.push({ content: contentParts.join('\n'), startRow, endRow });

  return merged;
};
