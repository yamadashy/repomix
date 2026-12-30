import path from 'node:path';
import strip from '@repomix/strip-comments';
import type { RepomixConfigMerged } from '../../config/configSchema.js';

// With dropEmptyLines, every remover must also discard blank lines, even if it keeps comments.
export type CommentRemover = (content: string, dropEmptyLines?: boolean) => string;

// Base64 truncation runs on the main thread and must precede empty-line removal.
export const shouldRemoveEmptyLinesInWorker = (output: RepomixConfigMerged['output']): boolean =>
  output.removeEmptyLines && !output.truncateBase64;

// Copy unchanged runs together. A line is blank exactly when trimEnd() leaves nothing,
// even when we need to keep trailing whitespace (including CR) on nonblank lines.
export const tidyLines = (
  content: string,
  { trimEnds, dropEmptyLines }: { trimEnds: boolean; dropEmptyLines: boolean },
): string => {
  let result = '';
  let copyFrom = 0;
  let start = 0;
  while (start < content.length) {
    const newline = content.indexOf('\n', start);
    const end = newline === -1 ? content.length : newline;
    const line = content.slice(start, end);
    const body = line.trimEnd();
    if (dropEmptyLines && body === '') {
      result += content.slice(copyFrom, start);
      copyFrom = end + 1;
    } else if (trimEnds && body.length !== line.length) {
      result += content.slice(copyFrom, start) + body;
      copyFrom = end;
    }
    start = end + 1;
  }
  result += content.slice(copyFrom);
  // A final LF belongs to the last kept line, even if blank lines followed it.
  return dropEmptyLines && result.endsWith('\n') ? result.slice(0, -1) : result;
};

export const rtrimLines = (content: string, dropEmptyLines = false): string =>
  tidyLines(content, { trimEnds: true, dropEmptyLines });

// Language-agnostic, so output.removeEmptyLines also applies to files that have no
// comment remover (Markdown, JSON, plain text, ...).
export const removeEmptyLines = (content: string): string =>
  tidyLines(content, { trimEnds: false, dropEmptyLines: true });

const stripWith =
  (language: string): CommentRemover =>
  (content, dropEmptyLines) =>
    rtrimLines(strip(content, { language, preserveNewlines: true }), dropEmptyLines);

// The shared `javascript` profile is regex-based and mistakes `//` or `/*` inside a regex
// literal, a template literal, JSX text or after an empty `''` for a comment, cutting the
// rest of the line (#2044). The opt-in `js-scanner` scans those constructs instead. `jsx`
// must be off for `.ts`/`.mts`/`.cts`, where `<T>value` is a type assertion, not JSX.
// `typescript` is set for every TypeScript source, JSX or not, so TypeScript-only readings
// apply (`f<T>/x` is type arguments and a division in TypeScript, a comparison and a regex
// in JavaScript).
const stripWithJsScanner =
  (options: { jsx: boolean; typescript: boolean }): CommentRemover =>
  (content, dropEmptyLines) =>
    rtrimLines(strip(content, { language: 'js-scanner', ...options, preserveNewlines: true }), dropEmptyLines);

const stripPhp = stripWith('php');
const removePhpComments: CommentRemover = (content, dropEmptyLines) => {
  // Without an opening tag the whole file is markup, where `//` and `#` are literal text.
  return content.includes('<?') ? stripPhp(content, dropEmptyLines) : rtrimLines(content, dropEmptyLines);
};

// Keys starting with a dot are extensions. Other keys match the entire basename.
const languages: Record<string, string[]> = {
  batch: ['.bat', '.cmd'],
  cmake: ['.cmake', 'CMakeLists.txt'],
  csharp: ['.cs'],
  css: ['.css'],
  dart: ['.dart'],
  dockerfile: ['.dockerfile', 'Dockerfile', 'Containerfile'],
  elixir: ['.ex', '.exs'],
  go: ['.go'],
  graphql: ['.graphql', '.gql'],
  groovy: ['.groovy', '.gradle', 'Jenkinsfile'],
  haskell: ['.hs'],
  hcl: ['.tf', '.tfvars', '.hcl'],
  html: ['.html', '.htm'],
  // Java's quoted strings and escapes protect comment markers in JSON strings.
  java: ['.java', '.jsonc', '.json5'],
  kotlin: ['.kt', '.kts'],
  less: ['.less'],
  lua: ['.lua'],
  makefile: ['.mk', 'Makefile', 'GNUmakefile', 'Makefile.am'],
  nix: ['.nix'],
  powershell: ['.ps1', '.psm1', '.psd1'],
  python: ['.py', '.pyi', '.gd'],
  ruby: [
    '.rb',
    '.rake',
    '.gemspec',
    '.podspec',
    'config.ru',
    'Gemfile',
    'Rakefile',
    'Podfile',
    'Vagrantfile',
    'Brewfile',
    'Fastfile',
  ],
  rust: ['.rs'],
  sass: ['.sass', '.scss'],
  scala: ['.scala', '.sbt', '.sc'],
  shell: ['.sh', '.bash', '.ksh', '.zsh'],
  sql: ['.sql'],
  svelte: ['.svelte'],
  swift: ['.swift'],
  toml: ['.toml'],
  vue: ['.vue'],
  xml: ['.xml', '.xsl', '.xslt', '.svg'],
  yaml: ['.yaml', '.yml'],
  zig: ['.zig'],
};

const byExtension = new Map<string, CommentRemover>();
const byName = new Map<string, CommentRemover>();
const register = (keys: string[], removeComments: CommentRemover) => {
  for (const key of keys) {
    const table = key.startsWith('.') ? byExtension : byName;
    table.set(key.toLowerCase(), removeComments);
  }
};

