import { expect, test } from 'vitest';
import { parseFile } from '../../../src/core/treeSitter/parseFile.js';
import { createMockConfig } from '../../testing/testUtils.js';

const compress = (source: string, ext = 'ts') => parseFile(source, `file.${ext}`, createMockConfig());

test('keeps exported ambient constants without adding private or namespace declarations', async () => {
  const source = `export declare const version: string;
declare const local: number;
declare namespace N { export const nested: number; }`;
  expect(await compress(source, 'd.ts')).toBe('export declare const version: string;');
});

test.each(['js', 'ts'])('keeps the owner of a class expression in .%s', async (ext) => {
  const source = `class Base {}
const View = class extends Base {
  run = () => 1;
};`;
  expect(await compress(source, ext)).toBe('class Base\nconst View = class extends Base\n⋮----\nrun = () =>');
});

test('keeps the name of a returned TypeScript class', async () => {
  expect(await compress('function make() {\n return class Page {\n  id = 0;\n };\n}')).toBe(
    'function make()\n⋮----\nreturn class Page\n⋮----\nid = 0',
  );
});

test('bounds the output of a long chain of class registrations', async () => {
  const source = `registry${'.add(class Item { id; })'.repeat(100)}`;
  expect(await compress(source)).toBe('class Item');
});

test('keeps the factory around a class argument on a short row', async () => {
  const source = 'const X = register(class A {\n value = 1;\n});';
  expect(await compress(source, 'js')).toBe('const X = register(class A\n⋮----\nvalue = 1');
});

test('keeps a factory and the class it returns on the same row', async () => {
  const source = 'function f() { return class extends B {\n x;\n} }';
  expect(await compress(source)).toBe('function f()\nreturn class extends B\n⋮----\nx');
});

test('distinguishes two same-named classes in separate blocks on one row', async () => {
  expect(await compress('{class C{x}} {class C{y}}')).toBe('class C\nx\nclass C\ny');
});

test('does not read a method containing "extends" as part of the class header', async () => {
  const source = 'const A = class {\n m() { return "extends"; }\n}';
  expect(await compress(source, 'js')).toBe('const A = class\n⋮----\nm()');
});

test('retains the quoted method that a class declaration printed before class expression support', async () => {
  const source = "class C {\n 'test implements'() {}\n}";
  expect(await compress(source, 'js')).toBe("class C\n'test implements'()");
});

test('keeps the opening brace in a multiline mixin argument of an anonymous class', async () => {
  const source = 'const View = class extends mixin({\n a: 1\n}) {\n x = 2;\n};';
  expect(await compress(source)).toBe('const View = class extends mixin({\n⋮----\nx = 2');
});

test('prints the inline decorator and its field type once', async () => {
  const field = '@ViewChildren(MatOption) options!: QueryList<{setActiveStyles(): void}>';
  expect(await compress(`class C {\n  ${field};\n}`)).toBe(`class C\n⋮----\n${field}`);
});

test('does not repeat the class header on the final row of a block comment', async () => {
  const source = '/*a\n*/ const A = class { x; };';
  expect(await compress(source, 'js')).toBe(source);
});

test('prints a comment inside the final parameter once without the function body', async () => {
  const source = 'exports["f"] = function(\n x /*a*/) {};';
  expect(await compress(source, 'js')).toBe('exports["f"] = function(\n x /*a*/)');
});

test('does not repeat a trailing comment before a carriage return', async () => {
  const source = 'export declare const x:\r\n number; // t\r\n';
  expect(await compress(source, 'd.ts')).toBe(source.trimEnd());
});

test('preserves a computed method on the same row as an initializer comment', async () => {
  const source = 'class A { x = /*c*/ 1; [Symbol.iterator]() {} }';
  expect(await compress(source, 'js')).toBe(source);
});

test('prints a multiline class expression next to a leading comment once', async () => {
  const source = '/*x*/ const A = class B\nextends C {}';
  expect(await compress(source, 'js')).toBe('const A = class B\nextends C');
});

test('keeps a side-effect import before a class expression', async () => {
  const source = 'import "setup"; const View = class {\n run() {}\n};';
  expect(await compress(source, 'js')).toBe('import "setup";\nconst View = class\n⋮----\nrun()');
});

test('prints a comment nested in a default parameter once', async () => {
  const source = 'exports["f"] = function(\n  x = /*c*/ 1) { return x; };';
  expect(await compress(source, 'js')).toBe('exports["f"] = function(\n  x = /*c*/ 1)');
});

test('does not repeat a nested method signature from a constant type', async () => {
  const source = 'export const options: { read(): string } = create();';
  expect(await compress(source)).toBe(source);
});

