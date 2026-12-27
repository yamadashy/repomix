import { describe, expect, test } from 'vitest';
import { parseFile } from '../../../src/core/treeSitter/parseFile.js';
import { createMockConfig } from '../../testing/testUtils.js';

const compress = (content: string, filePath: string) => parseFile(content, filePath, createMockConfig());

describe('parseFile signatures', () => {
  describe.each(['tsx', 'jsx', 'js'])('JSX comments in .%s', (extension) => {
    test.each([
      ['<div>{/* only a comment */}</div>', '/* only a comment */'],
      ['<div>{/* first */}{/* second */}</div>', '/* first */\n/* second */'],
      ['<div>{errors.name && <p>name error</p>} {/* note */}</div>', '/* note */'],
      ['<input ref={r} /* note */ onChange={update} />', '/* note */'],
      ['<input ref={r} // note\n  onChange={update} />', '// note'],
      ['<div>{/* first\n  second */}</div>', '/* first\n  second */'],
    ])('keeps only the comment in %s', async (jsx, expected) => {
      expect(await compress(`const view = ${jsx};`, `view.${extension}`)).toBe(expected);
    });

    test.each(['short', 'Accessible account settings panel'])('keeps the signature alongside %s', async (note) => {
      const source = `export const Card = () => <div>{/* ${note} */}</div>;`;
      expect(await compress(source, `view.${extension}`)).toBe(`export const Card = () =>\n/* ${note} */`);
    });

    test.each(['/* note */', '/* one\n two */'])('avoids repeating %s in a default parameter', async (comment) => {
      const signature = `export const Card = (view = <div>{${comment}}</div>) =>`;
      const source = `  ${signature} null;`;
      expect(await compress(source, `view.${extension}`)).toBe(signature);
    });

    test('avoids repeating comments in a class header after another statement', async () => {
      const header = 'class C extends mixin(<div>{/* note */}</div>)';
      expect(await compress(`if (ok) { ${header} {} }`, `view.${extension}`)).toBe(header);
    });

    test('keeps an identical comment outside the signature', async () => {
      const signature = 'export const Card = (view = <div>{/* note */}</div>) =>';
      expect(await compress(`${signature} <div>{/* note */}</div>;`, `view.${extension}`)).toBe(
        `${signature}\n/* note */`,
      );
    });

    test('keeps the remainder of a JSX comment after a full-line capture', async () => {
      const source = '/* outside */ const view = <div>{/* one\n two */}</div>;';
      expect(await compress(source, `view.${extension}`)).toBe('/* outside */ const view = <div>{/* one\n two */');
    });

    test.each(['const value = 1; // note', 'const view = <div>{/* inside */}</div>; // outside'])(
      'keeps the full line once for a trailing comment outside JSX: %s',
      async (line) => {
        expect(await compress(line, `view.${extension}`)).toBe(line);
      },
    );
  });

  describe('TypeScript classes', () => {
    test('keeps braces in type parameters and heritage before the class body', async () => {
      expect(await compress('class C<T extends {id: string}> {\n  x = 1;\n}\n', 'a.ts')).toBe(
        'class C<T extends {id: string}>',
      );
      expect(await compress('export class Baz\n  extends Base<{a: 1}> {\n  x = 1;\n}\n', 'a.ts')).toBe(
        'export class Baz\nextends Base<{a: 1}>',
      );
      expect(await compress('class E<T = {}>\n  implements I {\n  x = 1;\n}\n', 'a.ts')).toBe(
        'class E<T = {}>\nimplements I',
      );
      expect(await compress('class D extends mixin({ a: 1 }) {}\n', 'a.js')).toBe('class D extends mixin({ a: 1 })');
    });

    test('does not include an earlier class body on the same line', async () => {
      // parseFile keeps one chunk per start row, so only the first header remains
      expect(await compress('export class A { private x = 42; } export class B {}\n', 'a.ts')).toBe('export class A');
      expect(await compress('class A { x = 42; } class B\n  extends Base {}\n', 'a.ts')).toBe('class B\nextends Base');
      expect(await compress('switch (x) {\n  case 1: class A {}\n}\n', 'a.ts')).toBe('class A');
    });

    test('drops the opening brace of a class header with CRLF line endings', async () => {
      // `.` does not match the CR left at the end of each line
      expect(await compress('class Bar {\r\n  x = 1;\r\n}\r\n', 'a.ts')).toBe('class Bar');
      expect(await compress('export class Baz\r\n  extends Base {\r\n  x = 1;\r\n}\r\n', 'a.ts')).toBe(
        'export class Baz\nextends Base',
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
      expect(await compress('int\nbar(void);\n\nint x;\n', 'a.h')).toBe('int\nbar(void);');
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
