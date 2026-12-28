import fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import { LanguageParser } from '../../../src/core/treeSitter/languageParser.js';
import { parseFile } from '../../../src/core/treeSitter/parseFile.js';
import { createMockConfig } from '../../testing/testUtils.js';

const config = createMockConfig();
const compress = (source: string, ext: string) => parseFile(source, `sample.${ext}`, config);

describe('C and C++ compression', () => {
  test.each(['cc', 'cxx', 'hh', 'hxx', 'ipp', 'c++', 'h++'])('compresses .%s as C++', async (ext) => {
    const source = 'int Counter::value() const {\n  return count_;\n}';
    expect(await compress(source, ext)).toBe('int Counter::value() const {');
  });

  test('keeps C++ declarations in .h', async () => {
    const source = `namespace shapes {
template <typename T>
class Box {
 public:
  struct Item { T value; };
};
}`;
    const result = await compress(source, 'h');
    for (const declaration of ['namespace shapes', 'template <typename T>', 'class Box', 'struct Item']) {
      expect(result).toContain(declaration);
    }
  });

  test.each(['class Widget {};', 'namespace api {}', 'template <typename T> struct Pair {};', 'using Size = int;'])(
    'recognizes %s on its own in a header',
    async (marker) => {
      const source = `${marker}\nenum State {\n  Ready,\n  Done\n};`;
      expect(await compress(source, 'h')).toEqual(await compress(source, 'hpp'));
    },
  );

  test.each([
    'class Widget : public Base {};',
    'class EXPORT Widget final : public ns::Base<T>, private Other\n{};',
    'struct Widget\n    : ns::Base<T> {};',
    'struct Widget final : Base {};',
    'template <typename T = ns::Base<int>> struct Widget {};',
    '#if __cplusplus >= 201703L\nclass Widget {};\n#endif',
    '#if __cplusplus < 202002L\nclass Widget {};\n#endif',
  ])('uses C++ for %s', async (source) => {
    const result = await compress(source, 'h');
    expect(result).toEqual(await compress(source, 'hpp'));
    expect(result).toContain('Widget');
  });

  test('recognizes an exported struct even when the C++ query misses the macro', () => {
    expect(new LanguageParser().guessTheLang('widget.h', 'struct EXPORT Widget : Base {};')).toBe('cpp');
  });

  // C++ also emits enum members, so the two grammars give different output here.
  const plain = 'enum State {\n  Ready,\n  Done\n};';
  test.each([
    plain,
    `typedef unsigned class;\nstruct x {\nclass a : 3;\nclass b : WIDTH;\n};\n${plain}`,
    `#if __cplusplus\nclass Wrapper {};\n#endif\n${plain}`,
    `struct x { int a : 3; };\n${plain}`,
    `int template;\nint f(void) {\nreturn\ntemplate < 3 &&\ntemplate < 4;\n}\n${plain}`,
    `void f(void) {\nclass: return;\n}\n${plain}`,
    `#if defined __cplusplus\nstruct Widget : Base {};\n#endif\n${plain}`,
    `${plain}\n/* unclosed\nclass Widget : Base {};`,
    `static inline int less(int template) {
  return
    template < 5;
}
${plain}`,
    `const char *doc = "\\
class Fake {";
${plain}`,
    `#ifdef __cplusplus
namespace api {
extern "C" {
#endif
${plain}
#ifdef __cplusplus
}
}
#endif`,
    `#if defined(__cplusplus)
class Wrapper {};
#endif
${plain}`,
  ])('keeps the C grammar for %s', async (source) => {
    expect(await compress(source, 'h')).toEqual(await compress(source, 'c'));
  });

  test('ignores C++ keywords in identifiers, comments and strings', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom('class', 'template', 'namespace', 'new', 'using'),
        fc.constantFrom('class Box {', 'namespace api {', 'template <typename T>', 'public:', 'using Size = int;'),
        async (identifier, text) => {
          const source = `int ${identifier};
// ${text}
/*
${text}
*/
const char *label = "${text}";
${plain}`;
          expect(await compress(source, 'h')).toEqual(await compress(source, 'c'));
        },
      ),
    );
  });
});
