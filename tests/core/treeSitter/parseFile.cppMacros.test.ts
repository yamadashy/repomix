import * as fc from 'fast-check';
import { expect, test } from 'vitest';
import { parseFile } from '../../../src/core/treeSitter/parseFile.js';
import { createMockConfig } from '../../testing/testUtils.js';

const config = createMockConfig();
const compress = (source: string, ext = 'cpp') => parseFile(source, `sample.${ext}`, config);

test.each(['h', 'cpp'])('keeps the base class and template after a macro in .%s', async (ext) => {
  const source = `#include <utility>
#define EXP
EXP
template<class T>
struct A : std::pair<T,T> {
  void f() = delete;
};`;
  const result = await compress(source, ext);
  expect(result).toContain('template<class T>\nstruct A : std::pair<T,T> {');
  expect(result).toContain('void f() = delete;');
});

test('a standalone macro preserves the following declarations', async () => {
  await fc.assert(
    fc.property(
      fc.constantFrom('X', 'EXP', 'NS_BEGIN', 'API_2', 'Q_NAMESPACE'),
      fc.constantFrom('class', 'struct', 'union', 'enum', 'namespace', 'using', 'typedef', 'template'),
      fc.nat(),
      fc.constantFrom('\n', '\r\n'),
      async (macro, keyword, id, newline) => {
        const name = `Type${id}`;
        const declarations: Record<string, string> = {
          namespace: `namespace ${name} {\nstruct Item {};\n}`,
          using: `using ${name} = int;`,
          typedef: `typedef int ${name};`,
          enum: `enum ${name} {\n  FIRST,\n  LAST\n};`,
          template: `template<class T>\nstruct ${name} {\n  T value;\n};`,
        };
        const source = (declarations[keyword] ?? `${keyword} ${name} {\n  int value;\n};`).replaceAll('\n', newline);
        const expected = await compress(source);
        expect(expected).toContain(name);
        expect(await compress(`  ${macro} \t${newline}${newline}${source}`)).toBe(expected);
      },
    ),
  );
});

test('keeps an alias from the original parse when another macro still obscures the class', async () => {
  const result = await compress(
    `NS_BEGIN
template <class T>
class API Box {
  static_assert(test<T>, "invalid");
  using Value = detail::Base<T>;
};
NS_END`,
    'h',
  );
  expect(result).toContain('template <class T>\nclass API Box {');
  expect(result?.match(/using Value = detail::Base<T>;/g)).toHaveLength(1);
});

test('keeps a nested type after Q_OBJECT and the final enumerator', async () => {
  const result = await compress(`class Widget {
  Q_OBJECT
  struct Data {
    int id;
  };
  enum Kind {
    FIRST,
    LAST
  };
};`);
  expect(result).toContain('struct Data {\nint id;');
  expect(result).toContain('LAST');
});

test.each(['\n', '\r\n'])('leaves a continued macro body alone with %j line endings', async (newline) => {
  const source = ['#define WRAP \\', '  EXP', 'struct Box {', '  int id;', '};'].join(newline);
  expect(await compress(source)).toContain('struct Box {');
});

test('preserves macro-like text in a comment and ignores it in a raw string', async () => {
  const comment = '/*\nEXP\nstruct Example {};\n*/';
  const result = await compress(`${comment}
const char* text = R"(
EXP
struct Fake {};
)";
struct Real {};`);
  expect(result).toContain(comment);
  expect(result).not.toContain('struct Fake');
  expect(result).toContain('struct Real');
});
