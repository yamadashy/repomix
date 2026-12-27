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

// Matches a shell heredoc opener (`<<EOF`, `<<-EOF`, `<<'EOF'`, `<<"EOF"`), excluding the
// `<<<` herestring operator via the lookaround guards.
const HEREDOC_START = /(?<!<)<<(?!<)(-?)\s*(['"]?)([A-Za-z_][A-Za-z0-9_]*)\2/;
// Matches a YAML block scalar opener (`key: |`, `- >-`, etc.) — the `|`/`>` indicator must
// sit at a value position (right after a `:` or `-` introducer) and be the last non-comment
// token on the line, so a plain scalar that merely ends in `|`/`>` isn't mistaken for one.
// YAML 1.2 §8.1.1 allows the indentation and chomping indicators in either order (`|2-` or `|-2`).
const YAML_BLOCK_SCALAR_START = /[:-]\s+[|>](?:([1-9])[+-]?|[+-]([1-9])?)?\s*$/;

const getYamlBlockScalar = (line: string) => {
  const header = YAML_BLOCK_SCALAR_START.exec(line);
  if (!header) return null;

  // In `- key: |2` the key starts two columns in. A sequence marker can only
  // follow indentation and other sequence markers, never plain text like `some- |2`.
  const prefix = line.slice(0, header.index);
  const parentIndent = prefix.match(/^ *(?:- +)*/)?.[0].length ?? 0;
  if (line[header.index] === '-' && parentIndent !== header.index) return null;

  const digit = header[1] ?? header[2];
  return { parentIndent, contentIndent: digit ? parentIndent + Number(digit) : undefined };
};

// Shell and YAML use `#` line comments, but a `#` is only a comment at the start of a
// line or after whitespace — never inside `${x#y}`, `$#`, `a/b#c`, or a quoted string.
// The generic `perl` profile treats every unquoted `#` as a comment, silently corrupting
// these files (e.g. `${name##*/}` -> `${name`), so strip them with a boundary-aware scan.
// Shell heredoc bodies and YAML block-scalar bodies are literal content, not comments —
// tracked separately per line since they're line/indentation-based, not character-based.
class HashCommentManipulator extends BaseManipulator {
  private language: 'shell' | 'yaml';

  constructor(language: 'shell' | 'yaml') {
    super();
    this.language = language;
  }

  removeComments(content: string): string {
    const lines = content.split('\n');
    const output: string[] = [];
    let inSingle = false;
    let inDouble = false;
    let heredocDelimiter: string | null = null;
    let heredocStripLeadingTabs = false;
    let heredocCrlf = false;
    let blockScalar: ReturnType<typeof getYamlBlockScalar> = null;

    for (const line of lines) {
      if (heredocDelimiter !== null) {
        output.push(line);
        // A heredoc opened on a CRLF line closes at `EOF\r`; in an LF file that CR is body text.
        const bareLine = heredocCrlf && line.endsWith('\r') ? line.slice(0, -1) : line;
        const compareLine = heredocStripLeadingTabs ? bareLine.replace(/^\t+/, '') : bareLine;
        if (compareLine === heredocDelimiter) heredocDelimiter = null;
        continue;
      }

      if (blockScalar) {
        if (line.trim() === '') {
          output.push(line);
          continue;
        }
        // Without an explicit digit the first non-empty line sets the content indentation.
        const indent = line.match(/^ */)?.[0].length ?? 0;
        blockScalar.contentIndent ??= indent;
        if (indent > blockScalar.parentIndent && indent >= blockScalar.contentIndent) {
          output.push(line);
          continue;
        }
        blockScalar = null;
      }

      const processed = this.stripLineComment(line, inSingle, inDouble);
      inSingle = processed.inSingle;
      inDouble = processed.inDouble;
      output.push(processed.text);

      if (this.language === 'shell' && !inSingle && !inDouble) {
        const match = line.match(HEREDOC_START);
        if (match) {
          heredocStripLeadingTabs = match[1] === '-';
          heredocCrlf = line.endsWith('\r');
          heredocDelimiter = match[3];
        }
      } else if (this.language === 'yaml' && !inSingle && !inDouble) {
        blockScalar = getYamlBlockScalar(processed.text);
      }
    }

    return rtrimLines(output.join('\n'));
  }

  // Strips a trailing `#` comment from a single line, carrying quote state across lines
  // (shell/YAML both allow quoted strings to span multiple lines).
  private stripLineComment(line: string, inSingleIn: boolean, inDoubleIn: boolean) {
    let result = '';
    let inSingle = inSingleIn;
    let inDouble = inDoubleIn;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];

      if (inSingle) {
        result += char;
        if (char === "'") inSingle = false;
        continue;
      }
      if (inDouble) {
        if (char === '\\' && i + 1 < line.length) {
          result += char + line[i + 1];
          i++;
        } else {
          result += char;
          if (char === '"') inDouble = false;
        }
        continue;
      }

      if (char === '\\' && i + 1 < line.length) {
        result += char + line[i + 1];
        i++;
        continue;
      }
      if (char === "'" || char === '"') {
        // Shell opens a quoted string on any unescaped quote. YAML only starts a quoted
        // scalar when the quote sits at a value boundary — an apostrophe inside a plain
        // scalar (`note: it's fine  # x`) is literal and must not swallow the comment.
        const opensString = this.language === 'shell' || i === 0 || ' \t:-,[{'.includes(line[i - 1]);
        if (opensString) {
          if (char === "'") inSingle = true;
          else inDouble = true;
        }
        result += char;
        continue;
      }

      if (char === '#') {
        const prev = line[i - 1];
        if (i === 0 || prev === ' ' || prev === '\t') {
          // Rest of the line is a comment — drop it.
          break;
        }
      }

      result += char;
    }

    return { text: result, inSingle, inDouble };
  }
}

