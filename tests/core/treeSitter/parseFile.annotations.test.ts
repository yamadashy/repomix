import { expect, test } from 'vitest';
import { parseFile } from '../../../src/core/treeSitter/parseFile.js';
import { createMockConfig } from '../../testing/testUtils.js';

const compress = (source: string, ext: string) => parseFile(source, `example.${ext}`, createMockConfig());

test('keeps C# attributes across conditional branches', async () => {
  const source = '#if DEBUG\n[A]\n#elif RELEASE\n[B]\n#else\n[C]\n#endif\nclass C {}';
  expect(await compress(source, 'cs')).toBe('[A]\n⋮----\n[B]\n⋮----\n[C]\n⋮----\nclass C {}');
});

test.each([
  ['java', '/** doc\n */ @Deprecated\nclass C {}'],
  ['rs', '/* doc\n */ #[inline]\nfn foo() {}'],
  ['ts', '@A\n/* doc\n */ @B\nclass C {}'],
  ['ts', '/* doc\n */ @A\nexport class C {}'],
])('prints an annotation on the last comment row once in %s', async (ext, source) => {
  expect(await compress(source, ext)).toBe(ext === 'ts' ? source.slice(0, -3) : source);
});

test.each(['', '  @Deprecated\n'])('keeps Java annotation element modifiers after %s', async (annotation) => {
  const source = `@interface A {\n${annotation}  public\n  String value();\n}`;
  expect(await compress(source, 'java')).toBe(`@interface A {\n${annotation.trimStart()}public\n  String value();`);
});

test.each(['ts', 'js'])('keeps a split export before a decorated %s class', async (ext) => {
  expect(await compress('export\n@A\nclass C {}', ext)).toBe('export @A\nclass C');
});

test('keeps a split default export on the enclosing statement', async () => {
  expect(await compress('export default\n@A\nclass C {}', 'ts')).toBe('export default @A\nclass C');
});

test.each(['js', 'ts', 'tsx'])('does not repeat a field named export before a decorated %s field', async (ext) => {
  expect(await compress('class C {\n  export\n  @A\n  field;\n}', ext)).toBe('class C\n⋮----\nexport\n@A\nfield');
});

test.each(['ts', 'js'])('keeps decorators when a comment prints the %s field', async (ext) => {
  expect(await compress('class C {\n@A\nx = 1; // note\n}', ext)).toBe('class C\n⋮----\n@A\nx = 1; // note');
});

test.each(['ts', 'js'])('avoids repeating the decorated %s field ending a comment', async (ext) => {
  expect(await compress('class C {\n@A\n/* doc\n*/ @B x = 1;\n}', ext)).toBe(
    'class C\n⋮----\n@A\n/* doc\n*/ @B x = 1;',
  );
});

test.each([
  ['rs', 'enum E {\nV(\n#[cfg(unix)]\ni32,\n),', '}'],
  ['rs', '#[cfg(unix)]\nunsafe extern "C" {\nfn f();', '}'],
  ['java', 'class C {\nvoid f() {\n@Deprecated\nint x = 1; /* note */', '}\n}'],
  ['rs', 'fn f() {\n#[allow(unused)]\nlet x = 1; // note', '}'],
  ['dart', 'void f() {\n@deprecated\nvar x = 1; // note', '}'],
  ['cs', 'class C {\nvoid M() {\n[A]\nvoid Local() {} // note', '}\n}'],
])('keeps annotations on retained %s declarations in %s', async (ext, header, closing) => {
  expect(await compress(`${header}\n${closing}`, ext)).toBe(header);
});

test.each(['ts', 'js'])('prints the last comment row once for a decorated %s field', async (ext) => {
  for (const [input, output] of [
    ['x; // note', 'x; // note'],
    ['x; m() {}', 'x; m() {}'],
    ['x =\n  1;', 'x ='],
  ]) {
    expect(await compress(`class C {\n@A\n/* doc\n*/ @B ${input}\n}`, ext)).toBe(
      `class C\n⋮----\n@A\n/* doc\n*/ @B ${output}`,
    );
  }
});

test('does not attach a local function attribute to a closing brace', async () => {
  expect(await compress('class C {\nvoid M() {\n[A]\nvoid Local() {\n} // note\n}\n}', 'cs')).toBe(
    'class C {\nvoid M() {\n⋮----\n} // note',
  );
});

test.each([
  ['rs', 'fn f() {\n#[allow(unused)]\n/* note */ let x = 1;', '}'],
  ['rs', 'enum E {\nV(\n#[cfg(unix)]\n/* note */ i32,\n),', '}'],
  ['java', 'class C {\nvoid f() {\n@Deprecated\n/* note */ int x = 1;', '}\n}'],
  ['dart', 'void f() {\n@deprecated\n/* note */ var x = 1;', '}'],
  ['cs', 'class C {\nvoid M() {\n[A]\n/* note */ void Local() {}', '}\n}'],
])('keeps annotations before a leading comment in %s', async (ext, header, closing) => {
  expect(await compress(`${header}\n${closing}`, ext)).toBe(header);
});

test('keeps TypeScript decorators across a recovered invocation', async () => {
  const source = 'class C {\n@A\n@((\n (): MethodDecorator => (x) => x\n)())\npublic static test() {}\n}';
  expect(await compress(source, 'ts')).toBe('class C\n⋮----\n@A\n@((\n⋮----\npublic static test()');
});

test.each([
  ['cs', 'class C {\nvoid M() {', '[A]', 'static', 'void Local() {} // note', '}\n}'],
  ['dart', 'void f() {', '@deprecated', 'final', 'int x = 1; // hi', '}'],
])('keeps %s annotations when the modifier is on another row', async (ext, header, annotation, modifier, line, end) => {
  expect(await compress([header, annotation, modifier, line, end].join('\n'), ext)).toBe(
    [header, annotation, '⋮----', line].join('\n'),
  );
});

test.each(['pub i32 // note', 'i32, // note', '/* note */ pub(crate) i32,'])(
  'keeps Rust tuple field attributes on %s',
  async (field) => {
    const header = `struct S(\n#[cfg(unix)]\n${field}`;
    expect(await compress(`${header}\n);`, 'rs')).toBe(header);
  },
);

test('keeps a Java local annotation when the name follows the type on a separate row', async () => {
  expect(await compress('class C {\nvoid f() {\n@Deprecated\nint\nx = 1; // note\n}\n}', 'java')).toBe(
    'class C {\nvoid f() {\n@Deprecated\n⋮----\nx = 1; // note',
  );
});
