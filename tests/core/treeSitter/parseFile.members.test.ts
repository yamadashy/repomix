import * as fc from 'fast-check';
import { expect, test } from 'vitest';
import { parseFile } from '../../../src/core/treeSitter/parseFile.js';
import { createMockConfig } from '../../testing/testUtils.js';

test.each(['js', 'jsx', 'ts', 'tsx'])(
  'keeps declarations without long values or handler bodies in .%s',
  async (ext) => {
    await fc.assert(
      fc.property(fc.integer({ min: 121, max: 1024 }), fc.constantFrom('λ', 'item', '$x'), async (size, name) => {
        const value = 'x'.repeat(size);
        const source = `export const data = "${value}";
class View {
  ${name} = "${value}";
  handle = (${name}) => "${value}";
}`;
        const output = await parseFile(source, `view.${ext}`, createMockConfig());
        expect(output).toBe(`export const data =\nclass View\n⋮----\n${name} =\nhandle = (${name}) =>`);
      }),
      { numRuns: 10 },
    );
  },
);

test.each(['js', 'ts'])('keeps the class name and inline fields together in .%s', async (ext) => {
  const source = 'class A { x = 1; handle = (x) => { return x; }; }';
  expect(await parseFile(source, `view.${ext}`, createMockConfig())).toBe('class A\nx = 1\nhandle = (x) =>');
});

test('keeps the decorator comment and the field on their own rows', async () => {
  const source = `class Entity {
  @PrimaryGeneratedColumn() // primary key
  private readonly primaryKeyIdentifierForLongTableName!: number;
  @Bind() // handler
  onChange = (event: Event) => notify(event);
}`;
  expect(await parseFile(source, 'entity.ts', createMockConfig())).toBe(
    'class Entity\n⋮----\n@PrimaryGeneratedColumn() // primary key\nprivate readonly primaryKeyIdentifierForLongTableName!: number\n@Bind() // handler\nonChange = (event: Event) =>',
  );
});

test('keeps the opening line of a wrapped handler, form and tagged template', async () => {
  const source = `class View {
  form = new FormGroup({
    hidden: true,
  });
  handle = debounce(async (e: Event) => {
    await save(e);
  });
}
export const Button = styled.div\`
  display: block;
\`;`;
  expect(await parseFile(source, 'view.ts', createMockConfig())).toBe(
    'class View\n⋮----\nform = new FormGroup({\nhandle = debounce(async (e: Event) => {\n⋮----\nexport const Button = styled.div`',
  );
});

test.each(['js', 'ts'])('bounds only the first value line in .%s', async (ext) => {
  const equal = `${'x'.repeat(119)}(`;
  const source = `export const keep = ${equal}
  hidden);
export const omit = x${equal}
  hidden);
export const next =
  build({
    hidden: true,
  });
`;
  expect(await parseFile(source.replaceAll('\n', '\r\n'), `limits.${ext}`, createMockConfig())).toBe(
    `export const keep = ${equal}\nexport const omit =\nexport const next =`,
  );
});

// These are the exact lines emitted by main before field and constant captures.
test.each([
  ['ts', 'function f() {} class A { x = 1; }', 'function f()', 'x = 1'],
  ['js', 'function f() {} export const X = 1;', 'function f()', 'export const X = 1;'],
  [
    'js',
    "var a = require('one'); exports.foo = function (a) { return a; };",
    "var a = require('one');",
    'exports.foo = function (a)',
  ],
  [
    'ts',
    'class C { x = 1; run() {} veryLongPropertyNameThatWillWinTheRow = 2; }',
    'class C { x = 1; run()',
    'veryLongPropertyNameThatWillWinTheRow = 2',
  ],
])('preserves the previous .%s header in %s', async (ext, source, previous, added) => {
  const output = await parseFile(source, `view.${ext}`, createMockConfig());
  expect(output?.split('\n')).toContain(previous);
  expect(output?.split('\n')).toContain(added);
});

test('keeps the previous capture alone on long shared rows', async () => {
  const source = `function f() {} export const X = "${'x'.repeat(100)}";`;
  expect(await parseFile(source, 'bundle.js', createMockConfig())).toBe('function f()');
});

test.each(['js', 'ts'])('prints each binding and comment once in .%s', async (ext) => {
  const source =
    'export const a = 1,\n b = () => { return 2; };\nexport const data =\n // note\n build({ hidden: true });';
  const output = await parseFile(source, `a.${ext}`, createMockConfig());
  expect(output?.match(/b = \(\) =>/g)).toHaveLength(1);
  expect(output?.match(/\/\/ note/g)).toHaveLength(1);
  expect(output).toContain('export const data =\n');
});