test('keeps the complete row originally printed by a comment before a long initializer', async () => {
  const source = `export const camera = /*@__PURE__*/ uniform("${'x'.repeat(121)}");`;
  expect(await compress(source, 'js')).toBe(source);
});

test('keeps comments in field signatures once and still shows comments in the body', async () => {
  const source = `class Panel {
  update = (
    event: Event, // input event
  ) => {
    // body
    notify(event);
  };
}`;
  const output = await compress(source);
  expect(output?.match(/event: Event, \/\/ input event/g)).toHaveLength(1);
  expect(output).toContain('// body');
});

test('does not repeat a field whose printed part ends on the last row of a comment', async () => {
  const source = `class Panel {
  /** bounds
   */ @Output() readonly bounds =
    createBounds();
}`;
  expect(await compress(source)).toBe('class Panel\n⋮----\n/** bounds\n   */ @Output() readonly bounds =');
});

test('does not repeat the last row of a trailing block comment', async () => {
  const source = 'class C {\n  x = 1; /* a\n  b */ y = 2;\n}';
  expect(await compress(source)).toBe('class C\n⋮----\nx = 1; /* a\n  b */ y = 2;');
});

test('keeps a trailing comment on the last line of an exported declaration once', async () => {
  const source = 'export const a = 1,\n  b = 2; // tail';
  expect(await compress(source)).toBe(source);
});

test.each(['js', 'ts'])('prints the trailing comment and the following export once in .%s', async (ext) => {
  const source = 'export const a = 1,\n  b = 2; /* range\n  */ export const c = 3;';
  const output = await compress(source, ext);
  expect(output).toContain('export const a = 1,');
  expect(output).toContain('b = 2; /* range\n  */ export const c = 3;');
  expect(output?.match(/\/\* range/g)).toHaveLength(1);
  expect(output?.match(/export const c/g)).toHaveLength(1);
});

test.each(['js', 'ts'])('keeps the last binding when a second export follows a comment in .%s', async (ext) => {
  const source = 'export const\n  a = 1; /* tail */ export const b = {\n  value: 1\n}, c = 2;';
  const output = await compress(source, ext);
  expect(output).toContain('a = 1; /* tail */ export const b = {');
  expect(output?.match(/\/\* tail/g)).toHaveLength(1);
  expect(output?.match(/export const c = 2/g)).toHaveLength(1);
});

test.each(['/* tail */', '/* first\n  last */', '/* tail */  \r\n', '// tail\r\n'])(
  'keeps a comment that ends the row with its declaration: %s',
  async (comment) => {
    const source = `export const\n  c = 1; ${comment}`;
    expect(await compress(source)).toBe(source.trimEnd());
  },
);

// A standalone comment can repeat code before it. Check the comment and the following code.
test.each([
  ['export declare const x:\n  number; /* tail */ ready();', '/* tail */', 'ready();'],
  ['export const\nx = /*i*/ 1; /*t*/ f("@");', '/*t*/', 'f("@");'],
  ['export const a = 1,\n  b = 2; /* range\n  */ export const c =\n  create();', '/* range', '*/ export const c ='],
  ["export const\n  value = 1; /*t*/ import 'a'; import {\n  x\n} from 'b';", '/*t*/', "import 'a'; import {"],
  [
    "export const\n  a = 1; /*a*/ export const\n  b = 2; /*b*/ import {\n  x\n} from 'b';",
    '/*a*/',
    "import {\n  x\n} from 'b';",
  ],
  ['export const\r\na = 1; /*a*/ export const\r\nb = 2; /*b*/', '/*a*/', 'b = 2; /*b*/'],
  [
    "export const\n  x = 1; /*a*/ import { /*b\n*/ value } from 'm'; f();\nexport const z = 3;",
    '/*a*/',
    "*/ value } from 'm'; f();\nexport const z = 3;",
  ],
  ['export const\n  value = 1; /*t*/ function f(\n  x) {}', '/*t*/', 'function f(\n  x)'],
  ['export const\nx = 1; /*a*/ @d /*b\nend */\nexport class C {}', '/*a*/', 'end */\nexport class C'],
  ['export const\nx = 1; /*t*/ @d /*b\n*/ export class C\nextends B {}', '/*t*/', 'export class C\nextends B'],
  ['export const\na = 1; /*t\n*/ class C { @d\nv; }', '/*t', '*/ class C { @d\nv'],
  ['export const\nx = 1; /*t\n*/ @d class C\nextends B {}', '/*t', '@d class C\nextends B'],
  ['export const\nx = 1; /*t\n*/ f(); @d\nclass C\nextends Base {}', '/*t', 'f(); @d\nclass C\nextends Base'],
  ['export const\nx = 1; /*a*/ export const\ny = 2; /*b*/ @d\nclass C {}', '/*a*/', '/*b*/ @d\nclass C'],
  ['export const\nx = 1; /*a\n*/ @d\nclass C\nextends B {}', '/*a', '*/ @d\nclass C\nextends B'],
  ['export const\nx = 1; /*a\n*/ @d\nexport class C\nextends B {}', '/*a', '*/ @d\nexport class C\nextends B'],
])('keeps the code after a trailing comment in %s', async (source, comment, after) => {
  const output = await compress(source);
  expect(output?.split(comment)).toHaveLength(2);
  expect(output?.split(after)).toHaveLength(2);
});

