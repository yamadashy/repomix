import { describe, expect, test } from 'vitest';
import { parseFile } from '../../../src/core/treeSitter/parseFile.js';
import { createMockConfig } from '../../testing/testUtils.js';

const compress = (content: string, filePath: string) => parseFile(content, filePath, createMockConfig());

describe('parseFile signatures', () => {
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
});