for (const [language, keys] of Object.entries(languages)) {
  register(keys, stripWith(language));
}
register(['.php'], removePhpComments);
register(['.js', '.jsx', '.mjs', '.cjs', '.mjsx'], stripWithJsScanner({ jsx: true, typescript: false }));
register(['.ts', '.mts', '.cts'], stripWithJsScanner({ jsx: false, typescript: true }));
register(['.tsx', '.mtsx'], stripWithJsScanner({ jsx: true, typescript: true }));

// Decide only when stripping comments so ambiguous files can pass through unchanged.
const byContent =
  (select: (content: string) => CommentRemover | null): CommentRemover =>
  (content, dropEmptyLines) => {
    const remove = select(content);
    if (remove) return remove(content, dropEmptyLines);
    return dropEmptyLines ? removeEmptyLines(content) : content;
  };

const cpp = stripWith('cpp');
register(['.hpp', '.cpp', '.cc', '.cxx', '.hh', '.hxx', '.hlsl', '.hlsli', '.cu', '.ino'], cpp);
// FreeMind maps and Objective-C++ share .mm.
register(
  ['.mm'],
  byContent((content) => (/^\s*</.test(content) ? null : cpp)),
);

// Rez headers and preprocessed Dockerfile templates use # for directives as well as comments.
const preprocessorConditional = /^[ \t]*#[ \t]*(?:ifn?def|endif)\b/m;

const r = stripWith('r');
const rezInclude = /^[ \t]*#[ \t]*include[ \t]*(?:"[^"\r\n\u2028\u2029]+"|<[^>\r\n\u2028\u2029]+>)/m;
const rezResource = /^[ \t]*(?:resource|data|type|read)[ \t]+'.{4}'/m;
const rebolHeader = /^[ \t]*REBOL\s*\[/im;
register(
  ['.r'],
  byContent((content) =>
    preprocessorConditional.test(content) ||
    rezInclude.test(content) ||
    rezResource.test(content) ||
    rebolHeader.test(content)
      ? null
      : r,
  ),
);

const c = stripWith('c');
register(['.c', '.h', '.sol', '.proto', '.glsl', '.vert', '.frag', '.shader', '.cginc'], c);
const matlab = stripWith('matlab');
const objectiveC = /^[ \t]*(?:#[ \t]*(?:import|include)\b|@(?:implementation|interface|class|protocol)\b)/m;
const mercuryDirective = /^[ \t]*:-[ \t]/m;
const matlabDeclaration = /^[ \t]*(?:function|classdef)\b/m;
const matlabComment = /^[ \t]*%(?:[ \t%{!]|$)/m;
const cComment = /(?:^|[;{}])[ \t]*\/[*/]/m;
register(
  ['.m'],
  byContent((content) => {
    if (mercuryDirective.test(content)) return null;
    if (objectiveC.test(content)) return c;
    // A Wolfram comment. MATLAB has `(*.csv)` in file filters.
    if (/^[^%\r\n\u2028\u2029]*\(\*(?![.)])/m.test(content)) return null;
    // A percent line in a C block comment is not enough to identify MATLAB.
    if (cComment.test(content)) return null;
    // MATLAB help lines like %SQUARE resemble MUMPS labels outside a function or class.
    const comment = matlabDeclaration.test(content) ? /^[ \t]*%/m : matlabComment;
    return comment.test(content) ? matlab : null;
  }),
);

const perl = stripWith('perl');
const perlShebang = /^#!.*\bperl/;
// A leading % is left out, because it starts a comment in Prolog.
const perlStatement =
  /^[ \t]*(?:(?:use|package|require|sub)[ \t].*[;{]|(?:my|our|local)[ \t]*(?:\([ \t]*)?[$@%]\S|[$@][a-zA-Z_])/m;
// A clause with :-, a fact such as `parent(tom, bob).` or a block comment.
const prolog = /^(?:[^#\r\n\u2028\u2029]*:-|[a-z]\w*\(.*\)\.[ \t]*$|[ \t]*\/\*)/m;
register(['.pm'], perl);
register(
  ['.pl'],
  byContent((content) => {
    if (perlShebang.test(content)) return perl;
    // Prolog uses # as an operator, so anything that looks like it stays as it is.
    return perlStatement.test(content) && !prolog.test(content) ? perl : null;
  }),
);

// The first instruction of a Dockerfile is always ARG or FROM.
// Python can start with `from x import y` or assign to a variable named ARG.
const isDockerfile = (content: string): boolean => {
  const firstLine = /^[ \t]*([^\s#].*)/m.exec(content)?.[1] ?? '';
  return /^(?:ARG[ \t]+(?:\w|\\$)|FROM(?![ \t]+\S+[ \t]+import\b)[ \t])/i.test(firstLine);
};

const dockerfile = byName.get('dockerfile') ?? null;
const dockerfileVariant = byContent((content) => (preprocessorConditional.test(content) ? null : dockerfile));

export const supportedCommentExtensions: readonly string[] = [...byExtension.keys()];
export const supportedCommentFileNames: readonly string[] = [...byName.keys()];

export const getCommentRemover = (filePath: string): CommentRemover | null => {
  const name = path.basename(filePath).toLowerCase();
  const ext = path.extname(name);
  // Dockerfile.dev and Dockerfile.build.local are common, but Dockerfile.md is documentation.
  if (/^dockerfile\..+/.test(name) && !['.md', '.mdx', '.rst', '.txt'].includes(ext)) {
    const fallback = byExtension.get(ext);
    // Syntax highlighters often ship a JavaScript module named dockerfile.js.
    return fallback ? byContent((content) => (isDockerfile(content) ? dockerfile : fallback)) : dockerfileVariant;
  }
  return byName.get(name) ?? byExtension.get(ext) ?? null;
};
