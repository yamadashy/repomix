import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import type { Language, Parser } from 'web-tree-sitter';
import {
  cleanupJsCommentParsers,
  type StripJsCommentsDeps,
  stripJsComments,
} from '../../../src/core/treeSitter/stripJsComments.js';
import { silenceLogger } from '../../testing/loggerDoubles.js';

describe('stripJsComments', () => {
  beforeEach(() => {
    silenceLogger();
  });

  afterEach(async () => {
    await cleanupJsCommentParsers();
  });

  test('skips WASM initialization when input has no comment delimiters', async () => {
    const deps: StripJsCommentsDeps = {
      initParser: vi.fn(),
      loadLanguage: vi.fn(),
      createParser: vi.fn(),
    };

    const input = "const x = 1;\nconst y = 'hello';";
    const result = await stripJsComments(input, 'typescript', deps);

    expect(result).toBe(input);
    expect(deps.initParser).not.toHaveBeenCalled();
    expect(deps.loadLanguage).not.toHaveBeenCalled();
    expect(deps.createParser).not.toHaveBeenCalled();
  });

  test('returns undefined when parser.parse returns null and disposes temporary parser', async () => {
    const deleteParser = vi.fn();
    const fakeParser = {
      setLanguage: vi.fn(),
      parse: vi.fn().mockReturnValue(null),
      delete: deleteParser,
    } as unknown as Parser;

    const deps: StripJsCommentsDeps = {
      initParser: vi.fn().mockResolvedValue(undefined),
      loadLanguage: vi.fn().mockResolvedValue({} as Language),
      createParser: vi.fn().mockReturnValue(fakeParser),
    };

    const result = await stripJsComments('const x = 1; // comment', 'javascript', deps);

    expect(result).toBeUndefined();
    expect(deleteParser).toHaveBeenCalledTimes(1);
  });

  test('returns undefined when WASM initialization or parsing throws', async () => {
    const deps: StripJsCommentsDeps = {
      initParser: vi.fn().mockRejectedValue(new Error('WASM init failed')),
      loadLanguage: vi.fn(),
      createParser: vi.fn(),
    };

    const result = await stripJsComments('const x = 1; // comment', 'tsx', deps);
    expect(result).toBeUndefined();
  });

  test('disposes cached parsers via cleanupJsCommentParsers and reinitializes cleanly', async () => {
    const first = await stripJsComments("const a = '';\nconst b = 'https://example.com'; // c", 'typescript');
    expect(first).toBe("const a = '';\nconst b = 'https://example.com'; ");

    await cleanupJsCommentParsers();

    const second = await stripJsComments('const ok = true; // after cleanup', 'typescript');
    expect(second).toBe('const ok = true; ');
  });
});
