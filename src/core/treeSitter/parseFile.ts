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

import type { Parser, Tree } from 'web-tree-sitter';
import type { RepomixConfigMerged } from '../../config/configSchema.js';
import { logger } from '../../shared/logger.js';
import { createAnnotationCollector } from './annotations.js';
import { getLanguageConfigByName } from './languageConfig.js';
import { LanguageParser } from './languageParser.js';
import { getNodeEndRow, type ParseContext } from './parseStrategies/BaseParseStrategy.js';

interface CapturedChunk {
  content: string;
  startRow: number;
  endRow: number;
}

let languageParserSingleton: LanguageParser | null = null;

export const CHUNK_SEPARATOR = '⋮----';

// TSX recovery can swallow later declarations after a typed for-in/of binding
// or a Flow function type like (T => mixed). Preserve offsets and line breaks.
const flowInput = (source: string) =>
  source
    .replace(
      /\/\/[^\r\n]*|(\bfor(?:\s+await)?\s*\(\s*(?:const|let|var)\s+(?:[\w$]+|\[[^\]()]*\]|\{[^}()]*\})\s*)(:[^;()/'"`]*?)(?=\s(?:in|of)\b)/g,
      (match, binding, type) => (binding && !type.includes('${') ? binding + type.replace(/[^\r\n]/g, ' ') : match),
    )
    .replace(/(?<=\(|[\w$?]: ?)[\w$]+ => (?=[\w$])/g, (arg) => '()=>'.padEnd(arg.length))
    .replace(/\bcomponent(?= [\w$]+[<(])/g, 'function ');

// A standalone macro can become the type of the following declaration. Skip
// blank lines, but never cross a comment or mask the end of a continued #define.
const cppMacro =
  /^(?<!\\\r?\n)[ \t]*[A-Z_][A-Z0-9_]*(?=[ \t]*\r?\n\s*(template|class|struct|union|enum|namespace|using|typedef)\b)/gm;

const parseWithSubstitutions = (parser: Parser, source: string, input: string) => {
  if (input === source) return parser.parse(source);
  const tree = parser.parse((index) => input.slice(index));
  // Tree-sitter reuses the callback for node.text. Always print the original spelling.
  input = source;
  return tree;
};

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
  originalContent?: string,
): Promise<string | undefined> =>
  parseWithRecovery(fileContent, filePath, config, deps.createLanguageParser, undefined, originalContent);

const parseWithRecovery = async (
  fileContent: string,
  filePath: string,
  config: RepomixConfigMerged,
  createLanguageParser: () => LanguageParser,
  recovery?: { lang: 'cpp' | 'c'; chunks: CapturedChunk[] },
  originalContent?: string,
): Promise<string | undefined> => {
  // Split the file content into individual lines
  const lines = fileContent.split('\n');

  let tree: Tree | null | undefined;
  const embeddedTrees: Tree[] = [];
  try {
    const languageParser = await getLanguageParserSingleton(createLanguageParser);

    const lang = recovery?.lang ?? languageParser.guessTheLang(filePath, fileContent, originalContent);
    if (lang === undefined) {
      // Language not supported: fall back to uncompressed content quietly.
      return undefined;
    }

    const query = await languageParser.getQueryForLang(lang);
    const parser = await languageParser.getParserForLang(lang);
    const processedChunks = new Set<string>();
    const capturedChunks: CapturedChunk[] = [];

    // Parse the file content into an Abstract Syntax Tree (AST)
    let input = lang === 'flow' ? flowInput(fileContent) : fileContent;
    let maskedType = false;
    if (lang === 'cpp' && !recovery) {
      input = fileContent.replace(cppMacro, (macro, keyword) => {
        maskedType ||= keyword !== 'namespace';
        return ' '.repeat(macro.length);
      });
    }
    tree = parseWithSubstitutions(parser, fileContent, input);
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
    const fileCaptures = query.captures(tree.rootNode);
    const captures =
      (await parseStrategy.expandCaptures?.(fileCaptures, context, languageParser, embeddedTrees)) ?? fileCaptures;

    // Sort captures by their start position
    captures.sort((a, b) => a.node.startPosition.row - b.node.startPosition.row);

    const rule = getLanguageConfigByName(lang)?.annotations;
    const collectAnnotations = rule && createAnnotationCollector(rule, lines);
    for (const capture of captures) {
      const captureResult = parseStrategy.parseCapture(capture, lines, processedChunks, context);
      if (captureResult !== null) {
        const content = (typeof captureResult === 'string' ? captureResult : captureResult.content).trim();
        const startRow = typeof captureResult === 'string' ? capture.node.startPosition.row : captureResult.startRow;
        collectAnnotations?.(capture, startRow, capturedChunks);
        capturedChunks.push({
          content,
          startRow,
          // A strategy may emit lines past the node (e.g. a Ruby =begin block the
          // grammar ends early), so cover the emitted lines for adjacency merging
          endRow: Math.max(getNodeEndRow(capture.node), startRow + countLines(content) - 1),
        });
      }
    }

    // The grammars can capture overlapping rows with different starting points.
    // Compare individual source rows only when combining the two passes.
    const cppChunks = recovery?.chunks;
    const chunks = cppChunks?.length
      ? cppChunks
          .concat(capturedChunks)
          .flatMap(({ content, startRow }) =>
            content.split('\n').map((line, i) => ({ content: line, startRow: startRow + i, endRow: startRow + i })),
          )
      : capturedChunks;
    const filteredChunks = filterDuplicatedChunks(chunks);
    const mergedChunks = mergeAdjacentChunks(filterContainedChunks(filteredChunks, lines));

    const result = mergedChunks
      .map((chunk) => chunk.content)
      .join(`\n${CHUNK_SEPARATOR}\n`)
      .trim();

    const retry = (lang: 'cpp' | 'c') =>
      parseWithRecovery(fileContent, filePath, config, createLanguageParser, { lang, chunks });
    // Retry the original C++ to recover hidden members unless every masked macro precedes `namespace`.
    // Only the first pass masks macros, so a header gets at most two C++ parses and one C parse.
    if (maskedType && tree.rootNode.hasError) {
      const combined = await retry('cpp');
      if (combined) return combined;
    }

    // Namespace macros can hide templates from the C++ parser while leaving includes and comments.
    if (lang === 'cpp' && /\.h$/i.test(filePath)) {
      const template = /^[ \t]*template\s*</m;
      const lostTemplates = tree.rootNode.hasError && template.test(fileContent) && !template.test(result);
      if (!result || lostTemplates) {
        const fallback = await retry('c');
        if (fallback && (!result || template.test(fallback))) return fallback;
      }
    }
    return result;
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
    for (const embeddedTree of embeddedTrees) {
      embeddedTree.delete();
    }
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

const filterDuplicatedChunks = (chunks: CapturedChunk[]): CapturedChunk[] => {
  // Group chunks by their start row
  const chunksByStartRow = new Map<number, CapturedChunk[]>();

  for (const chunk of chunks) {
    const startRow = chunk.startRow;
    if (!chunksByStartRow.has(startRow)) {
      chunksByStartRow.set(startRow, []);
    }
    chunksByStartRow.get(startRow)?.push(chunk);
  }

  // For each start row, keep the chunk with the most content
  const filteredChunks: CapturedChunk[] = [];
  for (const [_, rowChunks] of chunksByStartRow) {
    rowChunks.sort((a, b) => b.content.length - a.content.length);
    filteredChunks.push(rowChunks[0]);
  }

  // Sort filtered chunks by start row
  return filteredChunks.sort((a, b) => a.startRow - b.startRow);
};

const filterContainedChunks = (chunks: CapturedChunk[], lines: string[]): CapturedChunk[] => {
  // Chunks are sorted by start row, so a later chunk ending within fully printed rows adds nothing.
  let coveredUntil = -1;
  return chunks.filter(({ content, startRow, endRow }) => {
    if (endRow <= coveredUntil) return false;
    let row = startRow;
    for (const line of content.split('\n')) {
      if (line.trim() !== lines[row]?.trim()) break;
      coveredUntil = Math.max(coveredUntil, row++);
    }
    return true;
  });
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
