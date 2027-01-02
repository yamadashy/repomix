import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import type { Readable } from 'node:stream';
import { RepomixError } from '../../shared/errorHandle.js';
import { logger } from '../../shared/logger.js';

export interface StdinFileResult {
  filePaths: string[];
  emptyDirPaths: string[];
}

export interface StdinDependencies {
  stdin: NodeJS.ReadableStream & { isTTY?: boolean };
  createReadlineInterface: (options: { input: Readable }) => readline.Interface;
  pathExists?: (filePath: string) => boolean;
}

/**
 * Decodes a Git C-quoted path (e.g. `"\\351\\205\\215\\347\\275\\256.ts"`).
 * Returns `null` when the input is not a valid Git C-quoted string.
 *
 * Follows Git's `unquote_c_style`: outer double quotes, octal byte escapes
 * (`\NNN`), and standard C escapes (`\\`, `\"`, `\a`, `\b`, `\f`, `\n`, `\r`,
 * `\t`, `\v`). Decoded bytes are interpreted as UTF-8.
 */
const SIMPLE_GIT_ESCAPES: Readonly<Record<string, number>> = {
  '\\': 0x5c,
  '"': 0x22,
  a: 0x07,
  b: 0x08,
  f: 0x0c,
  n: 0x0a,
  r: 0x0d,
  t: 0x09,
  v: 0x0b,
};

const UTF8_DECODER = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });

export const unquoteGitPath = (line: string): string | null => {
  if (line.length < 2 || !line.startsWith('"') || !line.endsWith('"')) {
    return null;
  }

  const bytes: number[] = [];
  let i = 1;
  const end = line.length - 1;

  while (i < end) {
    const ch = line[i];
    if (ch === '"') {
      // Unescaped quote before the closing quote is not a valid Git C-quoted path.
      return null;
    }
    if (ch !== '\\') {
      const codePoint = line.codePointAt(i);
      if (codePoint === undefined) {
        return null;
      }
      const char = String.fromCodePoint(codePoint);
      for (const byte of Buffer.from(char, 'utf8')) {
        bytes.push(byte);
      }
      i += char.length;
      continue;
    }

    const next = line[i + 1];
    if (next === undefined || i + 1 >= end) {
      return null;
    }

    const simple = SIMPLE_GIT_ESCAPES[next];
    if (simple !== undefined) {
      bytes.push(simple);
      i += 2;
      continue;
    }

    // Octal byte escape: \NNN (three octal digits representing a byte 0..255)
    if (i + 3 < end && /^[0-3][0-7]{2}$/.test(line.slice(i + 1, i + 4))) {
      bytes.push(Number.parseInt(line.slice(i + 1, i + 4), 8));
      i += 4;
      continue;
    }

    return null;
  }

  try {
    return UTF8_DECODER.decode(Uint8Array.from(bytes));
  } catch {
    return null;
  }
};

/**
 * Filters and validates lines from stdin input.
 * Removes empty lines and comments (lines starting with #).
 */
export const filterValidLines = (lines: string[]): string[] => {
  return lines.map((line) => line.trim()).filter((line) => line && !line.startsWith('#'));
};

const toAbsoluteNormalized = (rawPath: string, cwd: string): string =>
  path.isAbsolute(rawPath) ? path.normalize(rawPath) : path.normalize(path.resolve(cwd, rawPath));

/**
 * Resolves relative paths to absolute paths and deduplicates them.
 * When a line is wrapped in Git C-style double quotes (as emitted by
 * `git ls-files` with default `core.quotePath=true`) and does not literally
 * exist on disk, decodes the quoted path if it points to an existing entry.
 */
export const resolveAndDeduplicatePaths = (
  lines: string[],
  cwd: string,
  pathExists?: (filePath: string) => boolean,
): string[] => {
  const exists = pathExists ?? fs.existsSync;
  const resolvedPaths = lines.map((line) => {
    let filePath = toAbsoluteNormalized(line, cwd);
    const unquoted = unquoteGitPath(line);
    if (unquoted !== null && !exists(filePath)) {
      const decodedPath = toAbsoluteNormalized(unquoted, cwd);
      if (exists(decodedPath)) {
        filePath = decodedPath;
      }
    }
    logger.trace(`Resolved path: ${line} -> ${filePath}`);
    return filePath;
  });

  return [...new Set(resolvedPaths)];
};

/**
 * Reads lines from a readable stream using readline interface.
 * Waits for EOF before returning all collected lines.
 * Handles interactive tools like fzf that may take time to provide output.
 */
export const readLinesFromStream = async (
  input: Readable,
  createInterface: (options: { input: Readable }) => readline.Interface = readline.createInterface,
): Promise<string[]> => {
  const rl = createInterface({ input });
  const lines: string[] = [];

  try {
    for await (const line of rl) {
      lines.push(line);
    }
    // The for-await loop naturally waits for EOF before completing
    return lines;
  } finally {
    // Safely close the readline interface if it has a close method
    if (rl && typeof rl.close === 'function') {
      rl.close();
    }
  }
};

/**
 * Reads file paths from stdin, one per line.
 * Filters out empty lines and comments (lines starting with #).
 * Converts relative paths to absolute paths based on the current working directory.
 */
export const readFilePathsFromStdin = async (
  cwd: string,
  deps: StdinDependencies = {
    stdin: process.stdin,
    createReadlineInterface: readline.createInterface,
  },
): Promise<StdinFileResult> => {
  logger.trace('Reading file paths from stdin...');

  try {
    const { stdin, createReadlineInterface } = deps;

    // Check if stdin is a TTY (interactive mode)
    if (stdin.isTTY) {
      throw new RepomixError('No data provided via stdin. Please pipe file paths to repomix when using --stdin flag.');
    }

    // Read all lines from stdin (wait for EOF)
    const rawLines = await readLinesFromStream(stdin as Readable, createReadlineInterface);

    // Filter out empty lines and comments
    const validLines = filterValidLines(rawLines);

    if (validLines.length === 0) {
      throw new RepomixError('No valid file paths found in stdin input.');
    }

    // Convert relative paths to absolute paths and deduplicate
    const filePaths = resolveAndDeduplicatePaths(validLines, cwd, deps.pathExists);

    logger.trace(`Found ${filePaths.length} file paths from stdin`);

    return {
      filePaths,
      emptyDirPaths: [], // Empty directories not supported with stdin input
    };
  } catch (error) {
    if (error instanceof RepomixError) {
      throw error;
    }

    if (error instanceof Error) {
      throw new RepomixError(`Failed to read file paths from stdin: ${error.message}`);
    }

    throw new RepomixError('An unexpected error occurred while reading from stdin.');
  }
};
