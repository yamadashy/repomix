import * as fc from 'fast-check';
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
    'template <template <typename> class C> struct Widget { C<int> value; };',
    'template <typename T = ns::Base<int>> struct Widget {};',
    '#if __cplusplus >= 201703L\nclass Widget {};\n#endif',
    '#if (defined(__cplusplus) && __cplusplus >= 201402L)\nclass Widget {};\n#endif',
    '#if __cplusplus < 202002L\nclass Widget {};\n#endif',
  ])('uses C++ for %s', async (source) => {
    const result = await compress(source, 'h');
    expect(result).toEqual(await compress(source, 'hpp'));
    expect(result).toContain('Widget');
  });

  test.each(['', '#include <utility>\n'])('keeps a template after a namespace macro with prefix %j', async (prefix) => {
    const source = `${prefix}BEGIN_NAMESPACE
template <class T>
T identity(T x) {
  return x;
}`;
    const result = await compress(source, 'h');
    expect(result).toContain('template <class T>');
    expect(result).toContain('T identity(T x) {');
    expect(result).not.toContain('return x;');
  });

  test('keeps C++ classes alongside recovered templates in source order', async () => {
    const source = `#define BEGIN_NAMESPACE namespace api {
#define END_NAMESPACE }
class Widget
/* base documentation */
: public Base
{};
BEGIN_NAMESPACE
template <class T>
T identity(T x) {
  return x;
}
END_NAMESPACE`;
    const result = await compress(source, 'h');
    expect(result).toMatch(
      /class Widget\n\/\* base documentation \*\/\n: public Base[\s\S]*template <class T>\nT identity/,
    );
    expect(result?.match(/base documentation/g)).toHaveLength(1);
    expect(result).not.toContain('return x;');
  });

  test('recognizes an exported struct even when the C++ query misses the macro', () => {
    expect(new LanguageParser().guessTheLang('widget.h', 'struct EXPORT Widget : Base {};')).toBe('cpp');
  });

  const plain = 'enum State {\n  Ready,\n  Done\n};';
  test.each([
    plain,
    `static inline int less(int template) {\nreturn\ntemplate < template;\n}\n${plain}`,
    `#ifndef __cplusplus\n${plain}\n#else\nclass Wrapper {};\n#endif`,
    `#if !defined(__cplusplus)\n${plain}\n#else\nclass Wrapper {};\n#endif`,
    `#if (defined(__cplusplus))\nclass Wrapper {};\n#endif\n${plain}`,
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
    expect(new LanguageParser().guessTheLang('sample.h', source)).toBe('c');
    expect(await compress(source, 'h')).toEqual(await compress(source, 'c'));
  });

  test.each(['"', "'"])('bounds an unterminated %s literal at the end of the line', (quote) => {
    const escapes = `\\${quote}`.repeat(20_000);
    const source = `${quote}${escapes}/*\nclass Widget {};`;
    expect(new LanguageParser().guessTheLang('widget.h', source)).toBe('cpp');
  });

  test('ignores C++ keywords in identifiers, comments and strings', async () => {
    await fc.assert(
      fc.property(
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
          expect(new LanguageParser().guessTheLang('sample.h', source)).toBe('c');
          expect(await compress(source, 'h')).toEqual(await compress(source, 'c'));
        },
      ),
    );
  });
});

describe('C and C++ member scope', () => {
  test.each(['c', 'cpp'])('keeps only the outer fields in .%s', async (ext) => {
    await fc.assert(
      fc.property(fc.integer({ min: 0, max: 5 }), fc.boolean(), async (depth, broken) => {
        const fields = (name: string) => `${'#ifdef FLAG\n'.repeat(depth)}int ${name};\n${'#endif\n'.repeat(depth)}`;
        const source = `struct Outer {
${fields('visible')}};
void reset(void) {
  ${broken ? 'x = ;' : ''}
  struct {
${fields('hidden')}  } local;
  static int count;
}`;
        const output = await compress(source, ext);
        expect(output).toContain('int visible;');
        expect(output).not.toMatch(/hidden|local|count|x =/);
      }),
    );
  });
});

test.each(['return types[i];', 'delete ptr_;', 'delete this;', 'co_yield x;'])(
  'rejects %s after a malformed method header',
  async (statement) => {
    const source = `class Test {
_FORCE_INLINE_ Variant::Type type(int i) const {
  ERR_FAIL_COND_V(i < -1, Variant::NIL);
  ${statement}
}
};`;
    expect(await compress(source, 'cpp')).not.toContain(statement);
  },
);

test('keeps a callback member without its inline lambda body', async () => {
  const source = `struct Hooks {
  std::function<void(int)> callback = [](int value) { consume(value); };
};`;
  const result = await compress(source, 'cpp');
  expect(result).toContain('std::function<void(int)> callback');
  expect(result).not.toContain('consume(value)');
});

