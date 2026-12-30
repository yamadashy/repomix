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

test.each(['js', 'ts'])('keeps code after a trailing block comment without repeating it in .%s', async (ext) => {
  const source = 'export const a = 1,\n  b = 2; /* range\n  */ export const c = 3;';
  expect(await compress(source, ext)).toBe(source);
});

test('keeps a call after a trailing block comment even without a separate capture for the call', async () => {
  const source = 'export declare const x:\n  number; /* tail */ ready();';
  expect(await compress(source)).toBe(source);
});

test('prints the start of a multiline declaration after a trailing block comment once', async () => {
  const header = 'export const a = 1,\n  b = 2; /* range\n  */ export const c =';
  expect(await compress(`${header}\n  create();`)).toBe(header);
});

test('keeps the continuation of grouped imports after a trailing comment', async () => {
  const source = "export const\n  value = 1; /*t*/ import 'a'; import {\n  x\n} from 'b';";
  expect(await compress(source, 'js')).toBe(source);
});

test('keeps an import after consecutive commented declarations', async () => {
  const source = "export const\n  a = 1; /*a*/ export const\n  b = 2; /*b*/ import {\n  x\n} from 'b';";
  expect(await compress(source)).toBe(source);
});

test('prints a nested block comment in a following import once', async () => {
  const source = "export const\n  x = 1; /*a*/ import { /*b\n*/ value } from 'm'; f();\nexport const z = 3;";
  expect(await compress(source, 'js')).toBe(source);
});

test.each(['class C', 'export class C'])(
  'keeps a decorated %s and its extends clause in order after a trailing comment',
  async (declaration) => {
    const header = `export const\nx = 1; /*a\n*/ @d\n${declaration}\nextends B`;
    expect(await compress(`${header} {}`)).toBe(header);
  },
);

test('keeps a multiline signature after a trailing comment without repeating its first row', async () => {
  const signature = 'export const\n  value = 1; /*t*/ function f(\n  x)';
  expect(await compress(`${signature} {}`)).toBe(signature);
});

test('keeps a trailing comment when a long shared row hides the declaration', async () => {
  const source = `/*${'x'.repeat(120)}*/ export declare const x:\n  number; /*t*/ ready();`;
  expect(await compress(source)).toContain('number; /*t*/ ready();');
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
