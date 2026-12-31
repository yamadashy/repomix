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

test('omits multiline executable expressions in extends clauses but keeps object types', async () => {
  const source = 'const View = class extends mixin({\n a: 1\n}) {\n x = 2;\n};';
  expect(await compress(source)).toBe('const View = class extends mixin({\n⋮----\nx = 2');
  const factory = 'class A extends (() => {\n  hidden();\n  return Base;\n})() {\n  run() {}\n}';
  expect(await compress(factory)).toBe('class A extends (() => {\n⋮----\nrun()');
  const expression = 'class C extends (() => (\n  hidden(),\n  Base\n))() {\n  run() {}\n}';
  expect(await compress(expression)).toBe('class C extends (() => (\n⋮----\nrun()');
  const literal = 'class D extends ({\n  a: hidden(),\n}).Base {\n  run() {}\n}';
  expect(await compress(literal)).toBe('class D extends ({\n⋮----\nrun()');
  const array = 'class F extends [\n  hidden(),\n][0] {\n  run() {}\n}';
  expect(await compress(array)).toBe('class F extends [\n⋮----\nrun()');
  expect(await compress('class G extends (flag ?\n  hidden() :\n  Base) {}')).toBe('class G extends (flag ?');
  expect(await compress('class H extends (\n  hidden(),\n  Base) {}')).toBe('class H extends (');
  expect(await compress('class E extends Base<{\n  a: string;\n}> {}')).toBe('class E extends Base<{\na: string;\n}>');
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

test.each(['js', 'ts'])('keeps a class below an export omitted on a long import row in .%s', async (ext) => {
  const source = `import "${'x'.repeat(100)}"; export const\nC=class Named { x; };`;
  const output = await compress(source, ext);
  expect(output).toContain('C=class Named\nx');
});

test.each(['js', 'ts'])('keeps the export below a long row that ends a comment in .%s', async (ext) => {
  const source = `/*a\n*/ export const b = '${'x'.repeat(85)}'; export const\nc = 2;`;
  expect(await compress(source, ext)).toContain('export const\nc = 2;');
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
