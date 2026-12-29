import { expect, test, vi } from 'vitest';
import { Node } from 'web-tree-sitter';
import { parseFile } from '../../../src/core/treeSitter/parseFile.js';
import { createMockConfig } from '../../testing/testUtils.js';

const config = createMockConfig();
const compress = (source: string, ext: string) => parseFile(source, `sample.${ext}`, config);

test('keeps the end of a comment or prototype sharing the final row of a declarator', async () => {
  const source = `int values[
  2]; /* used
  by clients */
int ids[
  4]; void visit(
  int id);`;
  expect(await compress(source, 'h')).toBe(
    'int values[\n  2]; /* used\nby clients */\nint ids[\n  4]; void visit(\nint id);',
  );
});

test('emits a split method and its trailing qualifiers once', async () => {
  const source = `struct Counter {
  [[nodiscard]]
  int value()
    const;
};`;
  expect(await compress(source, 'cpp')).toBe('struct Counter {\n[[nodiscard]]\n  int value()\n    const;');
  expect(await compress('int\nx; /* a\nb */', 'c')).toBe('int\nx; /* a\nb */');
});

test('keeps the owner of fields in qualified and specialized C++ definitions', async () => {
  const source = `struct A { struct B; enum class Mode; };
struct A::B {
  int count;
};
enum class A::Mode {
  Ready
};
template<class T> class Box;
template<>
class Box<int> {
  int value;
};`;
  const result = await compress(source, 'hpp');
  expect(result).toContain('struct A::B {\nint count;');
  expect(result).toContain('enum class A::Mode {\nReady');
  expect(result).toContain('class Box<int> {\nint value;');
});

test.each(['c', 'cpp'])('keeps anonymous type headers outside function bodies in .%s', async (ext) => {
  const result = await compress(
    `static struct {
  enum {
    READY
  } mode;
} state;
union {
  int code;
} data;
enum {
  STOP
};
void f(void) {
  struct {
    int hidden;
  } local;
}`,
    ext,
  );
  expect(result).toBe(
    'static struct {\nenum {\nREADY\n} mode;\n} state;\nunion {\nint code;\n} data;\nenum {\nSTOP\n⋮----\nvoid f(void) {',
  );
});

test.each(['c', 'cc'])('keeps an uninitialized variable with a trailing attribute in .%s', async (ext) => {
  const source = 'extern int count [[deprecated]];';
  expect(await compress(source, ext)).toBe(source);
});

test.each(['elifdef', 'elifndef'])('keeps declarations in #%s and its following #else', async (directive) => {
  const source = `#if A
int a;
#${directive} B
int b;
#else
int c;
#endif`;
  expect(await compress(source, 'c')).toBe('int a;\n⋮----\nint b;\n⋮----\nint c;');
  expect(await compress(`struct S {\n${source}\n};`, 'cpp')).toContain('int b;\n⋮----\nint c;');
});

test('keeps continued macro parameters inside a branch', async () => {
  const macro = '#define PAIR(a, \\\n  b) ((a) + (b))';
  expect(await compress(`#if A\n${macro}\n#endif`, 'c')).toBe(macro);
});

test('bounds parent lookups across a chain of #elif branches', async () => {
  const branches = Array.from({ length: 64 }, (_, i) => `#${i ? 'elif' : 'if'} FLAG${i}\nint x${i} = 1;`);
  // Each #elif is a child of the previous branch. Count lookups independently of machine speed.
  const parent = vi.spyOn(Node.prototype, 'parent', 'get');
  try {
    const result = await compress(`${branches.join('\n')}\n#endif`, 'c');
    expect(result?.match(/int x\d+ = 1;/g)).toHaveLength(branches.length);
    expect(parent.mock.calls.length).toBeLessThan(branches.length * 12);
  } finally {
    parent.mockRestore();
  }
});
