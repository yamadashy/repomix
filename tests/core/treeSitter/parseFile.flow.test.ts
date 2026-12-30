import { describe, expect, test } from 'vitest';
import { LanguageParser } from '../../../src/core/treeSitter/languageParser.js';
import { parseFile } from '../../../src/core/treeSitter/parseFile.js';
import { createMockConfig } from '../../testing/testUtils.js';

const compress = (source: string, file = 'example.js') => parseFile(source, file, createMockConfig());

describe('Flow in JavaScript', () => {
  test.each([
    ['js', '// @flow'],
    ['js', '/** @check-jsdoc @flow strict */'],
    ['jsx', '/**\n * License\n * @flow strict\n */'],
    ['mjs', '#!/usr/bin/env node\n/* @flow strict-local */'],
    ['cjs', '\uFEFF/* license */\r\n//@flow'],
  ])('keeps a type alias after a leading pragma in .%s', async (ext, header) => {
    const type = 'export type RecordId = string;';
    expect(await compress(`${header}\n${type}`, `example.${ext}`)).toContain(type);
  });

  test.each([
    '// @noflow',
    '// @noflow\n// @flow',
    '// @format @noflow @flow',
    '// No need to add @flow here',
    '// @flowish',
    '/* @flow-tools */',
    "const text = '@flow';",
    '/* license */\nrun();\n// @flow',
    '// license\nrun(); /* @flow */',
  ])('keeps the JavaScript grammar for %s', (source) => {
    expect(new LanguageParser().guessTheLang('example.js', source)).toBe('javascript');
  });

  test('leaves other extensions alone', () => {
    const parser = new LanguageParser();
    expect(parser.guessTheLang('sample.flow', '// @flow')).toBeUndefined();
    expect(parser.guessTheLang('sample.mjsx', '// @flow')).toBe('javascript');
    expect(parser.guessTheLang('sample.tsx', '// @flow')).toBe('tsx');
  });

  test('keeps exact objects, bounds, nullable fields and methods without their bodies', async () => {
    const result = await compress(`/** @flow strict */
import type {Entity} from './entity';
export type Row = {| +id: string, value: ?number |};
export function read<T: Entity>(item: ?T): ?string {
  return item?.id;
}
class Store {
  cached: ?Row;
  get(id: string): ?Row {
    return this.cached;
  }
}`);
    expect(result).toContain('export type Row = {| +id: string, value: ?number |};');
    expect(result).toContain('export function read<T: Entity>(item: ?T): ?string');
    expect(result).toContain('class Store');
    expect(result).toContain('cached: ?Row');
    expect(result).toContain('get(id: string): ?Row');
    expect(result).not.toContain('return');
  });

  test('keeps the class after a typed for-in loop', async () => {
    const result = await compress(`// @flow
for (const k: string in {}) {}
export class A {}`);
    expect(result).toBe('// @flow\n⋮----\nexport class A');
  });

  test.each([
    'for (let k: string in obj) {}',
    'for (var k: Key<T> in obj) {}',
    'for (const k: string of keys) {}',
    'for (let [k, v]: [Key<T>, V] of entries) {}',
    'for (var {key: k}: Item of items) {}',
    'for await (const item: Item of stream) {}',
    'for (const entry: Map<\r\n  K, V\r\n> of entries) {}',
    'for (let i: number = 0; i < 10; i++) {}',
    'try {} catch (e: mixed) {}',
    'let k: ?string;',
  ])('keeps declarations after %s', async (statement) => {
    const result = await compress(`// @flow\r\n${statement}\r\nexport class After {}`);
    expect(result).toContain('export class After');
  });

  test('keeps declarations interpolated into a template that looks like a typed loop', async () => {
    const result = await compress(`// @flow
const text = \`for (const k:
\${class Hidden {
  field: string
}} in obj)\`;
export class After {}`);
    expect(result).toContain('class Hidden');
    expect(result).toContain('field: string');
    expect(result).toContain('export class After');
  });

  test('does not pair a commented loop with a later in operator', async () => {
    const result = await compress(`// @flow
// for (const k: string
export class A {}
export const ok = value in obj;`);
    expect(result).toContain('export class A');
    expect(result).toContain('export const ok = value in obj;');
  });

  test('keeps declarations following a single-argument function type', async () => {
    const result = await compress(`// @flow
type Request = {
  send: (T => mixed) | null,
};
function run(input: Request): void {
  if (input.send) input.send('data');
}
function read<T: Request>(item: ?T): ?string {
  return item?.id;
}`);
    expect(result).toContain('send: (T => mixed) | null,');
    expect(result).toContain('function run(input: Request): void');
    expect(result).toContain('function read<T: Request>(item: ?T): ?string');
    expect(result).not.toContain('if (input.send)');
  });

  test('keeps an exported alias in a TSX error even without a trailing comment', async () => {
    const result = await compress(`// @flow
export type Get =
  | ?() => ?string
  | ?() => ?number;
type Props = Item & {name: string};
export type Id = string;`);
    expect(result).toContain('export type Id = string;');
  });

  test('keeps CommonJS imports, assignments, generators and object arrows', async () => {
    const result = await compress(`// @flow
const fs = require('fs');
const hooks = {
  getSource: () => fs.readFileSync('hidden'),
};
exports.read = () => hidden();
exports.write = function (data) { hidden(data); };
function* values() { yield hidden(); }`);
    expect(result).toContain("const fs = require('fs');");
    expect(result).toContain('getSource: () =>');
    expect(result).toContain('exports.read = () =>');
    expect(result).toContain('exports.write = function (data)');
    expect(result).toContain('function* values()');
    expect(result).not.toContain('hidden');
  });

  test('keeps a component signature and destructured default arrow without their bodies', async () => {
    const result = await compress(
      `// @flow
const {load = () => hidden()} = options;
export default component Card(label: string) {
  return <span>{label}</span>;
}`,
      'card.jsx',
    );
    expect(result).toContain('load = () =>');
    expect(result).toContain('export default component Card(label: string)');
    expect(result).not.toMatch(/hidden|<span>/);
  });

  test('preserves source text and positions around syntax that needs TSX recovery', async () => {
    const result = await compress(`// @flow
export const label = 'component Foo() and (T => mixed)';
const id = (value: number): number => value;`);
    expect(result).toContain("export const label = 'component Foo() and (T => mixed)';");
    expect(result).toMatch(/const id = \(value: number\): number =>$/);
  });
});
