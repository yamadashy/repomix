import path from 'node:path';
import strip from '@repomix/strip-comments';

export interface FileManipulator {
  removeComments(content: string): string;
  removeEmptyLines(content: string): string;
}

export const rtrimLines = (content: string): string => {
  let result = '';
  let copyFrom = 0;
  let start = 0;
  while (start < content.length) {
    const newline = content.indexOf('\n', start);
    const end = newline === -1 ? content.length : newline;
    if (end > start && /\s/.test(content[end - 1])) {
      // Keep earlier newlines outside trimEnd() even when this whole line is whitespace.
      result += content.slice(copyFrom, start) + content.slice(start, end).trimEnd();
      copyFrom = end;
    }
    start = end + 1;
  }
  return copyFrom === 0 ? content : result + content.slice(copyFrom);
};

// Language-agnostic, so output.removeEmptyLines also applies to files that have no
// comment manipulator (Markdown, JSON, plain text, ...).
export const removeEmptyLines = (content: string): string =>
  content
    .split('\n')
    .filter((line) => line.trim() !== '')
    .join('\n');

class BaseManipulator implements FileManipulator {
  removeComments(content: string): string {
    return content;
  }

  removeEmptyLines(content: string): string {
    return removeEmptyLines(content);
  }
}

class StripCommentsManipulator extends BaseManipulator {
  private language: string;

  constructor(language: string) {
    super();
    this.language = language;
  }

  removeComments(content: string): string {
    const result = strip(content, {
      language: this.language,
      preserveNewlines: true,
    });
    return rtrimLines(result);
  }
}

// The shared `javascript` profile is regex-based and mistakes `//` or `/*` inside a regex
// literal, a template literal, JSX text or after an empty `''` for a comment, cutting the
// rest of the line (#2044). The opt-in `js-scanner` scans those constructs instead. `jsx`
// must be off for `.ts`/`.mts`/`.cts`, where `<T>value` is a type assertion, not JSX.
// `typescript` is set for every TypeScript source, JSX or not, so TypeScript-only readings
// apply (`f<T>/x` is type arguments and a division in TypeScript, a comparison and a regex
// in JavaScript).
interface JsScannerOptions {
  jsx: boolean;
  typescript: boolean;
}

const stripJsComments = (content: string, { jsx, typescript }: JsScannerOptions): string =>
  strip(content, { language: 'js-scanner', jsx, typescript, preserveNewlines: true });

class JsScannerManipulator extends BaseManipulator {
  private options: JsScannerOptions;

  constructor(options: JsScannerOptions) {
    super();
    this.options = options;
  }

  removeComments(content: string): string {
    return rtrimLines(stripJsComments(content, this.options));
  }
}

class PhpManipulator extends StripCommentsManipulator {
  constructor() {
    super('php');
  }

  override removeComments(content: string): string {
    // Without an opening tag the whole file is markup, where `//` and `#` are literal text.
    return content.includes('<?') ? super.removeComments(content) : rtrimLines(content);
  }
}

const manipulators: Record<string, FileManipulator> = {
  '.c': new StripCommentsManipulator('c'),
  '.h': new StripCommentsManipulator('c'),
  '.hpp': new StripCommentsManipulator('cpp'),
  '.cpp': new StripCommentsManipulator('cpp'),
  '.cc': new StripCommentsManipulator('cpp'),
  '.cxx': new StripCommentsManipulator('cpp'),
  '.cs': new StripCommentsManipulator('csharp'),
  '.css': new StripCommentsManipulator('css'),
  '.dart': new StripCommentsManipulator('dart'),
  '.ex': new StripCommentsManipulator('elixir'),
  '.exs': new StripCommentsManipulator('elixir'),
  '.go': new StripCommentsManipulator('go'),
  '.html': new StripCommentsManipulator('html'),
  '.java': new StripCommentsManipulator('java'),
  '.js': new JsScannerManipulator({ jsx: true, typescript: false }),
  '.jsx': new JsScannerManipulator({ jsx: true, typescript: false }),
  '.mjs': new JsScannerManipulator({ jsx: true, typescript: false }),
  '.cjs': new JsScannerManipulator({ jsx: true, typescript: false }),
  '.mjsx': new JsScannerManipulator({ jsx: true, typescript: false }),
  '.kt': new StripCommentsManipulator('kotlin'),
  '.less': new StripCommentsManipulator('less'),
  '.lua': new StripCommentsManipulator('lua'),
  '.php': new PhpManipulator(),
  '.py': new StripCommentsManipulator('python'),
  '.rb': new StripCommentsManipulator('ruby'),
  '.rs': new StripCommentsManipulator('rust'),
  '.sass': new StripCommentsManipulator('sass'),
  '.scss': new StripCommentsManipulator('sass'),
  '.sh': new StripCommentsManipulator('shell'),
  '.sol': new StripCommentsManipulator('c'),
  '.sql': new StripCommentsManipulator('sql'),
  '.svelte': new StripCommentsManipulator('svelte'),
  '.swift': new StripCommentsManipulator('swift'),
  '.ts': new JsScannerManipulator({ jsx: false, typescript: true }),
  '.tsx': new JsScannerManipulator({ jsx: true, typescript: true }),
  '.mts': new JsScannerManipulator({ jsx: false, typescript: true }),
  '.cts': new JsScannerManipulator({ jsx: false, typescript: true }),
  '.mtsx': new JsScannerManipulator({ jsx: true, typescript: true }),
  '.vue': new StripCommentsManipulator('vue'),
  '.xml': new StripCommentsManipulator('xml'),
  '.yaml': new StripCommentsManipulator('yaml'),
  '.yml': new StripCommentsManipulator('yaml'),
};

// Extensions with a comment-removing manipulator, for tests that cover every language.
export const supportedCommentExtensions: readonly string[] = Object.keys(manipulators);

export const getFileManipulator = (filePath: string): FileManipulator | null => {
  // Match extensions case-insensitively so files with uppercase extensions
  // (e.g. `Main.JS`, `style.CSS`, `App.PY`) still get their comments and empty
  // lines stripped. This mirrors the lowercasing already done for tree-sitter
  // language detection in languageParser.ts.
  const ext = path.extname(filePath).toLowerCase();
  return manipulators[ext] || null;
};