test('keeps fields in a parsed namespace inside an incomplete conditional', async () => {
  const source = `#if FEATURE
namespace outer {
#endif
namespace inner {
struct Member {
  int value;
};
}`;
  expect(await compress(source, 'cpp')).toContain('int value;');
});

test('skips C statements parsed as file-scope declarations after error recovery', async () => {
  const source = `#ifndef FLAG
static int
internal_function __attribute ((pure))
lookup_element_at_index (const Item *items, int idx)
{
#ifdef FEATURE
  const unsigned char *p, *extra;
  const int32_t *table, *indirect;
  int32_t tmp;
#  include <limits.h>
  uint_fast32_t nrules = load_rules();
  if (nrules != 0) return 1;
  else
#endif
    return 1;
}
#endif`;
  expect(await compress(source, 'c')).not.toMatch(/tmp|nrules|indirect/);
  expect(await compress('else\n  result = scan(data);', 'c')).not.toContain('result');
  expect(await compress('#if FEATURE\n  int visible;\n#endif', 'c')).toContain('int visible;');
});

test('does not duplicate enum values or variables when retrying a C++ header as C', async () => {
  const source = `enum State {
  Active = 1
};
extern int count;
auto callback = [] { return count; };
BEGIN_NAMESPACE
// Keep the template separated from the macro to exercise the C fallback.
template <class T>
T identity(T x) {
  static int local;
  return x;
}`;
  const result = await compress(source, 'h');
  expect(result?.match(/Active = 1/g)).toHaveLength(1);
  expect(result?.match(/extern int count;/g)).toHaveLength(1);
  expect(result).toContain('template <class T>');
  expect(result?.match(/auto callback/g)).toHaveLength(1);
  expect(result).not.toMatch(/local|return x|return count/);
});

test('keeps trailing constraints on prototypes but skips lambda constraints in a function', async () => {
  const result = await compress(
    `template <class T>
void api(T value)
requires Ready<T>;
void run() {
  auto fn = []<class T>(T x)
    requires (sizeof(T) > 0)
    { return x; };
}`,
    'cpp',
  );
  expect(result).toContain('requires Ready<T>');
  expect(result).not.toContain('sizeof');
});

test.each(['{[] { consume(); }}', '= ([] { consume(); })', '= wrap([] { consume(); })'])(
  'omits a wrapped callback body in %s',
  async (initializer) => {
    const result = await compress(
      `struct Hooks {
  std::function<void()> callback ${initializer};
};`,
      'cpp',
    );
    expect(result).toContain('callback');
    expect(result).not.toContain('consume');
  },
);

test('preserves a prototype after a callback on the same line', async () => {
  const result = await compress('auto callback = [] { consume(); }; void api();', 'cpp');
  expect(result).toContain('void api();');
  expect(result).not.toContain('consume');
});

test('conservatively skips indented variables when the enclosing scope has errors', async () => {
  expect(await compress('int broken = ;\n  const int k = 5;', 'c')).not.toContain('int k');
});

test('keeps an empty deleter in a braced initializer', async () => {
  const field = 'ArenaPtr arena_{nullptr, +[](void*) {}};';
  expect(await compress(`struct Pool {\n  ${field}\n};`, 'cpp')).toContain(field);
});

test('keeps a wrapped lambda header when its statements start on another row', async () => {
  const header = 'auto callback = wrap([this](int x) {';
  const result = await compress(`struct Hooks {\n  ${header}\n    consume(x);\n  });\n};`, 'cpp');
  expect(result).toContain(header);
  expect(result).not.toContain('consume(x)');
});

test.each([
  'auto a = [] { first(); }, b = [] { second(); }; void api();',
  'auto a = [] { first(); }; auto b = wrap([] { second(); }); void api();',
  'auto a = 1; auto b = [] { second(); }; void api();',
])('trims each callback on a shared row in %s', async (source) => {
  const result = await compress(source, 'cpp');
  expect(result).toContain('auto a');
  expect(result).toMatch(/\bb\b/);
  expect(result).toMatch(/auto a.*\bb\b.*void api\(\);/);
  expect(result).toContain('void api();');
  expect(result).not.toMatch(/first|second/);
});

test('trims both default callbacks in a single field declaration', async () => {
  const result = await compress(
    `struct Hooks {
  std::function<void()> a = [] { first(); }, b = [] { second(); };
};`,
    'cpp',
  );
  expect(result).toContain('a, b');
  expect(result).not.toMatch(/first|second/);
});

test('keeps a trailing field after nested callback initializers', async () => {
  const source = `struct S {
  struct { int a = [] { return 1; }(); } nested{[] { return 2; }()}; int tail;
};`;
  const result = await compress(source, 'cpp');
  expect(result).toContain('struct { int a; } nested; int tail;');
  expect(result).not.toContain('return');
});