// Matches, in source order, either an HTML comment or a `<script>`/`<style>` element.
// Comments are matched too so a commented-out `<script>` stays part of the markup. The
// tag name must end at whitespace, `/` or `>` so `<style-preview>` is not a style block. The
// opening tag's attributes may contain a quoted `>` (e.g. Vue's `generic="T extends Foo<T>"`),
// and a self-closing `<script ... />` is rejected by the lookbehind since it has no body.
const SFC_SECTION =
  /<!--[\s\S]*?-->|<(script|style)(?=[\s/>])((?:[^>"']|"[^"]*"|'[^']*')*)(?<!\/)>([\s\S]*?)(<\/\1\s*>)/gi;
// One attribute of an opening tag: a name with an optional quoted or bare value. Walking
// whole attributes keeps `data-lang="tsx"` or a `lang=` inside another attribute's value
// from being read as the `lang` attribute.
const TAG_ATTRIBUTE = /([^\s=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;

const getLangAttribute = (attributes: string): string | undefined => {
  for (const [, name, doubleQuoted, singleQuoted, bare] of attributes.matchAll(TAG_ATTRIBUTE)) {
    if (name.toLowerCase() === 'lang') {
      return (doubleQuoted ?? singleQuoted ?? bare)?.trim().toLowerCase();
    }
  }
  return undefined;
};

// Vue and Svelte single-file components mix three languages. Running each language's
// stripper over the whole file let the JavaScript one cut every `//` in the markup
// (`Visit http://example.com`, `<img src=http://...>`) and in `<style>`, so strip each
// section with its own language instead: script bodies as JavaScript, style bodies as CSS
// (or SCSS/Sass/Less per `lang`), and the markup around them for HTML comments only.
// Opening and closing tags are copied through untouched.
class SfcManipulator extends BaseManipulator {
  removeComments(content: string): string {
    let result = '';
    let markupStart = 0;

    for (const match of content.matchAll(SFC_SECTION)) {
      const [section, tagName, attributes, body, closeTag] = match;
      if (tagName === undefined) continue; // An HTML comment, stripped with the markup.

      const openTag = section.slice(0, section.length - body.length - closeTag.length);
      result += this.stripMarkup(content.slice(markupStart, match.index));
      result += openTag + this.stripSection(tagName.toLowerCase(), attributes, body) + closeTag;
      markupStart = match.index + section.length;
    }
    result += this.stripMarkup(content.slice(markupStart));

    // Trim once at the end; trimming each section would also drop the indentation that
    // precedes a closing tag on its own line.
    return rtrimLines(result);
  }

  private stripMarkup(markup: string): string {
    return strip(markup, { language: 'html', preserveNewlines: true });
  }

  private stripSection(tagName: string, attributes: string, body: string): string {
    const lang = getLangAttribute(attributes);
    if (tagName === 'script') {
      // `lang="ts"` (or Svelte's `lang="typescript"`) turns JSX off so `<T>value` stays a type
      // assertion; plain JS, `jsx` and `tsx` scripts keep it on. `tsx` is TypeScript too.
      const isTs = lang === 'ts' || lang === 'typescript';
      return stripJsComments(body, { jsx: !isTs, typescript: isTs || lang === 'tsx' });
    }
    const language = lang === 'scss' || lang === 'sass' ? 'sass' : lang === 'less' ? 'less' : 'css';
    return strip(body, { language, preserveNewlines: true });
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
  '.php': new PhpManipulator(),
  '.py': new StripCommentsManipulator('python'),
  '.rb': new StripCommentsManipulator('ruby'),
  '.rs': new StripCommentsManipulator('rust'),
  '.sass': new StripCommentsManipulator('sass'),
  '.scss': new StripCommentsManipulator('sass'),
  '.sh': new HashCommentManipulator('shell'),
  '.sol': new StripCommentsManipulator('c'),
  '.sql': new StripCommentsManipulator('sql'),
  '.swift': new StripCommentsManipulator('swift'),
  '.ts': new JsScannerManipulator({ jsx: false, typescript: true }),
  '.tsx': new JsScannerManipulator({ jsx: true, typescript: true }),
  '.mts': new JsScannerManipulator({ jsx: false, typescript: true }),
  '.cts': new JsScannerManipulator({ jsx: false, typescript: true }),
  '.mtsx': new JsScannerManipulator({ jsx: true, typescript: true }),
  '.xml': new StripCommentsManipulator('xml'),
  '.yaml': new HashCommentManipulator('yaml'),
  '.yml': new HashCommentManipulator('yaml'),

  '.vue': new SfcManipulator(),
  '.svelte': new SfcManipulator(),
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
