import { describe, expect, test } from 'vitest';
import { CHUNK_SEPARATOR, parseFile } from '../../../src/core/treeSitter/parseFile.js';
import { createMockConfig } from '../../testing/testUtils.js';

const headers = async (file: string, source: string) => {
  const output = await parseFile(source, file, createMockConfig());
  return output?.split('\n').filter((line) => line !== CHUNK_SEPARATOR);
};

describe('repeated definitions', () => {
  test('keeps each decorated Python definition with its decorators', async () => {
    const source = `@overload
def read(x: int) -> int: ...
@overload
def read(x: str) -> str: ...
class User:
    @staticmethod
    def run(): ...
class Team:
    @staticmethod
    def run(): ...`;
    expect(await headers('a.py', source)).toEqual([
      '@overload',
      'def read(x: int) -> int: ...',
      '@overload',
      'def read(x: str) -> str: ...',
      'class User',
      '@staticmethod',
      '    def run(): ...',
      'class Team',
      '@staticmethod',
      '    def run(): ...',
    ]);
  });

  test('keeps same-named TSX components in separate scopes', async () => {
    const source = `function first() {
  const Item = () => <span>First</span>;
}
function second() {
  const Item = () => <span>Second</span>;
}`;
    expect(await headers('a.tsx', source)).toEqual([
      'function first()',
      'const Item = () =>',
      'function second()',
      'const Item = () =>',
    ]);
  });

  test('keeps both Python functions but emits a shared assignment once', async () => {
    const source = `def first():
    app = FastAPI()
def second():
    app = FastAPI()`;
    expect(await headers('a.py', source)).toEqual(['def first()', 'app = FastAPI()', 'def second()']);
  });

  test('keeps each Python method once, while still collapsing repeated docstrings', async () => {
    const source = `class User:
    def run(self):
        """Run."""
class Team:
    def run(self):
        """Run."""`;
    expect(await headers('a.py', source)).toEqual([
      'class User',
      'def run(self)',
      '"""Run."""',
      'class Team',
      'def run(self)',
    ]);
  });

  test.each(['ts', 'tsx', 'js'])('keeps methods and scoped arrow functions in .%s', async (ext) => {
    const source = `export class A {
  run() {
    const f = (x) => save({ x });
  }
}
export class B {
  run() {
    const f = (y) => y;
  }
}`;
    expect(await headers(`a.${ext}`, source)).toEqual([
      'export class A',
      'run()',
      'const f = (x) =>',
      'export class B',
      'run()',
      'const f = (y) =>',
    ]);
  });

  test('keeps TypeScript constructors while still collapsing repeated imports', async () => {
    const source = `import { A } from 'a';
import { A } from 'a';
class User {
  constructor() {}
}
class Team {
  constructor() {}
}`;
    expect(await headers('a.ts', source)).toEqual([
      "import { A } from 'a';",
      'class User',
      'constructor()',
      'class Team',
      'constructor()',
    ]);
  });

  test('keeps each TypeScript overload and merged interface once', async () => {
    const source = `interface Options {}
interface Options {}
function f(x: string): string;
function f(x: number): number;
function f(x: unknown) { return x; }`;
    expect(await headers('a.ts', source)).toEqual([
      'interface Options {}',
      'interface Options {}',
      'function f(x: string): string;',
      'function f(x: number): number;',
      'function f(x: unknown)',
    ]);
  });

  test('keeps Go initializers and methods on different receivers', async () => {
    const source = `package p
func init() {}
func init() {}
func (a A) Run() {}
func (b B) Run() {}`;
    expect(await headers('a.go', source)).toEqual([
      'package p',
      'func init()',
      'func init()',
      'func (a A) Run()',
      'func (b B) Run()',
    ]);
  });
});
