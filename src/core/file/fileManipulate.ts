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

const byExtension = new Map<string, FileManipulator>();
const byName = new Map<string, FileManipulator>();
const register = (keys: string[], manipulator: FileManipulator) => {
  for (const key of keys) {
    const table = key.startsWith('.') ? byExtension : byName;
    table.set(key.toLowerCase(), manipulator);
  }
};

for (const [language, keys] of Object.entries(languages)) {
  register(keys, new StripCommentsManipulator(language));
}
register(['.php'], new PhpManipulator());
register(['.js', '.jsx', '.mjs', '.cjs', '.mjsx'], new JsScannerManipulator({ jsx: true, typescript: false }));
register(['.ts', '.mts', '.cts'], new JsScannerManipulator({ jsx: false, typescript: true }));
register(['.tsx', '.mtsx'], new JsScannerManipulator({ jsx: true, typescript: true }));

// Decide only when stripping comments so ambiguous files can pass through unchanged.
const byContent = (select: (content: string) => FileManipulator | null): FileManipulator => ({
  removeComments: (content) => select(content)?.removeComments(content) ?? content,
  removeEmptyLines,
});

const cpp = new StripCommentsManipulator('cpp');
register(['.hpp', '.cpp', '.cc', '.cxx', '.hh', '.hxx', '.hlsl', '.hlsli', '.cu', '.ino'], cpp);
// FreeMind maps and Objective-C++ share .mm.
register(
  ['.mm'],
  byContent((content) => (/^\s*</.test(content) ? null : cpp)),
);

// Rez headers and preprocessed Dockerfile templates use # for directives as well as comments.
const preprocessorConditional = /^[ \t]*#[ \t]*(?:ifn?def|endif)\b/m;

const r = new StripCommentsManipulator('r');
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

const c = new StripCommentsManipulator('c');
register(['.c', '.h', '.sol', '.proto', '.glsl', '.vert', '.frag', '.shader', '.cginc'], c);
const matlab = new StripCommentsManipulator('matlab');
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

const perl = new StripCommentsManipulator('perl');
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

export const getFileManipulator = (filePath: string): FileManipulator | null => {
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
