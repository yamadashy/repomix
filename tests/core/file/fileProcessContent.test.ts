import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { RepomixConfigMerged } from '../../../src/config/configSchema.js';
import type { CommentRemover } from '../../../src/core/file/fileManipulate.js';
import { getCommentRemover as realGetCommentRemover } from '../../../src/core/file/fileManipulate.js';
import { processContent } from '../../../src/core/file/fileProcessContent.js';
import type { RawFile } from '../../../src/core/file/fileTypes.js';
import { parseFile as realParseFile } from '../../../src/core/treeSitter/parseFile.js';
import { silenceLogger } from '../../testing/loggerDoubles.js';
import { createMockConfig } from '../../testing/testUtils.js';

describe('processContent', () => {
  const removeComments = vi.fn<CommentRemover>((content) => content.replace(/\/\/.*/g, ''));
  const getCommentRemover = vi.fn<(filePath: string) => CommentRemover | null>();
  const parseFile = vi.fn<typeof realParseFile>();
  const deps = { getCommentRemover, parseFile };

  beforeEach(() => {
    vi.resetAllMocks();
    silenceLogger();
    getCommentRemover.mockReturnValue(removeComments);
    parseFile.mockResolvedValue('parsed content');
  });

  it('should process content with default config', async () => {
    const rawFile: RawFile = {
      path: 'test.ts',
      content: 'const x = 1;\n\nconst y = 2;',
    };
    const config: RepomixConfigMerged = {
      output: {
        removeComments: false,
        removeEmptyLines: false,
        compress: false,
        showLineNumbers: false,
      },
    } as RepomixConfigMerged;

    const result = await processContent(rawFile, config, undefined, deps);
    expect(result).toBe('const x = 1;\n\nconst y = 2;');
    expect(removeComments).not.toHaveBeenCalled();
  });

  it('should remove comments when configured', async () => {
    const rawFile: RawFile = {
      path: 'test.ts',
      content: 'const x = 1; // comment\nconst y = 2;',
    };
    const config: RepomixConfigMerged = {
      output: {
        removeComments: true,
        removeEmptyLines: false,
        compress: false,
        showLineNumbers: false,
      },
    } as RepomixConfigMerged;

    const result = await processContent(rawFile, config, undefined, deps);
    expect(removeComments).toHaveBeenCalledWith(rawFile.content);
    expect(result).toBe('const x = 1;\nconst y = 2;');
  });

  it('should compress content using Tree-sitter when configured', async () => {
    const rawFile: RawFile = {
      path: 'test.ts',
      content: 'const x = 1;\nconst y = 2;',
    };
    const config: RepomixConfigMerged = {
      output: {
        removeComments: false,
        removeEmptyLines: false,
        compress: true,
        showLineNumbers: false,
      },
    } as RepomixConfigMerged;

    const result = await processContent(rawFile, config, undefined, deps);
    expect(parseFile).toHaveBeenCalledWith(rawFile.content, rawFile.path, config, undefined, rawFile.content);
    expect(result).toBe('parsed content');
  });

  it('compresses a long declaration before truncating its base64 string', async () => {
    const blob = 'AbcDef0123456789'.repeat(16);
    const rawFile = { path: 'blob.ts', content: `export const blob = '${blob}';` };
    const config = createMockConfig({ output: { compress: true, truncateBase64: true } });

    // Truncating first would make the declaration short enough to keep the initializer.
    expect(await processContent(rawFile, config, 'compress', { parseFile: realParseFile })).toBe('export const blob =');
  });

  it('recognizes Flow before stripping comments and compresses the stripped source', async () => {
    const file = { path: 'value.js', content: '// @flow\nexport type Id = string; // public ID\nconst hidden = 1;' };
    const config = createMockConfig({ output: { removeComments: true, compress: true } });

    expect(await processContent(file, config, undefined, { parseFile: realParseFile })).toBe(
      'export type Id = string;',
    );
  });

  it('keeps trailing spaces when the comment remover returns null and empty lines are kept', async () => {
    const rawFile = { path: 'map.mm', content: '<map>  \n</map>' };
    const config = createMockConfig({ output: { removeComments: true, removeEmptyLines: false } });

    expect(await processContent(rawFile, config)).toBe(rawFile.content);
  });

  it('passes blank lines to base64 truncation before dropping them and numbering the result', async () => {
    const rawFile = { path: 'a.ts', content: 'first  // note\n\nsecond' };
    const config = {
      output: { removeComments: true, removeEmptyLines: true, truncateBase64: true, showLineNumbers: true },
    } as RepomixConfigMerged;
    const truncateBase64Content = vi.fn(() => 'short  \n\nsecond');

    const result = await processContent(rawFile, config, 'full', { ...deps, truncateBase64Content });
    expect(truncateBase64Content).toHaveBeenCalledWith('first\n\nsecond');
    expect(result).toBe('1: short  \n2: second');
  });

  it('drops empty lines only after per-file compression, including when it falls back', async () => {
    const rawFile = { path: 'a.ts', content: 'first  // note\n\nsecond' };
    const config = { output: { removeComments: true, removeEmptyLines: true, compress: false } } as RepomixConfigMerged;
    getCommentRemover.mockImplementation(realGetCommentRemover);
    parseFile.mockResolvedValueOnce('signature  \n\nnext').mockResolvedValueOnce(undefined);

    expect(await processContent(rawFile, config, 'compress', deps)).toBe('signature  \nnext');
    expect(parseFile).toHaveBeenCalledWith('first\n\nsecond', rawFile.path, config, undefined, rawFile.content);
    expect(await processContent(rawFile, config, 'compress', deps)).toBe('first\nsecond');

    parseFile.mockRejectedValueOnce(new Error('Parse error'));
    expect(await processContent(rawFile, config, 'compress', deps)).toBe('first\nsecond');
  });

  it('drops empty lines from a file that cannot be compressed when comments are kept', async () => {
    const rawFile = { path: 'a.txt', content: 'first\n\nsecond' };
    const config = { output: { removeComments: false, removeEmptyLines: true, compress: true } } as RepomixConfigMerged;
    parseFile.mockResolvedValueOnce(undefined);

    expect(await processContent(rawFile, config, undefined, deps)).toBe('first\nsecond');
    expect(parseFile).toHaveBeenCalledWith(rawFile.content, rawFile.path, config, undefined, rawFile.content);
  });

  it('should handle Tree-sitter parse failure gracefully', async () => {
    const rawFile: RawFile = {
      path: 'test.ts',
      content: 'const x = 1;\nconst y = 2;',
    };
    const config: RepomixConfigMerged = {
      output: {
        removeComments: false,
        removeEmptyLines: false,
        compress: true,
        showLineNumbers: false,
      },
    } as RepomixConfigMerged;

    parseFile.mockResolvedValue(undefined);

    const result = await processContent(rawFile, config, undefined, deps);
    expect(result).toBe(rawFile.content);
  });

  it('should fall back to uncompressed content when parseFile throws', async () => {
    // Safety net: even though parseFile is designed not to throw, a thrown error
    // (e.g. a tree-sitter WASM abort) must not abort the whole pack. The file
    // degrades to its uncompressed content instead.
    const rawFile: RawFile = {
      path: 'test.ts',
      content: 'const x = 1;\nconst y = 2;',
    };
    const config: RepomixConfigMerged = {
      output: {
        removeComments: false,
        removeEmptyLines: false,
        compress: true,
        showLineNumbers: false,
      },
    } as RepomixConfigMerged;

    const error = new Error('Parse error');
    parseFile.mockRejectedValue(error);

    const result = await processContent(rawFile, config, undefined, deps);
    expect(result).toBe(rawFile.content);
  });

  it('should fall back to comment-stripped content when compression fails after removeComments', async () => {
    const rawFile: RawFile = {
      path: 'test.ts',
      content: 'const x = 1; // comment\nconst y = 2;',
    };
    const config: RepomixConfigMerged = {
      output: {
        removeComments: true,
        removeEmptyLines: false,
        compress: true,
        showLineNumbers: false,
      },
    } as RepomixConfigMerged;

    // Compression fails, so the fallback should be the already comment-stripped
    // content (the best available content at this stage), not the raw original.
    parseFile.mockResolvedValue(undefined);

    const result = await processContent(rawFile, config, undefined, deps);
    expect(removeComments).toHaveBeenCalledWith(rawFile.content);
    expect(parseFile).toHaveBeenCalledWith(
      'const x = 1;\nconst y = 2;',
      rawFile.path,
      config,
      undefined,
      rawFile.content,
    );
    expect(result).toBe('const x = 1;\nconst y = 2;');
  });

  it('should handle files without a comment remover', async () => {
    const rawFile: RawFile = {
      path: 'test.unknown',
      content: 'some content',
    };
    const config: RepomixConfigMerged = {
      output: {
        removeComments: true,
        removeEmptyLines: false,
        compress: false,
        showLineNumbers: false,
      },
    } as RepomixConfigMerged;

    getCommentRemover.mockReturnValue(null);

    const result = await processContent(rawFile, config, undefined, deps);
    expect(result).toBe('some content');
  });

  it('should compress based on the passed level even when global compress is off', async () => {
    const rawFile: RawFile = {
      path: 'test.ts',
      content: 'const x = 1;',
    };
    const config: RepomixConfigMerged = {
      output: {
        removeComments: false,
        removeEmptyLines: false,
        compress: false,
        showLineNumbers: false,
      },
    } as RepomixConfigMerged;

    const result = await processContent(rawFile, config, 'compress', deps);
    expect(parseFile).toHaveBeenCalledWith(rawFile.content, rawFile.path, config, undefined, rawFile.content);
    expect(result).toBe('parsed content');
  });

  it('should not compress when the passed level is "full" even if global compress is on', async () => {
    const rawFile: RawFile = {
      path: 'test.ts',
      content: 'const x = 1;',
    };
    const config: RepomixConfigMerged = {
      output: {
        removeComments: false,
        removeEmptyLines: false,
        compress: true,
        showLineNumbers: false,
      },
    } as RepomixConfigMerged;

    const result = await processContent(rawFile, config, 'full', deps);
    expect(parseFile).not.toHaveBeenCalled();
    expect(result).toBe('const x = 1;');
  });

  it('should fall back to resolving the level from config when none is passed', async () => {
    const rawFile: RawFile = {
      path: 'test.ts',
      content: 'const x = 1;',
    };
    const config: RepomixConfigMerged = {
      output: {
        removeComments: false,
        removeEmptyLines: false,
        compress: true,
        showLineNumbers: false,
      },
    } as RepomixConfigMerged;

    const result = await processContent(rawFile, config, undefined, deps);
    expect(parseFile).toHaveBeenCalledWith(rawFile.content, rawFile.path, config, undefined, rawFile.content);
    expect(result).toBe('parsed content');
  });
});
