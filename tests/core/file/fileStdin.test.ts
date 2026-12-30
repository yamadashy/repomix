import path from 'node:path';
import { Readable } from 'node:stream';
import { describe, expect, it, vi } from 'vitest';
import {
  filterValidLines,
  readFilePathsFromStdin,
  readLinesFromStream,
  resolveAndDeduplicatePaths,
  type StdinDependencies,
  unquoteGitPath,
} from '../../../src/core/file/fileStdin.js';
import { RepomixError } from '../../../src/shared/errorHandle.js';

describe('fileStdin', () => {
  describe('filterValidLines', () => {
    it('should filter out empty lines', () => {
      const lines = ['file1.txt', '', 'file2.txt', '   ', 'file3.txt'];
      const result = filterValidLines(lines);
      expect(result).toEqual(['file1.txt', 'file2.txt', 'file3.txt']);
    });

    it('should filter out comment lines starting with #', () => {
      const lines = ['file1.txt', '# This is a comment', 'file2.txt', '#another comment', 'file3.txt'];
      const result = filterValidLines(lines);
      expect(result).toEqual(['file1.txt', 'file2.txt', 'file3.txt']);
    });

    it('should trim whitespace from lines', () => {
      const lines = ['  file1.txt  ', '\tfile2.txt\t', ' file3.txt\n'];
      const result = filterValidLines(lines);
      expect(result).toEqual(['file1.txt', 'file2.txt', 'file3.txt']);
    });

    it('should return empty array when all lines are invalid', () => {
      const lines = ['', '# comment', '   ', '#another comment'];
      const result = filterValidLines(lines);
      expect(result).toEqual([]);
    });

    it('should handle mixed valid and invalid lines', () => {
      const lines = ['file1.txt', '', '# comment', '  file2.txt  ', '\t\t', '#another comment', 'file3.txt'];
      const result = filterValidLines(lines);
      expect(result).toEqual(['file1.txt', 'file2.txt', 'file3.txt']);
    });
  });

  describe('unquoteGitPath', () => {
    it('should decode Git C-quoted octal UTF-8 sequences', () => {
      expect(unquoteGitPath('"\\351\\205\\215\\347\\275\\256.ts"')).toBe('配置.ts');
      expect(unquoteGitPath('"caf\\303\\251.ts"')).toBe('café.ts');
      expect(unquoteGitPath('"\\357\\273\\277example.ts"')).toBe('\ufeffexample.ts');
    });

    it('should decode standard C escape sequences emitted by git ls-files', () => {
      expect(unquoteGitPath('"has\\ttab.ts"')).toBe('has\ttab.ts');
      expect(unquoteGitPath('"has\\"quote.ts"')).toBe('has"quote.ts');
      expect(unquoteGitPath('"has\\\\slash.ts"')).toBe('has\\slash.ts');
    });

    it('should return null for unquoted or malformed inputs', () => {
      expect(unquoteGitPath('plain.ts')).toBeNull();
      expect(unquoteGitPath('"')).toBeNull();
      expect(unquoteGitPath('"un"escaped.ts"')).toBeNull();
      expect(unquoteGitPath('"bad\\xescape.ts"')).toBeNull();
      expect(unquoteGitPath('"trailing\\"')).toBeNull();
      expect(unquoteGitPath('"bad\\777octal.ts"')).toBeNull();
      expect(unquoteGitPath('"bad\\377.ts"')).toBeNull();
    });
  });

  describe('resolveAndDeduplicatePaths', () => {
    const cwd = path.resolve('/test/cwd');

    it('should resolve relative paths to absolute paths', () => {
      const lines = ['file1.txt', './file2.txt', '../file3.txt'];
      const result = resolveAndDeduplicatePaths(lines, cwd);

      const expected = [
        path.resolve(cwd, 'file1.txt'),
        path.resolve(cwd, 'file2.txt'),
        path.resolve(cwd, '../file3.txt'),
      ];
      expect(result).toEqual(expected);
    });

    it('should keep absolute paths as-is with normalization', () => {
      const absolutePath1 = path.resolve('/absolute/path/file1.txt');
      const absolutePath2 = path.resolve('/another/path/file2.txt');
      // Create a platform-specific complex path that should resolve to absolutePath2
      const complexPath = path.resolve('/another/./absolute/../path/file2.txt');
      const lines = [absolutePath1, complexPath];
      const result = resolveAndDeduplicatePaths(lines, cwd);

      expect(result).toEqual([absolutePath1, absolutePath2]);
    });

    it('should deduplicate identical paths', () => {
      const lines = ['file1.txt', './file1.txt', 'file1.txt'];
      const result = resolveAndDeduplicatePaths(lines, cwd);

      const expected = [path.resolve(cwd, 'file1.txt')];
      expect(result).toEqual(expected);
    });

    it('should handle mixed absolute and relative paths with duplicates', () => {
      const absolutePath1 = path.resolve(cwd, 'file1.txt');
      const absolutePath3 = path.resolve('/absolute/file3.txt');
      const lines = ['file1.txt', absolutePath1, './file2.txt', absolutePath3, 'file2.txt'];
      const result = resolveAndDeduplicatePaths(lines, cwd);

      const expected = [absolutePath1, path.resolve(cwd, 'file2.txt'), absolutePath3];
      expect(result).toEqual(expected);
    });

    it('should normalize paths with ./ and ../ segments', () => {
      const lines = ['./dir/../file1.txt', 'dir/./file2.txt', './dir/./sub/../file3.txt'];
      const result = resolveAndDeduplicatePaths(lines, cwd);

      const expected = [
        path.resolve(cwd, 'file1.txt'),
        path.resolve(cwd, 'dir/file2.txt'),
        path.resolve(cwd, 'dir/file3.txt'),
      ];
      expect(result).toEqual(expected);
    });

    it('should decode Git C-quoted paths when the decoded file exists and the raw literal does not', () => {
      const lines = ['main.ts', '"\\351\\205\\215\\347\\275\\256.ts"', '"has\\"quote.ts"', '"missing\\303\\251.ts"'];
      const existing = new Set([path.resolve(cwd, '配置.ts'), path.resolve(cwd, 'has"quote.ts')]);

      const result = resolveAndDeduplicatePaths(lines, cwd, (filePath) => existing.has(filePath));

      expect(result).toEqual([
        path.resolve(cwd, 'main.ts'),
        path.resolve(cwd, '配置.ts'),
        path.resolve(cwd, 'has"quote.ts'),
        path.resolve(cwd, '"missing\\303\\251.ts"'),
      ]);
    });

    it('should preserve literal quoted paths when a file with literal quotes exists on disk', () => {
      const literalQuoted = '"caf\\303\\251.ts"';
      const existing = new Set([path.resolve(cwd, literalQuoted), path.resolve(cwd, 'café.ts')]);

      const result = resolveAndDeduplicatePaths([literalQuoted], cwd, (filePath) => existing.has(filePath));

      expect(result).toEqual([path.resolve(cwd, literalQuoted)]);
    });

    it('should deduplicate a raw path and its Git-quoted equivalent', () => {
      const lines = ['配置.ts', '"\\351\\205\\215\\347\\275\\256.ts"'];
      const existing = new Set([path.resolve(cwd, '配置.ts')]);

      const result = resolveAndDeduplicatePaths(lines, cwd, (filePath) => existing.has(filePath));

      expect(result).toEqual([path.resolve(cwd, '配置.ts')]);
    });

    it('should preserve invalid UTF-8 quoted input instead of matching a U+FFFD filename', () => {
      const invalidQuoted = '"bad\\377.ts"';
      const replacementPath = path.resolve(cwd, 'bad\ufffd.ts');
      const existing = new Set([replacementPath]);

      const result = resolveAndDeduplicatePaths([invalidQuoted], cwd, (filePath) => existing.has(filePath));

      expect(result).toEqual([path.resolve(cwd, invalidQuoted)]);
    });

    it('should preserve a leading U+FEFF instead of matching the unprefixed filename', () => {
      const bomQuoted = '"\\357\\273\\277example.ts"';
      const plainPath = path.resolve(cwd, 'example.ts');
      const existing = new Set([plainPath]);

      const result = resolveAndDeduplicatePaths([bomQuoted], cwd, (filePath) => existing.has(filePath));

      expect(result).toEqual([path.resolve(cwd, bomQuoted)]);
    });
  });

  describe('readLinesFromStream', () => {
    it('should read lines from a readable stream', async () => {
      const mockInterface = {
        [Symbol.asyncIterator]: async function* () {
          yield 'line1';
          yield 'line2';
          yield 'line3';
        },
      };

      const mockCreateInterface = vi.fn().mockReturnValue(mockInterface);
      const mockStream = new Readable();

      const result = await readLinesFromStream(mockStream, mockCreateInterface);

      expect(mockCreateInterface).toHaveBeenCalledWith({ input: mockStream });
      expect(result).toEqual(['line1', 'line2', 'line3']);
    });

    it('should handle empty stream', async () => {
      const mockInterface = {
        [Symbol.asyncIterator]: async function* () {
          // Empty generator
        },
      };

      const mockCreateInterface = vi.fn().mockReturnValue(mockInterface);
      const mockStream = new Readable();

      const result = await readLinesFromStream(mockStream, mockCreateInterface);

      expect(result).toEqual([]);
    });

    it('should handle single line', async () => {
      const mockInterface = {
        [Symbol.asyncIterator]: async function* () {
          yield 'single line';
        },
      };

      const mockCreateInterface = vi.fn().mockReturnValue(mockInterface);
      const mockStream = new Readable();

      const result = await readLinesFromStream(mockStream, mockCreateInterface);

      expect(result).toEqual(['single line']);
    });
  });

  describe('readFilePathsFromStdin', () => {
    const cwd = path.resolve('/test/cwd');

    it('should throw error when stdin is TTY', async () => {
      const mockStdin = { isTTY: true } as NodeJS.ReadableStream & { isTTY?: boolean };
      const deps: StdinDependencies = {
        stdin: mockStdin,
        createReadlineInterface: vi.fn(),
      };

      await expect(readFilePathsFromStdin(cwd, deps)).rejects.toThrow(RepomixError);
      await expect(readFilePathsFromStdin(cwd, deps)).rejects.toThrow(
        'No data provided via stdin. Please pipe file paths to repomix when using --stdin flag.',
      );
    });

    it('should throw error when no valid file paths found', async () => {
      const mockInterface = {
        [Symbol.asyncIterator]: async function* () {
          yield '';
          yield '# comment';
          yield '   ';
        },
      };

      const mockCreateInterface = vi.fn().mockReturnValue(mockInterface);
      const mockStdin = { isTTY: false } as NodeJS.ReadableStream & { isTTY?: boolean };

      const deps: StdinDependencies = {
        stdin: mockStdin,
        createReadlineInterface: mockCreateInterface,
      };

      await expect(readFilePathsFromStdin(cwd, deps)).rejects.toThrow(RepomixError);
      await expect(readFilePathsFromStdin(cwd, deps)).rejects.toThrow('No valid file paths found in stdin input.');
    });

    it('should successfully read and process file paths from stdin', async () => {
      const absoluteFile3 = path.resolve('/absolute/file3.txt');
      const mockInterface = {
        [Symbol.asyncIterator]: async function* () {
          yield 'file1.txt';
          yield '# comment';
          yield './file2.txt';
          yield '';
          yield absoluteFile3;
          yield 'file1.txt'; // duplicate
        },
      };

      const mockCreateInterface = vi.fn().mockReturnValue(mockInterface);
      const mockStdin = { isTTY: false } as NodeJS.ReadableStream & { isTTY?: boolean };

      const deps: StdinDependencies = {
        stdin: mockStdin,
        createReadlineInterface: mockCreateInterface,
      };

      const result = await readFilePathsFromStdin(cwd, deps);

      expect(mockCreateInterface).toHaveBeenCalledWith({ input: mockStdin });
      expect(result).toEqual({
        filePaths: [path.resolve(cwd, 'file1.txt'), path.resolve(cwd, 'file2.txt'), absoluteFile3],
        emptyDirPaths: [],
      });
    });

    it('should handle complex path normalization', async () => {
      const absoluteFile3 = path.resolve('/absolute/file3.txt');
      // Create a complex path that resolves to the same as absoluteFile3
      const complexAbsolutePath = path.resolve('/absolute/./path/../file3.txt');
      const mockInterface = {
        [Symbol.asyncIterator]: async function* () {
          yield './dir/../file1.txt';
          yield 'dir/./file2.txt';
          yield complexAbsolutePath;
        },
      };

      const mockCreateInterface = vi.fn().mockReturnValue(mockInterface);
      const mockStdin = { isTTY: false } as NodeJS.ReadableStream & { isTTY?: boolean };

      const deps: StdinDependencies = {
        stdin: mockStdin,
        createReadlineInterface: mockCreateInterface,
      };

      const result = await readFilePathsFromStdin(cwd, deps);

      expect(result.filePaths).toEqual([
        path.resolve(cwd, 'file1.txt'),
        path.resolve(cwd, 'dir', 'file2.txt'),
        absoluteFile3,
      ]);
    });

    it('should wrap generic errors in RepomixError', async () => {
      const mockInterface = {
        [Symbol.asyncIterator]: async function* (): AsyncGenerator<string, void, unknown> {
          // This generator needs to throw an error for testing, but must yield first to satisfy require-yield
          yield 'dummy';
          throw new Error('Generic error');
        },
      };

      const mockCreateInterface = vi.fn().mockReturnValue(mockInterface);
      const mockStdin = { isTTY: false } as NodeJS.ReadableStream & { isTTY?: boolean };

      const deps: StdinDependencies = {
        stdin: mockStdin,
        createReadlineInterface: mockCreateInterface,
      };

      await expect(readFilePathsFromStdin(cwd, deps)).rejects.toThrow(RepomixError);
      await expect(readFilePathsFromStdin(cwd, deps)).rejects.toThrow(
        'Failed to read file paths from stdin: Generic error',
      );
    });

    it('should propagate RepomixError without wrapping', async () => {
      const mockStdin = { isTTY: true } as NodeJS.ReadableStream & { isTTY?: boolean };
      const deps: StdinDependencies = {
        stdin: mockStdin,
        createReadlineInterface: vi.fn(),
      };

      const error = await readFilePathsFromStdin(cwd, deps).catch((e) => e);
      expect(error).toBeInstanceOf(RepomixError);
      expect(error.message).toBe(
        'No data provided via stdin. Please pipe file paths to repomix when using --stdin flag.',
      );
    });

    it('should handle unknown error types', async () => {
      const mockInterface = {
        [Symbol.asyncIterator]: async function* (): AsyncGenerator<string, void, unknown> {
          // This generator needs to throw an error for testing, but must yield first to satisfy require-yield
          yield 'dummy';
          throw 'string error';
        },
      };

      const mockCreateInterface = vi.fn().mockReturnValue(mockInterface);
      const mockStdin = { isTTY: false } as NodeJS.ReadableStream & { isTTY?: boolean };

      const deps: StdinDependencies = {
        stdin: mockStdin,
        createReadlineInterface: mockCreateInterface,
      };

      await expect(readFilePathsFromStdin(cwd, deps)).rejects.toThrow(RepomixError);
      await expect(readFilePathsFromStdin(cwd, deps)).rejects.toThrow(
        'An unexpected error occurred while reading from stdin.',
      );
    });
  });
});
