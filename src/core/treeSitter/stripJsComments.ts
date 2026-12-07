import { type Language, Parser, type Tree } from 'web-tree-sitter';
import { logger } from '../../shared/logger.js';
import { loadLanguage } from './loadLanguage.js';

export type JsCommentLang = 'javascript' | 'typescript' | 'tsx';

export interface StripJsCommentsDeps {
  initParser: () => Promise<void>;
  loadLanguage: (lang: JsCommentLang) => Promise<Language>;
  createParser: () => Parser;
}

const defaultDeps: StripJsCommentsDeps = {
  initParser: () => Parser.init(),
  loadLanguage: (lang) => loadLanguage(lang),
  createParser: () => new Parser(),
};

interface CommentRange {
  start: number;
  end: number;
}

const LINE_TERMINATOR_REGEX = /\r\n|[\r\n\u2028\u2029]/g;
const IDENT_CHAR_REGEX = /[$\p{ID_Continue}]/u;

let parserInitPromise: Promise<void> | null = null;
const parserCache = new Map<JsCommentLang, Promise<Parser>>();

const mayContainJsComment = (content: string): boolean =>
  content.includes('//') || content.includes('/*') || content.includes('<!--') || content.includes('-->');

const ensureParserInit = async (initParser: () => Promise<void>): Promise<void> => {
  if (!parserInitPromise) {
    // Clear on failure so subsequent calls can retry initialization.
    parserInitPromise = initParser().catch((error: unknown) => {
      parserInitPromise = null;
      throw error;
    });
  }
  await parserInitPromise;
};

const getCachedParser = async (lang: JsCommentLang): Promise<Parser> => {
  let parserPromise = parserCache.get(lang);
  if (!parserPromise) {
    parserPromise = (async () => {
      await ensureParserInit(defaultDeps.initParser);
      const language = await defaultDeps.loadLanguage(lang);
      const parser = defaultDeps.createParser();
      parser.setLanguage(language);
      return parser;
    })().catch((error: unknown) => {
      if (parserCache.get(lang) === parserPromise) {
        parserCache.delete(lang);
      }
      throw error;
    });
    parserCache.set(lang, parserPromise);
  }
  return parserPromise;
};

const collectCommentRanges = (tree: Tree): CommentRange[] => {
  const ranges: CommentRange[] = [];
  const cursor = tree.walk();
  try {
    let reachedRoot = false;
    while (!reachedRoot) {
      const nodeType = cursor.nodeType;
      if (nodeType === 'comment' || nodeType === 'html_comment') {
        ranges.push({ start: cursor.startIndex, end: cursor.endIndex });
      } else if (cursor.gotoFirstChild()) {
        continue;
      }

      if (cursor.gotoNextSibling()) {
        continue;
      }

      while (true) {
        if (!cursor.gotoParent()) {
          reachedRoot = true;
          break;
        }
        if (cursor.gotoNextSibling()) {
          break;
        }
      }
    }
  } finally {
    cursor.delete();
  }
  return ranges;
};

const needsSeparatorSpace = (prevChar: string | undefined, nextChar: string | undefined): boolean => {
  if (!prevChar || !nextChar) {
    return false;
  }
  if (IDENT_CHAR_REGEX.test(prevChar) && IDENT_CHAR_REGEX.test(nextChar)) {
    return true;
  }
  if (prevChar >= '0' && prevChar <= '9' && nextChar === '.') {
    return true;
  }
  if (prevChar === '+' && nextChar === '+') {
    return true;
  }
  if (prevChar === '-' && nextChar === '-') {
    return true;
  }
  if (prevChar === '/' && (nextChar === '/' || nextChar === '*')) {
    return true;
  }
  if (prevChar === '<' && nextChar === '!') {
    return true;
  }
  return false;
};

const removeCommentRanges = (content: string, ranges: CommentRange[]): string => {
  if (ranges.length === 0) {
    return content;
  }

  let output = '';
  let lastIndex = 0;

  for (let i = 0; i < ranges.length; i++) {
    const { start, end } = ranges[i];
    output += content.slice(lastIndex, start);

    const commentText = content.slice(start, end);
    const terminators = commentText.match(LINE_TERMINATOR_REGEX);
    if (terminators) {
      output += terminators.join('');
    } else {
      // Defer token-merge check across directly adjacent comments (e.g. `return/*a*//*b*/1`)
      // until the last comment in the run so `nextChar` is the real following token.
      const nextRange = ranges[i + 1];
      if (!nextRange || nextRange.start !== end) {
        const prevChar = output.length > 0 ? output[output.length - 1] : undefined;
        const nextChar = content[end];
        if (needsSeparatorSpace(prevChar, nextChar)) {
          output += ' ';
        }
      }
    }

    lastIndex = end;
  }

  output += content.slice(lastIndex);
  return output;
};

/**
 * Strip comments from JavaScript, TypeScript, JSX, or TSX source using tree-sitter.
 *
 * Returns `undefined` if tree-sitter fails to initialize or parse the input so callers
 * can fall back to `@repomix/strip-comments` rather than aborting the pack.
 */
export const stripJsComments = async (
  content: string,
  lang: JsCommentLang,
  deps?: StripJsCommentsDeps,
): Promise<string | undefined> => {
  if (!mayContainJsComment(content)) {
    return content;
  }

  let tree: Tree | null | undefined;
  let ownedParser: Parser | null = null;
  try {
    let parser: Parser;
    if (deps) {
      await deps.initParser();
      const language = await deps.loadLanguage(lang);
      ownedParser = deps.createParser();
      ownedParser.setLanguage(language);
      parser = ownedParser;
    } else {
      parser = await getCachedParser(lang);
    }

    tree = parser.parse(content);
    if (!tree) {
      logger.warn(`Failed to parse ${lang} content for comment removal; falling back to regex stripper`);
      return undefined;
    }

    const ranges = collectCommentRanges(tree);
    return removeCommentRanges(content, ranges);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    logger.warn(`Failed to strip ${lang} comments with tree-sitter, falling back: ${message}`);
    return undefined;
  } finally {
    tree?.delete();
    ownedParser?.delete();
  }
};

/**
 * Dispose all cached JS/TS comment parsers. Called on worker termination.
 */
export const cleanupJsCommentParsers = async (): Promise<void> => {
  const pending = Array.from(parserCache.values());
  parserCache.clear();
  parserInitPromise = null;

  await Promise.all(
    pending.map(async (parserPromise) => {
      try {
        const parser = await parserPromise;
        parser.delete();
      } catch (err) {
        logger.debug('JS comment parser dispose skipped', err);
      }
    }),
  );
};