test.each(['export const\nc = 1; /* tail */', 'export declare const x:\n  number; /*t*/ ready();'])(
  'keeps a trailing comment when a long shared row hides the declaration: %s',
  async (declaration) => {
    const source = `/*${'x'.repeat(120)}*/ ${declaration}`;
    expect(await compress(source)).toContain(declaration.split('\n')[1].trim());
  },
);

test.each(['js', 'ts'])('keeps the comment before a multiline class expression in .%s', async (ext) => {
  const source = 'export const\nx=1; /*t*/ const C=class\nextends Base { y; };';
  const output = await compress(source, ext);
  expect(output).toContain('x=1; /*t*/ const C=class');
  expect(output).toContain('\ny');
  expect(output?.match(/\/\*t\*\//g)).toHaveLength(1);
});

test('keeps the method and prints its class heritage once after an export comment', async () => {
  const source = 'export const\nx=1; /*t*/ const C=class\nextends B { f() {} };';
  const output = await compress(source);
  expect(output).toContain('/*t*/ const C=class');
  expect(output).toContain('extends B { f()');
  expect(output?.match(/extends B/g)).toHaveLength(1);
});

test('keeps the heritage of a named JavaScript class expression after an export comment', async () => {
  const source = 'export const\nx=1; /*t*/ const C=class D\nextends Base {};';
  const output = await compress(source, 'js');
  expect(output).toContain('/*t*/ const C=class D\nextends Base');
  expect(output?.match(/\/\*t\*\//g)).toHaveLength(1);
  expect(output?.match(/class D/g)).toHaveLength(1);
});

test('keeps a field on a long heritage row after an export comment', async () => {
  const base = 'B'.repeat(120);
  const source = `export const\nx=1; /*t*/ const C=class D\nextends ${base} { y; };`;
  const output = await compress(source, 'js');
  expect(output).toContain(`extends ${base}`);
  expect(output).toContain('\ny');
});

test.each(['class X', 'const C=class X'])('keeps the outer mixin arguments for %s', async (outer) => {
  const source = `export const\nx=1; /*t*/ ${outer} extends f(class D\nextends Base {}, arg) {}`;
  const output = await compress(source, 'js');
  expect(output).toContain(`${outer} extends f(class D\nextends Base {}, arg)`);
  if (outer.startsWith('const')) expect(output).toContain('/*t*/ const C=class X');
  expect(output?.match(/class D/g)).toHaveLength(1);
});

test.each(['class X', 'const C=class X'])('keeps field class heritage inside %s on the comment row', async (outer) => {
  const source = `export const\nx=1; /*t*/ ${outer} {p=class D\nextends BaseComponent {}}`;
  const output = await compress(source, 'js');
  expect(output).toContain('p=class D\nextends BaseComponent');
});

test('keeps the heritage of the second class expression after a comment and export', async () => {
  const source = 'export const\nx=1; /*t*/ export const y=1; f(class A{},class B\nextends VeryLongComponentBase {});';
  const output = await compress(source, 'js');
  expect(output).toContain('f(class A{},class B\nextends VeryLongComponentBase');
});

test('uses the enclosing class when another declaration precedes a mixin', async () => {
  const source = 'export const\nx=1; /*t*/ class A{} class X extends f(class D\nextends BaseComponent {}) {}';
  const output = await compress(source, 'js');
  expect(output).toContain('class X extends f(class D\nextends BaseComponent {})');
  expect(output?.match(/extends BaseComponent/g)).toHaveLength(1);
});

test.each(['*/', 'end */'])('keeps the comment ending %s in a nested class header once', async (end) => {
  const source = `export const\nx=1; /*t*/ class A{} class X {p=class D /*\n${end} extends B {}}`;
  const output = await compress(source, 'js');
  expect(output).toContain(`p=class D /*\n${end} extends B`);
  expect(output?.match(/\*\/ extends B/g)).toHaveLength(1);
  expect(output?.match(/\/\*t\*\//g)).toHaveLength(1);
});

test('preserves a longer comment row when the named class method already shows its heritage', async () => {
  const source = 'export const\nx=1; /* trailing comment */ const C=class D\nextends Base { f() {} };';
  const output = await compress(source, 'js');
  expect(output).toContain('x=1; /* trailing comment */ const C=class D');
  expect(output?.match(/extends Base/g)).toHaveLength(1);
});

test.each(['js', 'ts'])('keeps a trailing comment after an initializer comment in .%s', async (ext) => {
  const source = 'export const\nx=/*i*/1; /*t*/ const C=class\nextends BaseClass { v; };';
  const output = await compress(source, ext);
  expect(output).toContain('x=/*i*/1; /*t*/ const C=class');
  expect(output?.match(/\/\*t\*\//g)).toHaveLength(1);
});

test.each(['js', 'ts'])('retains field class heritage where a block comment ends in .%s', async (ext) => {
  const source = 'export const x=/*i\n*/1; /*t*/ class C {p=class\nextends BaseComponent {y}}';
  const output = await compress(source, ext);
  expect(output).toContain('extends BaseComponent');
  expect(output?.match(/\/\*t\*\//g)).toHaveLength(1);
});

test('keeps one comment and class header for an exported named expression', async () => {
  const source = 'export const x={\n}; /*t*/ export const C=class D\nextends A {};';
  const output = await compress(source, 'js');
  expect(output).toContain('/*t*/ export const C=class D\nextends A');
  expect(output?.match(/\/\*t\*\//g)).toHaveLength(1);
  expect(output?.match(/export const C/g)).toHaveLength(1);
});

test.each(['class A{}', 'import "a";'])('prints %s once before a named class expression', async (statement) => {
  const source = `export const x={\n}; /*t*/ ${statement} const C=class D\nextends ComponentBaseClass {}`;
  const output = await compress(source, 'js');
  expect(output).toContain('const C=class D\nextends ComponentBaseClass');
  expect(output?.match(/\/\*t\*\//g)).toHaveLength(1);
  expect(output?.split(statement)).toHaveLength(2);
});

test.each([
  ['export const x=/*i\n*/1; /*t*/ class A{}', 'class A{}'],
  ["export const x={\n}; /*t*/ import 'a'; import 'b';", "import 'a';"],
])('keeps one copy of an already captured row before the class in %s', async (prefix, statement) => {
  const source = `${prefix} const C=class D\nextends VeryLongComponentBaseClass {}`;
  const output = await compress(source, 'js');
  expect(output).toContain('extends VeryLongComponentBaseClass');
  expect(output?.match(/\/\*t\*\//g)).toHaveLength(1);
  expect(output?.split(statement)).toHaveLength(2);
});

test('does not recapture a class initializer when the export starts on a long shared row', async () => {
  const source = `${' '.repeat(104)}/**/ export const\nb=class{x}; /*t*/ class C\nextends B {}`;
  const output = await compress(source);
  expect(output).toContain('b=class{x}; /*t*/ class C');
  expect(output?.match(/class C/g)).toHaveLength(1);
});

test.each(['js', 'ts'])('keeps an export after a long row printed by a block comment in .%s', async (ext) => {
  const row = `*/ export const b = '${'x'.repeat(85)}'; export const`;
  const output = await compress(`export const\na = 1; /*t\n${row}\nc = 2;`, ext);
  expect(output).toContain(row);
  expect(output).toContain('export const\nc = 2;');
});

test('does not mistake a field for part of its class name', async () => {
  expect(await compress('class Color { r; g; b; a; }', 'js')).toBe('class Color\nr\ng\nb\na');
});

test('keeps both classes even when one name starts with the other', async () => {
  expect(await compress('class AB {} class A { x=1; }')).toBe('class AB\nclass A\nx=1');
});

test('keeps the second header when its fields start on the following row', async () => {
  expect(await compress('class A {} class B {\n  y=2;\n}', 'js')).toBe('class A\nclass B\n⋮----\ny=2');
});

test('keeps direct string-keyed JavaScript function assignments at module scope', async () => {
  const source = `exports["x-y"] = function(x) { return x; };
if (ready) { exports["hidden"] = function() {}; }`;
  expect(await compress(source, 'js')).toBe('exports["x-y"] = function(x)');
});

test.each(['jsx', 'tsx'])('ignores a filtered JSX comment when counting captures on a long row in .%s', async (ext) => {
  const view = (size: number) => `export const view = <b>{/* x */}${'z'.repeat(size)}</b>;`;
  expect(await compress(view(85), ext)).toBe(view(85));
  expect(await compress(view(121), ext)).toBe('export const view =');
});