test('keeps compact fields and function assignments in source order', async () => {
  const source = `class C { x = 1; };
class D {
  x = 1; y = 2;
}
exports.a = function (x) {}; exports.b = function (y) {};
exports.foo = function* (a) { yield a; };`;
  const output = await parseFile(source, 'a.js', createMockConfig());
  expect(output?.split('\n').filter((line) => line !== '⋮----')).toEqual([
    'class C',
    'x = 1',
    'class D',
    'x = 1',
    'y = 2',
    'exports.a = function (x)',
    'exports.b = function (y)',
    'exports.foo = function* (a)',
  ]);
});

test.each(['', '@Dec()\n'])('keeps export on its own line after %s', async (prefix) => {
  expect(await parseFile(`${prefix}export\nclass A {}`, 'a.ts', createMockConfig())).toBe(`${prefix}export class A`);
});

test('keeps distinct fields even when one name is a suffix of the other', async () => {
  expect(await parseFile('class C { foo = 1; oo = 1; }', 'c.js', createMockConfig())).toBe('class C\nfoo = 1\noo = 1');
});

test('groups a decorated field with the other fields on its printed row', async () => {
  const source = 'class C {\n @D()\n x = 1; y = 2; z = 3;\n}';
  expect(await parseFile(source, 'c.ts', createMockConfig())).toBe('class C\n⋮----\n@D()\nx = 1\ny = 2\nz = 3');
});

test('keeps a header-row field before a semicolon-free field on another row', async () => {
  expect(await parseFile('class C { x = 1\n y = 2\n}', 'c.js', createMockConfig())).toBe(
    'class C\nx = 1\n⋮----\ny = 2',
  );
});

test('does not turn a recovered Flow local declaration into a standalone const field', async () => {
  const source = `export default class C extends Component<Props, State> {
 state: State = initial;
 static m(error: any): {
 ok: boolean,
 msg: string | null,
 other: boolean,
 } {
 const ready = true;
 const done = false;
 }
}`;
  const output = await parseFile(source, 'c.js', createMockConfig());
  expect(output).toBe('export default class C extends Component<Props, State> {\n⋮----\nready = true\ndone = false');
});

test.each([' ', '\n '])('keeps a comment inside a complete constant only once after %j', async (gap) => {
  const declaration = `export const a = 1,${gap}// note\n b = 2;`;
  expect(await parseFile(`${declaration}\n// outside`, 'c.ts', createMockConfig())).toBe(`${declaration}\n// outside`);
});

test.each(['js', 'ts'])('prints a complete grouped constant and its nested method once in .%s', async (ext) => {
  const source = 'export const a = { f() {/*c*/} }, b = 1;';
  expect(await parseFile(source, `view.${ext}`, createMockConfig())).toBe(source);
});

test.each(['js', 'ts'])('does not repeat a field printed on the last row of a comment in .%s', async (ext) => {
  const source = 'class C {\n  x = 1;\n  /* a\n  b */ y = 2;\n}';
  expect(await parseFile(source, `view.${ext}`, createMockConfig())).toBe('class C\n⋮----\nx = 1\n/* a\n  b */ y = 2;');
});

test.each([
  ['js', 'export const x = 1;'],
  ['ts', 'export const x = 1;'],
  ['js', 'exports.foo = function (x) {};'],
])('does not repeat a .%s declaration fully printed by a comment: %s', async (ext, declaration) => {
  const source = `/* a\n b */ ${declaration}`;
  expect(await parseFile(source, `a.${ext}`, createMockConfig())).toBe(source);
});

test('keeps declarations that extend beyond a multiline comment', async () => {
  const source = '/* a\n b */ export const x = 1,\n y = 2;';
  expect(await parseFile(source, 'a.ts', createMockConfig())).toContain('y = 2;');
});

test.each(['js', 'jsx', 'mjs', 'cjs'])('keeps the constructor signature of a class in .%s', async (ext) => {
  const source = `export class Client extends Base {
  constructor(url, { retries = 3 } = {}) {
    super();
    this.url = url;
  }

  send() {
    return this.url;
  }
}`;
  expect(await parseFile(source, `client.${ext}`, createMockConfig())).toBe(
    'export class Client extends Base\n⋮----\nconstructor(url, { retries = 3 } = {})\n⋮----\nsend()',
  );
});
