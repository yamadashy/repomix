import * as fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import { parseFile } from '../../../src/core/treeSitter/parseFile.js';
import { createMockConfig } from '../../testing/testUtils.js';

const compress = (content: string, filePath: string) => parseFile(content, filePath, createMockConfig());

describe('parseFile signatures', () => {
  test.each(['ts', 'tsx', 'mts', 'cts'])('keeps named generator declarations in .%s', async (ext) => {
    const signatures = [
      'export function* ids<T extends { id: string }>(\n  item: T,\n): Generator<{ id: string }>',
      'export async function* pages(url: string)',
      'function* local()',
      'export default function* named()',
    ];
    const source = signatures.map((signature) => `${signature} { yield hidden(); }`).join('\n');
    expect(await compress(source, `a.${ext}`)).toBe(signatures.join('\n'));
  });

  test('keeps generators in namespaces and nested functions like ordinary declarations', async () => {
    const source = `namespace Iterators {
  export function* values() {
    function* nested() { yield 1; }
    yield* nested();
  }
}`;
    expect(await compress(source, 'a.ts')).toBe('export function* values()\n⋮----\nfunction* nested()');
  });

  test('keeps declarations after a generator on the same row', async () => {
    const generator = 'export function* ids() { yield 1; }';
    expect(await compress(`${generator} export class C {}`, 'a.ts')).toBe('export function* ids()\nexport class C');
    const withArrow = `${generator} export const next = () => 42;`;
    expect(await compress(withArrow, 'a.ts')).toContain('export const next = () =>');
    expect(await compress(withArrow, 'a.js')).toBe('export function* ids()');
    expect(await compress(`// @flow\n${withArrow}`, 'a.js')).toBe('// @flow\nexport function* ids()');
  });

  describe.each(['js', 'jsx', 'ts', 'tsx'])('function expressions and default exports in .%s', (ext) => {
    const file = `a.${ext}`;

    test('keeps a nested binding with a multiline signature and its leading comment', async () => {
      const source = `function setup() {
  // Load a record
  const read = async function load(
    { id },
    options = {}
  ) { return fetch(id, options); };
}`;
      expect(await compress(source, file)).toBe(
        'function setup()\n⋮----\n// Load a record\nconst read = async function load(\n    { id },\n    options = {}\n  )',
      );
    });

    test('keeps a later function declarator', async () => {
      const source = 'let ready = false,\n  start = function ({ item }) { return item; };';
      expect(await compress(source, file)).toMatch(/start = function \(\{ item \}\)$/);
    });

    test('stops at each body when two functions share a declaration', async () => {
      const source = 'let f = function (x) { return x; },\n\n  g = function ({ y }) { return y; };';
      expect(await compress(source, file)).toBe('let f = function (x)\n⋮----\ng = function ({ y })');
    });

    test.each(['export const\n  read = function (x)', 'var read =\n  function* items(x)'])(
      'prints a split binding once in %s',
      async (signature) => {
        expect(await compress(`${signature} { return x; };`, file)).toBe(signature);
      },
    );

    test.each([
      'var next = function* (items)',
      'export let read = function (id)',
      'export default function (id)',
      'export default async function* (items)',
      'export default ({ value }) =>',
    ])('stops at the body of %s', async (signature) => {
      expect(await compress(`${signature} { return hidden(); }`, file)).toBe(signature);
    });

    test('keeps a decorated anonymous default class above its members', async () => {
      const source = '// View\n@register()\nexport default class extends Base {\n  render() { return hidden(); }\n}';
      expect(await compress(source, file)).toBe(
        '// View\n@register()\nexport default class extends Base\n⋮----\nrender()',
      );
    });

    test('keeps an empty anonymous default class', async () => {
      expect(await compress('export default class {}', file)).toBe('export default class');
    });

    test('keeps a default export on a shared row without pulling in the preceding body', async () => {
      const source = 'function f() { return hidden(); } export default () => 2;';
      expect(await compress(source, file)).toBe('function f()\nexport default () =>');
    });

    test('omits a binding inside a single-line default export', async () => {
      const source = 'export default () => { hidden(); const f = function() {}; return f; }';
      expect(await compress(source, file)).toBe('export default () =>');
    });

    test('keeps a decorator between the default export and its class', async () => {
      expect(await compress('export default\n@register()\nclass {}', file)).toBe('export default @register()\nclass');
    });
  });

  test.each(['js', 'ts'])(
    'does not pull in a long prefix or displace a nested signature in a .%s bundle',
    async (ext) => {
      const prefix = `init("${'x'.repeat(120)}");var a=1,b=function()`;
      expect(await compress(`${prefix}{return 1;};`, `bundle.${ext}`)).toBe('');
      expect(await compress(`${prefix}{function keep(){}}`, `bundle.${ext}`)).toBe(`${prefix}{function keep()`);
    },
  );

  test('keeps a multiline typed default arrow without its expression body', async () => {
    const signature = 'export default async (\n  { id }: { id: number },\n): Promise<Item> =>';
    expect(await compress(`${signature} fetchItem(id);`, 'a.ts')).toBe(signature);
  });

  describe.each(['ts', 'js'])('same-line functions in .%s', (extension) => {
    test.each(['const outer = () =>', 'function outer()', 'export const outer = () =>'])(
      'omits inner statements from %s',
      async (signature) => {
        const source = `${signature} { initialize(); const inner = () => 1; }`;
        expect(await compress(source, `a.${extension}`)).toBe(signature);
      },
    );

    test('keeps a method starting on the last row of another signature', async () => {
      const source = 'class A {\n  a(\n    x\n  ) { const y = x; } b() {}\n}';
      expect(await compress(source, `a.${extension}`)).toContain('b()');
    });

    test('keeps adjacent methods without a variable declaration', async () => {
      const param = extension === 'ts' ? 'x: number' : 'x';
      const source = `class A {\n  a() { return 1; } b(${param}) { return x; }\n}`;
      expect(await compress(source, `a.${extension}`)).toContain(`a() { return 1; } b(${param})`);
    });
  });

  test.each(['ts', 'tsx'])('keeps an arrow after a non-function declarator in .%s', async (extension) => {
    const source = 'const flag = true,\n  load = (id: number) => id';
    expect(await compress(source, `a.${extension}`)).toBe('const flag = true,\n⋮----\nload = (id: number)');
  });

  test('keeps later arrows in a single TypeScript declaration', async () => {
    const source = `const first = (x: number) => {
  return x;
},
second = (y: number) => {
  return y;
};`;
    expect(await compress(source, 'a.ts')).toBe('const first = (x: number) =>\n⋮----\nsecond = (y: number) =>');
  });

  test('does not include an earlier arrow body in a later function expression', async () => {
    const source = 'const a = () => {\n  return hidden();\n},\n  b = function (x) { return x; };';
    expect(await compress(source, 'a.ts')).toBe('const a = () =>\n⋮----\nb = function (x)');
  });

  test('keeps an overload name on the line after function', async () => {
    const output = await compress('function\nread(x: string): string\nfunction read(x: string) { return x; }', 'a.ts');
    expect(output).toContain('read(x: string): string');
  });

  describe.each(['ts', 'js'])('curried arrows in .%s', (extension) => {
    const typed =
      extension === 'ts' ? 'export const typed: Middleware' : '/** @type {Middleware} */\nexport const typed';
    test.each([
      [`${typed} = (store) => (next) => (action) =>`, '{ return next(action); }'],
      ['const load = (id) => async (dispatch) =>', '{ await dispatch(id); }'],
      ['const send = (store) =>\n  (next) =>\n    (action) =>', '{ return next(action); }'],
      ['const add = (a) => (b) =>', 'a + b;'],
    ])('keeps all parameters in %s', async (signature, body) => {
      expect(await compress(`${signature} ${body}`, `a.${extension}`)).toBe(signature);
    });
  });

  describe.each(['tsx', 'jsx', 'js'])('JSX comments in .%s', (extension) => {
    const signature = 'const Card = (view = <div>{/* note */}</div>) =>';
    const trailing = 'const value = 1; // note';
    test.each([
      ['<div>\n  {/* note */}\n</div>', '{/* note */}'],
      ['<div>\n  {/* first\n   second */}\n</div>', '{/* first\n   second */}'],
      ['<div>\n  <p>error</p> {/* note */}\n</div>', ''],
      ['<input ref={r} /* note */ onChange={update} />', ''],
      ['<input ref={r}\n  // note\n  onChange={update} />', '// note'],
      ['const Card = () => <div>{/* a long comment beside the signature */}</div>', 'const Card = () =>'],
      [`${signature} null`, signature],
      [trailing, trailing],
    ])('compresses %s', async (source, expected) => {
      expect(await compress(source, `view.${extension}`)).toBe(expected);
    });
  });

  describe('TypeScript classes', () => {
    test('keeps a function sharing the first row of a multiline class', async () => {
      const source = 'function run() {} class C<T,\n  U> extends Base<T, U> {}';
      expect(await compress(source, 'a.ts')).toBe('function run()\nclass C<T,\nU> extends Base<T, U>');
    });

    test('keeps type parameters, comments and every implemented interface before the class body', async () => {
      const source = `@Service()
export abstract class Page<
  T extends { id: string },
  U
>
  extends Base<T>
  /* lifecycle */
  implements
    OnInit,
    OnDestroy
{
  run() { hidden(); }
}`;
      expect(await compress(source, 'a.ts')).toBe(
        '@Service()\nexport abstract class Page<\nT extends { id: string },\nU\n>\nextends Base<T>\n/* lifecycle */\nimplements\nOnInit,\nOnDestroy\n⋮----\nrun()',
      );
    });

    test('keeps multiline type arguments and a field on the opening row of a class expression', async () => {
      const source = 'const C = class extends Base<\r\n  One,\r\n  Two\r\n> { value = 1; }';
      expect(await compress(source, 'a.ts')).toBe('const C = class extends Base<\nOne,\nTwo\n>\n⋮----\nvalue = 1');
    });

    test('keeps a JavaScript base on its own row when the class name is also split', async () => {
      const source = 'class\n  Page\n  extends\n    Parent {\n  run() { hidden(); }\n}';
      expect(await compress(source, 'a.js')).toBe('class\nPage\nextends\nParent\n⋮----\nrun()');
    });

    test('keeps Flow type arguments without pulling in a method during recovery from empty arguments', async () => {
      const source = `// @flow
class Page extends Base<
  Props,
  State
> {}
class Child extends Page<> {
  run(x: Options<>): number { return 1; }
}
function after() { next(); }`;
      const output = await compress(source, 'a.js');
      expect(output).toContain('class Page extends Base<\nProps,\nState\n>');
      expect(output).toContain('run(x: Options<>): number\n⋮----\nfunction after()');
      expect(output).not.toContain('return 1');
    });

    test('preserves every type across line breaks in a class header', async () => {
      const gap = fc.constantFrom(' ', '\n  ', '\r\n    ');
      await fc.assert(
        fc.property(fc.tuple(gap, gap, gap, gap, gap), async ([a, b, c, d, e]) => {
          const header = `export class Foo${a}extends Base<${b}One,${c}Two>${d}implements A,${e}B`;
          const output = await compress(`${header} {\n  run() { hidden(); }\n}`, 'a.ts');
          expect(output?.replace(/\s+/g, ' ')).toBe(
            'export class Foo extends Base< One, Two> implements A, B ⋮---- run()',
          );
        }),
      );
    });

    test('keeps braces in type parameters and heritage before the class body', async () => {
      expect(await compress('class C<T extends {id: string}> {\n  x = 1;\n}\n', 'a.ts')).toBe(
        'class C<T extends {id: string}>\n⋮----\nx = 1',
      );
      expect(await compress('export class Baz\n  extends Base<{a: 1}> {\n  x = 1;\n}\n', 'a.ts')).toBe(
        'export class Baz\nextends Base<{a: 1}>\n⋮----\nx = 1',
      );
      expect(await compress('class E<T = {}>\n  implements I {\n  x = 1;\n}\n', 'a.ts')).toBe(
        'class E<T = {}>\nimplements I\n⋮----\nx = 1',
      );
      expect(await compress('class D extends mixin({ a: 1 }) {}\n', 'a.js')).toBe('class D extends mixin({ a: 1 })');
    });

    test('keeps adjacent class headers separate from the preceding class body', async () => {
      expect(await compress('export class A { private x = 42; } export class B {}\n', 'a.ts')).toBe(
        'export class A\nprivate x = 42\nexport class B',
      );
      expect(await compress('class A { x = 42; } class B\n  extends Base {}\n', 'a.ts')).toBe(
        'class A\nx = 42\nclass B\nextends Base',
      );
      expect(await compress('switch (x) {\n  case 1: class A {}\n}\n', 'a.ts')).toBe('class A');
    });

    test('drops the opening brace of a class header with CRLF line endings', async () => {
      // `.` does not match the CR left at the end of each line
      expect(await compress('class Bar {\r\n  x = 1;\r\n}\r\n', 'a.ts')).toBe('class Bar\n⋮----\nx = 1');
      expect(await compress('export class Baz\r\n  extends Base {\r\n  x = 1;\r\n}\r\n', 'a.ts')).toBe(
        'export class Baz\nextends Base\n⋮----\nx = 1',
      );
    });
  });

  describe('Go functions', () => {
    test('keeps braces in parameter and result types', async () => {
      expect(await compress('package main\n\nfunc F(x interface{}) error {\n\treturn nil\n}\n', 'a.go')).toBe(
        'package main\n⋮----\nfunc F(x interface{}) error',
      );
      expect(
        await compress(
          'package main\n\nfunc (s *S) G(\n\tm map[string]struct{},\n) map[string]interface{} {\n\treturn nil\n}\n',
          'a.go',
        ),
      ).toBe('package main\n⋮----\nfunc (s *S) G(\n\tm map[string]struct{},\n) map[string]interface{}');
    });
  });

  describe('Python definitions', () => {
    test('keeps decorated Python headers with CRLF line endings', async () => {
      const header = '@route(\r\n    "/items",\r\n)\r\ndef items(\r\n    x: int,\r\n)';
      expect(await compress(`${header}:\r\n    pass\r\n`, 'a.py')).toBe(header);
    });

    test('keeps functions whose signature spans several lines', async () => {
      const source = [
        'class A:',
        '    @staticmethod',
        '    def f(',
        '        x: int,',
        '        cb=lambda v: v,',
        '    ) -> dict[str, int]:',
        '        return {}',
        '',
      ].join('\n');
      expect(await compress(source, 'a.py')).toBe(
        'class A\n⋮----\n@staticmethod\n    def f(\n        x: int,\n        cb=lambda v: v,\n    ) -> dict[str, int]',
      );
    });

    test('takes a multi-line header to its colon even when a default contains "):"', async () => {
      expect(await compress('def 日本(x="):",\n    y=1,\n):\n    return y\n', 'a.py')).toBe(
        'def 日本(x="):",\n    y=1,\n)',
      );
    });

    test('keeps base classes split across lines', async () => {
      expect(await compress('class A(\n    Base,\n    metaclass=Meta,\n):\n    pass\n', 'a.py')).toBe(
        'class A(\n    Base,\n    metaclass=Meta,\n)',
      );
    });

    test('keeps functions with non-ASCII names', async () => {
      expect(await compress('def 日本(x):\n    return x\n\nasync def café(y) -> int:\n    return y\n', 'a.py')).toBe(
        'def 日本(x)\n⋮----\nasync def café(y) -> int',
      );
    });
  });

  describe('declarations using the default strategy', () => {
    test('keep parameters, return types and base lists split across lines', async () => {
      expect(await compress('pub fn add(\n    x: i32,\n    y: i32,\n) -> i32 {\n    x + y\n}\n', 'a.rs')).toBe(
        'pub fn add(\n    x: i32,\n    y: i32,\n) -> i32 {',
      );
      expect(
        await compress('class A {\n  void run(int a,\n      int b) throws E {\n    f();\n  }\n}\n', 'A.java'),
      ).toBe('class A {\nvoid run(int a,\n      int b) throws E {');
      expect(await compress('class Foo extends Bar\n    implements Baz {\n}\n', 'A.java')).toBe(
        'class Foo extends Bar\n    implements Baz {',
      );
      expect(await compress('<?php\nfunction f(\n    int $a\n): int {\n    return $a;\n}\n', 'a.php')).toBe(
        'function f(\n    int $a\n): int {',
      );
    });

    test('stop before a body that opens its own line', async () => {
      expect(
        await compress('class A\n{\n    int Run(int a,\n        int b)\n    {\n        return a;\n    }\n}\n', 'a.cs'),
      ).toBe('class A\n⋮----\nint Run(int a,\n        int b)');
      expect(await compress('class A < B\n  # doc\n  def run(a,\n          b)\n    a\n  end\nend\n', 'a.rb')).toBe(
        'class A < B\n# doc\ndef run(a,\n          b)',
      );
    });

    test('keep a C return type written on the line above the name', async () => {
      expect(await compress('static int\nfoo(int a,\n    int b)\n{\n  return a;\n}\n', 'a.c')).toBe(
        'static int\nfoo(int a,\n    int b)',
      );
      expect(await compress('int\nbar(void);\n\nint x;\n', 'a.h')).toBe('int\nbar(void);\n⋮----\nint x;');
      // A comment between the type and the name is emitted first, so the header
      // starts after it rather than repeating it
      expect(await compress('int\n// hi\nf(void);\n', 'a.h')).toBe('// hi\nf(void);');
      // The return type row is not repeated when an earlier chunk emitted it
      expect(await compress('/* a\n */ static int\nfoo(void)\n{\n  return 1;\n}\n', 'a.c')).toBe(
        '/* a\n */ static int\nfoo(void)',
      );
    });

    test('keep Dart function parameters split across lines', async () => {
      expect(await compress('int run(\n  int a,\n  int b,\n) {\n  return a;\n}\n', 'a.dart')).toBe(
        'int run(\n  int a,\n  int b,\n) {',
      );
      expect(await compress('class A {\n  void m(\n    int a,\n  );\n}\n', 'a.dart')).toBe(
        'class A {\nvoid m(\n    int a,\n  );',
      );
    });

    test('keep the parameter list of declarations without a body', async () => {
      expect(await compress('int add(int a,\n        int b);\n', 'a.h')).toBe('int add(int a,\n        int b);');
      expect(await compress('class C {\n  int m(int a,\n        int b);\n};\n', 'a.cpp')).toBe(
        'class C {\nint m(int a,\n        int b);',
      );
      expect(await compress('abstract class A {\n  abstract void g(int a,\n      int b);\n}\n', 'A.java')).toBe(
        'abstract class A {\nabstract void g(int a,\n      int b);',
      );
    });
  });

  describe('CSS rules', () => {
    test('keep a selector list split across lines', async () => {
      expect(await compress('.a,\n.b > e { color: red; }\n', 'a.css')).toBe('.a,\n.b > e { color: red; }');
      expect(await compress('.a,\n.b {\n  color: red;\n}\n', 'a.css')).toBe('.a,\n.b {');
      expect(await compress('.a,\n/* hi */\n.b {}\n', 'a.css')).toBe('.a,\n/* hi */\n.b {}');
      expect(await compress('.a,\n.b {} /* hi\ncontinued\n*/\n', 'a.css')).toBe('.a,\n.b {} /* hi\ncontinued\n*/');
    });
  });
});
