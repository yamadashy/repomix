import * as fc from 'fast-check';
import { expect, test } from 'vitest';
import { CHUNK_SEPARATOR, parseFile } from '../../../src/core/treeSitter/parseFile.js';
import { createMockConfig } from '../../testing/testUtils.js';

const compress = (source: string, ext: string) => parseFile(source, `example.${ext}`, createMockConfig());

test('prints a TypeScript interface, alias and enum once and joins adjacent declarations', async () => {
  const source = `export interface Store<T> {
  /** Reads one value */
  get(id: string): T;
}
export type Options = {
  // Upper bound
  limit: number;
};
export enum Kind {
  // Default
  Normal,
}`;
  expect(await compress(source, 'ts')).toBe(source);
});

test('prints comments inside a Go interface and struct only once', async () => {
  const source = `package p
type Store interface {
  // Reads one value.
  Get(id string) string
}
type Item struct {
  // A name.
  Name string
}`;
  expect(await compress(source, 'go')).toBe(source);
});

test('prints a comment inside a Flow type once', async () => {
  const source = '// @flow\nexport type Options = {\n  /** Upper bound */\n  limit: number,\n};';
  expect(await compress(source, 'js')).toBe(source);
});

test('a field split off the class row cannot cover a field on the next row', async () => {
  expect(await compress('class A { foo = 1;\n  oo = 1;\n}', 'ts')).toBe('class A\nfoo = 1\n⋮----\noo = 1');
  expect(await compress('class A {\n  x; max\n  max;\n}', 'js')).toBe('class A\n⋮----\nx\nmax\n⋮----\nmax');
});

test('keeps a field whose name also occurs in the printed part of its row', async () => {
  expect(await compress('class A\n  extends Base { a; }', 'ts')).toBe('class A\nextends Base\n⋮----\na');
});

test('only removes the comment inside a printed signature, even when the body repeats it', async () => {
  const signature = 'function read(\n  // key\n  key: string,\n)';
  const source = `${signature} {\n  // key\n  return key;\n}`;
  expect(await compress(source, 'ts')).toBe(`${signature}\n⋮----\n// key`);
});

test('keeps a trailing comment on a partially printed signature row', async () => {
  const signature = 'function start(\n  port: number,\n): {close(): void}';
  const output = await compress(`${signature} { // body\n  return server;\n}`, 'ts');
  expect(output).toContain(signature);
  expect(output).toContain('// body');
});

test('keeps every generated member once per interface, including identical rows in different types', async () => {
  const member = fc.record({ comment: fc.boolean(), multiline: fc.boolean() });
  await fc.assert(
    fc.property(fc.array(member, { minLength: 1 }), fc.constantFrom('\n', '\r\n'), async (members, eol) => {
      const body = members
        .map(({ comment, multiline }, i) => {
          const params = multiline ? '\n    id: string,\n  ' : 'id: string';
          return `${comment ? '  /** Read */\n' : ''}  get${i}(${params}): string;`;
        })
        .join('\n');
      const types = ['First', 'Second'].map((name) => `interface ${name} {\n${body}\n}`);
      const source = types.join('\n\n').replaceAll('\n', eol);
      expect((await compress(source, 'ts'))?.replaceAll('\r', '')).toBe(types.join(`\n${CHUNK_SEPARATOR}\n`));
    }),
  );
});
