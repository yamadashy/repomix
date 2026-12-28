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
