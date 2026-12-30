import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import { CHUNK_SEPARATOR, parseFile } from '../../../src/core/treeSitter/parseFile.js';
import { createMockConfig } from '../../testing/testUtils.js';

const config = createMockConfig();

// The golden fixtures cover every supported language and serve as the seed corpus.
const fixturesDir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures');
const fixtures = fs
  .readdirSync(fixturesDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .flatMap((langDir) =>
    fs
      .readdirSync(path.join(fixturesDir, langDir.name))
      .filter((fileName) => !fileName.endsWith('.expected'))
      .map((fileName) => ({
        filePath: fileName,
        content: fs.readFileSync(path.join(fixturesDir, langDir.name, fileName), 'utf8'),
        // Source fragments that the compressed output must keep (none for fixtures).
        mustKeep: [] as string[],
      })),
  )
  .sort((a, b) => a.filePath.localeCompare(b.filePath));

type Source = (typeof fixtures)[number];

// Parameters are written on the definition line, or one per line with a trailing comma
// (or without one, for languages whose grammar rejects it).
const layoutArb = fc.constantFrom('inline', 'multiline');
const joinParams = (params: string[], layout: string, indent: string, trailingComma = true): string =>
  layout === 'inline' || params.length === 0
    ? params.join(', ')
    : `\n${params.map((param) => `${indent}${param}`).join(',\n')}${trailingComma ? ',' : ''}\n`;

// Python function and class definitions, with non-ASCII identifiers (PEP 3131).
const pythonNameArb = fc.constantFrom('f', 'run_task', '_helper2', '日本', 'café', 'λ', 'données');
const pythonParamArb = fc
  .record({
    name: fc.constantFrom('x', 'value', '名前', 'ñ'),
    type: fc.option(fc.constantFrom('int', 'dict[str, int]', '"Foo"', 'Callable[[int], str]'), { nil: undefined }),
    defaultValue: fc.option(fc.constantFrom('1', 'None', '{"a": 1}', 'lambda v: v'), { nil: undefined }),
  })
  .map(({ name, type, defaultValue }) => {
    const annotated = type ? `${name}: ${type}` : name;
    return defaultValue === undefined ? annotated : `${annotated}${type ? ' = ' : '='}${defaultValue}`;
  });
const uniqueParams = (paramArb: fc.Arbitrary<string>) =>
  fc.uniqueArray(paramArb, { maxLength: 3, selector: (param) => param.split(/[\s:=]/)[0] });
const pythonSourceArb: fc.Arbitrary<Source> = fc
  .record({
    name: pythonNameArb,
    params: uniqueParams(pythonParamArb),
    returnType: fc.option(fc.constantFrom('int', 'dict[str, "日本"]', 'None'), { nil: undefined }),
    isAsync: fc.boolean(),
    decorator: fc.option(fc.constantFrom('@staticmethod', '@app.route("/x")'), { nil: undefined }),
    className: fc.option(pythonNameArb, { nil: undefined }),
    bases: uniqueParams(fc.constantFrom('Base', 'Generic[T]', 'metaclass=Meta')),
    layout: layoutArb,
  })
  .map(({ name, params, returnType, isAsync, decorator, className, bases, layout }) => {
    const indent = className ? '    ' : '';
    const definition = `${isAsync ? 'async ' : ''}def ${name}(${joinParams(params, layout, `${indent}    `)})${
      returnType ? ` -> ${returnType}` : ''
    }:`;
    const lines = [
      ...(className ? [`class ${className}${bases.length > 0 ? `(${joinParams(bases, layout, '    ')})` : ''}:`] : []),
      ...(decorator ? [`${indent}${decorator}`] : []),
      `${indent}${definition}`,
      `${indent}    return 1`,
    ];
    return {
      filePath: 'generated.py',
      content: `${lines.join('\n')}\n`,
      mustKeep: [
        `def ${name}(`,
        ...params,
        ...(returnType ? [`-> ${returnType}`] : []),
        ...(className ? [`class ${className}`, ...bases] : []),
      ],
    };
  });

// Go functions and methods whose parameter and result types contain braces.
const goNameArb = fc.constantFrom('F', 'run', 'Ωmega', '日本');
const goParamArb = fc.constantFrom(
  'x int',
  'v interface{}',
  'fn func(int) error',
  'm map[string]struct{}',
  'opts ...any',
);
const goSourceArb: fc.Arbitrary<Source> = fc
  .record({
    name: goNameArb,
    params: uniqueParams(goParamArb),
    result: fc.option(fc.constantFrom('error', '(int, error)', 'interface{}', 'map[string]interface{}'), {
      nil: undefined,
    }),
    receiver: fc.option(fc.constantFrom('(s *Server)', '(c Cache[K])'), { nil: undefined }),
    layout: layoutArb,
  })
  .map(({ name, params, result, receiver, layout }) => {
    const signature = `func ${receiver ? `${receiver} ` : ''}${name}(${joinParams(params, layout, '\t')})${
      result ? ` ${result}` : ''
    }`;
    return {
      filePath: 'generated.go',
      content: `package main\n\n${signature} {\n\treturn\n}\n`,
      mustKeep: [`${name}(`, ...params, ...(result ? [result] : []), ...(receiver ? [receiver] : [])],
    };
  });

// TypeScript classes whose type parameters or heritage contain braces, and functions with
// parameters split across lines.
const tsNameArb = fc.constantFrom('C', 'Repo', '日本', 'Café');
const tsGenericsArb = fc.option(fc.constantFrom('<T>', '<T extends {id: string}>', '<T = {}>', '<K extends keyof T>'), {
  nil: undefined,
});
const tsClassArb: fc.Arbitrary<Source> = fc
  .record({
    name: tsNameArb,
    generics: tsGenericsArb,
    heritage: fc.option(fc.constantFrom('extends Base', 'extends Base<{a: 1}>', 'implements I<{b: 2}>'), {
      nil: undefined,
    }),
    prefix: fc.constantFrom('', 'export ', 'export abstract ', 'export default '),
    heritageOnNextLine: fc.boolean(),
  })
  .map(({ name, generics, heritage, prefix, heritageOnNextLine }) => {
    const header = `${prefix}class ${name}${generics ?? ''}`;
    const headerLines = heritage
      ? heritageOnNextLine
        ? `${header}\n  ${heritage} {`
        : `${header} ${heritage} {`
      : `${header} {`;
    return {
      filePath: 'generated.ts',
      content: `${headerLines}\n  x = 1;\n}\n`,
      mustKeep: [`class ${name}${generics ?? ''}`, ...(heritage ? [heritage] : [])],
    };
  });
const tsFunctionArb: fc.Arbitrary<Source> = fc
  .record({
    name: tsNameArb,
    generics: tsGenericsArb,
    params: uniqueParams(fc.constantFrom('x: number', 'opts: {a: string}', 'cb: () => void', '{ y }: Y')),
    returnType: fc.option(fc.constantFrom('void', '{ok: boolean}', 'Promise<日本>'), { nil: undefined }),
    layout: layoutArb,
  })
  .map(({ name, generics, params, returnType, layout }) => ({
    filePath: 'generated.ts',
    content: `export function ${name}${generics ?? ''}(${joinParams(params, layout, '  ')})${
      returnType ? `: ${returnType}` : ''
    } {\n  return;\n}\n`,
    mustKeep: [`function ${name}${generics ?? ''}(`, ...params, ...(returnType ? [`: ${returnType}`] : [])],
  }));

// Functions of the languages compressed by the default strategy (and JavaScript), with
// parameter, return and base types that contain brackets. `render` lays out one
// declaration from its parts; `returnFragment` is how the return type appears in it.
interface FunctionSpec {
  filePath: string;
  names: string[];
  params: string[];
  returnTypes: string[];
  trailingComma: boolean;
  indent: string;
  render: (name: string, params: string, returnType: string | undefined, variant: boolean) => string;
  returnFragment?: (returnType: string) => string;
}
const functionArb = (spec: FunctionSpec): fc.Arbitrary<Source> =>
  fc
    .record({
      name: fc.constantFrom(...spec.names),
      params: uniqueParams(fc.constantFrom(...spec.params)),
      returnType:
        spec.returnTypes.length > 0
          ? fc.option(fc.constantFrom(...spec.returnTypes), { nil: undefined })
          : fc.constant(undefined),
      // Each spec uses it for one layout choice, such as a return type on its own line
      variant: fc.boolean(),
      layout: layoutArb,
    })
    .map(({ name, params, returnType, variant, layout }) => ({
      filePath: spec.filePath,
      content: spec.render(name, joinParams(params, layout, spec.indent, spec.trailingComma), returnType, variant),
      mustKeep: [`${name}(`, ...params, ...(returnType ? [(spec.returnFragment ?? ((type) => type))(returnType)] : [])],
    }));

const functionSpecs: FunctionSpec[] = [
  {
    filePath: 'generated.rs',
    names: ['f', 'run_task', 'café', '日本'],
    params: ['x: i32', 'v: Vec<u8>', 'm: &mut HashMap<String, ()>', 'f: impl Fn(i32) -> i32'],
    returnTypes: ['i32', 'Result<(), E>', 'impl Iterator<Item = u8>'],
    trailingComma: true,
    indent: '        ',
    render: (name, params, returnType, inImpl) => {
      const fn = `pub fn ${name}(${params})${returnType ? ` -> ${returnType}` : ''} {\n    todo!()\n}`;
      return inImpl ? `impl S {\n    ${fn.replaceAll('\n', '\n    ')}\n}\n` : `${fn}\n`;
    },
    returnFragment: (type) => `-> ${type}`,
  },
  {
    filePath: 'Generated.java',
    names: ['run', 'getValue', 'café', '日本'],
    params: ['int x', 'Map<String, List<Integer>> m', 'final Object o', 'Function<int[], ?> f'],
    returnTypes: ['int', 'List<Map<String, Integer>>', '<T> T'],
    trailingComma: false,
    indent: '      ',
    render: (name, params, returnType, isAbstract) =>
      `abstract class A {\n  ${isAbstract ? 'abstract ' : 'public '}${returnType ?? 'void'} ${name}(${params})${
        isAbstract ? ';' : ' throws IOException {\n    return;\n  }'
      }\n}\n`,
  },
  {
    filePath: 'Generated.cs',
    names: ['Run', 'GetValue', 'Café', '日本'],
    params: ['int x', 'string s = "{"', 'List<int> xs', 'Dictionary<string, int[]> map'],
    returnTypes: ['int', 'Task<List<int>>', 'IEnumerable<(int, string)>'],
    trailingComma: false,
    indent: '        ',
    render: (name, params, returnType, sameLineBrace) =>
      `class A\n{\n    public ${returnType ?? 'void'} ${name}(${params})${sameLineBrace ? ' {' : '\n    {'}\n        return;\n    }\n}\n`,
  },
  {
    filePath: 'generated.php',
    names: ['run', 'get_value', 'café', '日本'],
    params: ['int $x', '?string $s = null', 'array $a = []', 'callable $cb'],
    returnTypes: ['int', '?array', 'static'],
    trailingComma: true,
    indent: '        ',
    render: (name, params, returnType, inClass) => {
      const fn = `function ${name}(${params})${returnType ? `: ${returnType}` : ''} {\n    return 1;\n}`;
      return `<?php\n${inClass ? `class A {\n    public ${fn.replaceAll('\n', '\n    ')}\n}` : fn}\n`;
    },
    returnFragment: (type) => `: ${type}`,
  },
  {
    filePath: 'generated.rb',
    names: ['run', 'value?', 'save!', 'café'],
    params: ['a', 'value', 'opts = {}'],
    returnTypes: [],
    trailingComma: false,
    indent: '      ',
    render: (name, params, _returnType, inClass) => {
      const method = `def ${name}(${params})\n  1\nend`;
      return inClass ? `class A < B\n  ${method.replaceAll('\n', '\n  ')}\nend\n` : `${method}\n`;
    },
  },
  {
    filePath: 'generated.swift',
    names: ['run', 'getValue', 'café', '日本'],
    params: ['a: Int', '_ b: [String: Int]', 'cb: @escaping (Int) -> Void', 'x: Int = 1'],
    returnTypes: ['Int', '[String: [Int]]', '(Int) -> Void'],
    trailingComma: false,
    indent: '        ',
    render: (name, params, returnType, isStatic) =>
      `class A {\n    ${isStatic ? 'static ' : ''}func ${name}(${params})${
        returnType ? ` -> ${returnType}` : ''
      } {\n        return\n    }\n}\n`,
    returnFragment: (type) => `-> ${type}`,
  },
  {
    filePath: 'generated.c',
    names: ['f', 'run_task', 'parse2'],
    params: ['int a', 'const char *s', 'struct s *p', 'void (*cb)(int)'],
    returnTypes: ['int', 'static int', 'const char *', 'struct s *'],
    trailingComma: false,
    indent: '    ',
    // The return type is written on the line above the name (GNU style) or before it
    render: (name, params, returnType, ownLine) =>
      `${returnType ?? 'void'}${ownLine ? '\n' : ' '}${name}(${params})\n{\n  return;\n}\n`,
  },
  {
    filePath: 'generated.h',
    names: ['f', 'run_task', 'parse2'],
    params: ['int a', 'const char *s', 'struct s *p', 'void (*cb)(int)'],
    returnTypes: ['int', 'extern int', 'const char *'],
    trailingComma: false,
    indent: '    ',
    render: (name, params, returnType, ownLine) =>
      `${returnType ?? 'void'}${ownLine ? '\n' : ' '}${name}(${params});\n`,
  },
  {
    filePath: 'generated.cpp',
    names: ['f', 'Foo::run', 'run_task'],
    params: ['int a', 'const std::string &s', 'std::vector<std::pair<int, int>> v', 'std::function<void(int)> cb'],
    returnTypes: ['int', 'static std::map<int, int>', 'auto'],
    trailingComma: false,
    indent: '    ',
    render: (name, params, returnType, ownLine) =>
      `${returnType ?? 'void'}${ownLine ? '\n' : ' '}${name}(${params}) {\n  return;\n}\n`,
  },
  {
    filePath: 'generated.dart',
    names: ['run', 'getValue', 'parse2'],
    params: ['int a', 'String? s', 'List<Map<String, int>> xs', 'void Function(int) cb'],
    returnTypes: ['int', 'Future<List<int>>', 'Map<String, int>'],
    trailingComma: true,
    indent: '    ',
    render: (name, params, returnType, inClass) => {
      const fn = `${returnType ?? 'void'} ${name}(${params}) {\n  return;\n}`;
      return inClass ? `class A {\n  ${fn.replaceAll('\n', '\n  ')}\n}\n` : `${fn}\n`;
    },
  },
  {
    filePath: 'generated.ex',
    names: ['run', 'valid?', 'save!', 'café'],
    params: ['a', 'value \\\\ 1', '%{id: id}', '{:ok, x}'],
    // Elixir has no return types; guards are the part written after the parameters
    returnTypes: ['is_integer(a)', 'is_map(a) and a != %{}'],
    trailingComma: false,
    indent: '        ',
    render: (name, params, guard, isPrivate) =>
      `defmodule A do\n  ${isPrivate ? 'defp' : 'def'} ${name}(${params})${guard ? ` when ${guard}` : ''} do\n    1\n  end\nend\n`,
    returnFragment: (guard) => `when ${guard}`,
  },
  {
    // Real-world layout: a @spec above the head and the guard on its own line
    filePath: 'generated.exs',
    names: ['fetch', 'valid?', 'put!', 'café'],
    params: ['map', 'key \\\\ nil', '%{id: id}', '[head | tail]'],
    returnTypes: ['is_map(map)', 'is_map(map) and\n             is_list(tail)'],
    trailingComma: false,
    indent: '        ',
    render: (name, params, guard, withSpec) =>
      `defmodule A do\n${withSpec ? '  @spec f(term()) ::\n          term()\n' : ''}  def ${name}(${params})${
        guard ? `\n      when ${guard}` : ''
      } do\n    1\n  end\nend\n`,
    returnFragment: (guard) => `when ${guard}`,
  },
  {
    filePath: 'generated.sol',
    names: ['run', 'getValue', 'transfer2'],
    params: ['uint a', 'address to', 'bytes calldata data', 'string memory s'],
    returnTypes: ['uint', 'bool, uint', 'string memory'],
    trailingComma: false,
    indent: '        ',
    render: (name, params, returnType, isView) =>
      `contract C {\n    function ${name}(${params}) public${isView ? ' view' : ''}${
        returnType ? ` returns (${returnType})` : ''
      } {\n    }\n}\n`,
    returnFragment: (type) => `returns (${type})`,
  },
  {
    filePath: 'generated.js',
    names: ['f', 'runTask', 'café', '日本'],
    params: ['x', '{ a, b }', '[c] = []', 'cb = () => {}'],
    returnTypes: [],
    trailingComma: true,
    indent: '  ',
    render: (name, params, _returnType, isAsync) =>
      `export ${isAsync ? 'async ' : ''}function ${name}(${params}) {\n  return;\n}\n`,
  },
];

// Class headers whose base list is written on the next line.
const classHeaderArb: fc.Arbitrary<Source> = fc
  .record({
    name: fc.constantFrom('A', 'Repo', 'Café'),
    lang: fc.constantFrom(
      { filePath: 'Generated.java', heritage: 'extends Base<Map<K, V>>', body: ' {\n  int x;\n}\n' },
      { filePath: 'Generated.cs', heritage: ': Base, IRepo<int>', body: '\n{\n    int x;\n}\n' },
      { filePath: 'generated.swift', heritage: ': Base, P', body: ' {\n    var x = 1\n}\n' },
      { filePath: 'generated.php', heritage: 'extends Base implements I', body: ' {\n    public $x;\n}\n' },
    ),
    heritageOnNextLine: fc.boolean(),
  })
  .map(({ name, lang, heritageOnNextLine }) => ({
    filePath: lang.filePath,
    content: `${lang.filePath.endsWith('.php') ? '<?php\n' : ''}class ${name}${heritageOnNextLine ? '\n    ' : ' '}${
      lang.heritage
    }${lang.body}`,
    mustKeep: [`class ${name}`, lang.heritage],
  }));

// CSS rules whose selector list may span lines.
const cssRuleArb: fc.Arbitrary<Source> = fc
  .record({
    selectors: fc.uniqueArray(fc.constantFrom('.a', '#main > p', 'a:hover', 'ul li + li', '[data-x="{"]', '.café'), {
      minLength: 1,
      maxLength: 3,
    }),
    selectorsOnOwnLines: fc.boolean(),
    bodyOnOwnLines: fc.boolean(),
  })
  .map(({ selectors, selectorsOnOwnLines, bodyOnOwnLines }) => ({
    filePath: 'generated.css',
    content: `${selectors.join(selectorsOnOwnLines ? ',\n' : ', ')} ${
      bodyOnOwnLines ? '{\n  color: red;\n}' : '{ color: red; }'
    }\n`,
    mustKeep: selectors,
  }));

// Elixir DSL declarations in a module body (Phoenix router, Ecto schema, ExUnit),
// optionally nested in structural blocks. Each declaration keeps its own line.
const elixirDslArb: fc.Arbitrary<Source> = fc
  .record({
    kind: fc.constantFrom(
      { outer: 'scope "/", MyAppWeb', inner: ['get "/", PageController, :home', 'live "/users", UserLive.Index'] },
      { outer: 'pipeline :browser', inner: ['plug :accepts, ["html"]', 'plug :fetch_session'] },
      { outer: 'schema "posts"', inner: ['field :title, :string', 'belongs_to :author, User', 'timestamps()'] },
      { outer: 'describe "create/1"', inner: ['test "works", %{conn: conn}', 'setup [:create_user]'] },
    ),
    wrappers: fc.subarray(['scope "/api"', 'if Mix.env() == :dev'], { maxLength: 2 }),
    count: fc.integer({ min: 1, max: 3 }),
    moduleName: fc.constantFrom('MyAppWeb.Router', 'MyApp.Post', 'MyApp.PostTest'),
  })
  .map(({ kind, wrappers, count, moduleName }) => {
    const inner = kind.inner.slice(0, count);
    const lines = [...wrappers, kind.outer].map((head, depth) => `${'  '.repeat(depth + 1)}${head} do`);
    const depth = wrappers.length + 2;
    // A do block on an inner declaration is a body (e.g. a test), so its statements are dropped
    const body = inner.map(
      (decl) =>
        `${'  '.repeat(depth)}${decl}${decl.startsWith('test') ? ' do\n' + '  '.repeat(depth + 1) + 'assert 1 + 1 == 2\n' + '  '.repeat(depth) + 'end' : ''}`,
    );
    const ends = lines.map((_, i) => `${'  '.repeat(lines.length - i)}end`);
    return {
      filePath: 'generated.ex',
      content: `defmodule ${moduleName} do\n${[...lines, ...body, ...ends].join('\n')}\nend\n`,
      mustKeep: [`defmodule ${moduleName} do`, ...wrappers, kind.outer, ...inner],
    };
  });

const kotlinSourceArb: fc.Arbitrary<Source> = fc
  .record({
    receiver: fc.constantFrom('', 'String.', 'List<T>.'),
    params: uniqueParams(fc.constantFrom('value: Int', 'name: String', 'flag: Boolean')),
    layout: layoutArb,
    body: fc.constantFrom('= "hidden"', '{\n  return "hidden"\n}'),
  })
  .map(({ receiver, params, layout, body }) => {
    const head = `fun ${receiver === 'List<T>.' ? '<T> ' : ''}${receiver}format`;
    return {
      filePath: 'generated.kt',
      content: `${head}(${joinParams(params, layout, '  ')}): String ${body}\n`,
      mustKeep: [head, ...params, '): String'],
    };
  });

const luaSourceArb: fc.Arbitrary<Source> = fc
  .record({
    head: fc.constantFrom('function run', 'local function run', 'function M:run', 'M.run = function'),
    params: uniqueParams(fc.constantFrom('value', 'key', 'options')),
    layout: layoutArb,
    variadic: fc.boolean(),
  })
  .map(({ head, params, layout, variadic }) => {
    const args = variadic ? [...params, '...'] : params;
    return {
      filePath: 'generated.lua',
      content: `local M = {}\n${head}(${joinParams(args, layout, '  ', false)})\n  return true\nend\n`,
      mustKeep: ['local M = {', head, ...args, ')'],
    };
  });

const rustImplArb = fc
  .tuple(fc.boolean(), layoutArb, fc.constantFrom('Reader', 'crate::Reader<T>'))
  .map(([unsafe, layout, trait]) => {
    const mustKeep = [unsafe ? 'unsafe impl<T>' : 'impl<T>', trait, 'for Wrapper<T>', 'where T: Clone'];
    const header = mustKeep.join(layout === 'inline' ? ' ' : '\n');
    return { filePath: 'impl.rs', content: `${header} {\n    fn read(&self) {}\n}`, mustKeep };
  });

const generatedSourceArb = fc.oneof(
  rustImplArb,
  pythonSourceArb,
  goSourceArb,
  tsClassArb,
  tsFunctionArb,
  ...functionSpecs.map(functionArb),
  classHeaderArb,
  cssRuleArb,
  elixirDslArb,
  kotlinSourceArb,
  luaSourceArb,
);
const sourceArb = fc.oneof(fc.constantFrom(...fixtures), generatedSourceArb);

// CRLF on every line, or on a random subset of lines.
const withCrlf = (content: string, crlfLines: boolean[] | 'all'): string =>
  content
    .split('\n')
    .map((line, i, all) =>
      i < all.length - 1 && (crlfLines === 'all' || crlfLines[i % Math.max(crlfLines.length, 1)]) ? `${line}\r` : line,
    )
    .join('\n');
const crlfArb = fc.oneof(fc.constant('all' as const), fc.array(fc.boolean(), { minLength: 1, maxLength: 8 }));

const compress = async (source: Source, content = source.content): Promise<string> => {
  const result = await parseFile(content, source.filePath, config);
  expect(typeof result).toBe('string');
  return result as string;
};

describe('parseFile (property)', () => {
  test('keeps exactly the function expression signature across parameter layouts', async () => {
    await fc.assert(
      fc.property(
        fc.constantFrom('js', 'jsx', 'ts', 'tsx'),
        fc.constantFrom('const', 'let', 'var', 'export const', 'export let', 'export var'),
        fc.constantFrom('function', 'async function', 'function*', 'async function*'),
        fc.constantFrom('', ' load'),
        uniqueParams(fc.constantFrom('id', '{ name }', 'options = {}', 'cb = () => 1')),
        layoutArb,
        async (ext, binding, kind, name, params, layout) => {
          const signature = `${binding} read = ${kind}${name}(${joinParams(params, layout, '  ')})`;
          expect(await parseFile(`${signature} { return hidden(); };`, `a.${ext}`, config)).toBe(signature);
        },
      ),
    );
  });

  test('compressing CRLF input gives the LF output with CRs', async () => {
    await fc.assert(
      fc.property(sourceArb, crlfArb, async (source, crlfLines) => {
        const lfOutput = await compress(source);
        const crlfOutput = await compress(source, withCrlf(source.content, crlfLines));
        expect(crlfOutput.replaceAll('\r', '')).toBe(lfOutput);
      }),
    );
  });

  test('every emitted line is taken from a line of the input', async () => {
    await fc.assert(
      fc.property(sourceArb, async (source) => {
        const inputLines = source.content.split('\n');
        for (const line of (await compress(source)).split('\n')) {
          if (line !== CHUNK_SEPARATOR) {
            expect(inputLines.some((inputLine) => inputLine.includes(line.trim()))).toBe(true);
          }
        }
      }),
    );
  });

  test('signatures keep their name, parameters and types without returning the body', async () => {
    await fc.assert(
      fc.property(generatedSourceArb, async (source) => {
        const output = await compress(source);
        for (const fragment of source.mustKeep) {
          expect(output).toContain(fragment);
        }
        // A pass-through would satisfy both the fragment and line-origin checks.
        // In these generated functions a return statement only occurs in a body.
        expect(output).not.toMatch(/^\s*return\b/m);
      }),
    );
  });

  test('keeps the same method under every declaring class in source order', async () => {
    await fc.assert(
      fc.property(
        fc.constantFrom('py', 'ts', 'js', 'tsx'),
        fc.uniqueArray(tsNameArb, { minLength: 2, maxLength: 4 }),
        pythonNameArb,
        crlfArb,
        async (ext, classes, name, crlfLines) => {
          const signature = ext === 'py' ? `def ${name}(self)` : `${name}()`;
          const source = classes
            .map((owner, i) =>
              ext === 'py'
                ? `class ${owner}:\n    ${signature}:\n        return ${i}`
                : `class ${owner} {\n  ${signature} {\n    return ${i};\n  }\n}`,
            )
            .join('\n');
          const result = await parseFile(withCrlf(source, crlfLines), `classes.${ext}`, config);
          const headers = result?.split(/\r?\n/).filter((line) => line !== CHUNK_SEPARATOR);
          expect(headers).toEqual(classes.flatMap((owner) => [`class ${owner}`, signature]));
        },
      ),
    );
  });
});
