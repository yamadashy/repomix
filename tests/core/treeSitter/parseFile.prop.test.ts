import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import { CHUNK_SEPARATOR, parseFile } from '../../../src/core/treeSitter/parseFile.js';
import { createMockConfig } from '../../testing/testUtils.js';

const config = createMockConfig();

// The golden fixtures cover every supported language and serve as the seed corpus.
const fixturesDir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures');
const fixtures = fs
  .readdirSync(fixturesDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .flatMap((langDir) =>
    fs
      .readdirSync(path.join(fixturesDir, langDir.name))
      .filter((fileName) => !fileName.endsWith('.expected'))
      .map((fileName) => ({
        filePath: fileName,
        content: fs.readFileSync(path.join(fixturesDir, langDir.name, fileName), 'utf8'),
        // Source fragments that the compressed output must keep (none for fixtures).
        mustKeep: [] as string[],
      })),
  )
  .sort((a, b) => a.filePath.localeCompare(b.filePath));

type Source = (typeof fixtures)[number];

// Parameters are written on the definition line, or one per line with a trailing comma.
const layoutArb = fc.constantFrom('inline', 'multiline');
const joinParams = (params: string[], layout: string, indent: string): string =>
  layout === 'inline' || params.length === 0
    ? params.join(', ')
    : `\n${params.map((param) => `${indent}${param},`).join('\n')}\n`;

// Python function and class definitions, with non-ASCII identifiers (PEP 3131).
const pythonNameArb = fc.constantFrom('f', 'run_task', '_helper2', '日本', 'café', 'λ', 'données');
const pythonParamArb = fc
  .record({
    name: fc.constantFrom('x', 'value', '名前', 'ñ'),
    type: fc.option(fc.constantFrom('int', 'dict[str, int]', '"Foo"', 'Callable[[int], str]'), { nil: undefined }),
    defaultValue: fc.option(fc.constantFrom('1', 'None', '{"a": 1}', 'lambda v: v'), { nil: undefined }),
  })
  .map(({ name, type, defaultValue }) => {
    const annotated = type ? `${name}: ${type}` : name;
    return defaultValue === undefined ? annotated : `${annotated}${type ? ' = ' : '='}${defaultValue}`;
  });
const uniqueParams = (paramArb: fc.Arbitrary<string>) =>
  fc.uniqueArray(paramArb, { maxLength: 3, selector: (param) => param.split(/[\s:=]/)[0] });
const pythonSourceArb: fc.Arbitrary<Source> = fc
  .record({
    name: pythonNameArb,
    params: uniqueParams(pythonParamArb),
    returnType: fc.option(fc.constantFrom('int', 'dict[str, "日本"]', 'None'), { nil: undefined }),
    isAsync: fc.boolean(),
    decorator: fc.option(fc.constantFrom('@staticmethod', '@app.route("/x")'), { nil: undefined }),
    className: fc.option(pythonNameArb, { nil: undefined }),
    bases: uniqueParams(fc.constantFrom('Base', 'Generic[T]', 'metaclass=Meta')),
    layout: layoutArb,
  })
  .map(({ name, params, returnType, isAsync, decorator, className, bases, layout }) => {
    const indent = className ? '    ' : '';
    const definition = `${isAsync ? 'async ' : ''}def ${name}(${joinParams(params, layout, `${indent}    `)})${
      returnType ? ` -> ${returnType}` : ''
    }:`;
    const lines = [
      ...(className ? [`class ${className}${bases.length > 0 ? `(${joinParams(bases, layout, '    ')})` : ''}:`] : []),
      ...(decorator ? [`${indent}${decorator}`] : []),
      `${indent}${definition}`,
      `${indent}    return 1`,
    ];
    return {
      filePath: 'generated.py',
      content: `${lines.join('\n')}\n`,
      mustKeep: [
        `def ${name}(`,
        ...params,
        ...(returnType ? [`-> ${returnType}`] : []),
        ...(className ? [`class ${className}`, ...bases] : []),
      ],
    };
  });

// Go functions and methods whose parameter and result types contain braces.
const goNameArb = fc.constantFrom('F', 'run', 'Ωmega', '日本');
const goParamArb = fc.constantFrom(
  'x int',
  'v interface{}',
  'fn func(int) error',
  'm map[string]struct{}',
  'opts ...any',
);
const goSourceArb: fc.Arbitrary<Source> = fc
  .record({
    name: goNameArb,
    params: uniqueParams(goParamArb),
    result: fc.option(fc.constantFrom('error', '(int, error)', 'interface{}', 'map[string]interface{}'), {
      nil: undefined,
    }),
    receiver: fc.option(fc.constantFrom('(s *Server)', '(c Cache[K])'), { nil: undefined }),
    layout: layoutArb,
  })
  .map(({ name, params, result, receiver, layout }) => {
    const signature = `func ${receiver ? `${receiver} ` : ''}${name}(${joinParams(params, layout, '\t')})${
      result ? ` ${result}` : ''
    }`;
    return {
      filePath: 'generated.go',
      content: `package main\n\n${signature} {\n\treturn\n}\n`,
      mustKeep: [`${name}(`, ...params, ...(result ? [result] : []), ...(receiver ? [receiver] : [])],
    };
  });

// TypeScript classes whose type parameters or heritage contain braces, and functions with
// parameters split across lines.
const tsNameArb = fc.constantFrom('C', 'Repo', '日本', 'Café');
const tsGenericsArb = fc.option(fc.constantFrom('<T>', '<T extends {id: string}>', '<T = {}>', '<K extends keyof T>'), {
  nil: undefined,
});
const tsClassArb: fc.Arbitrary<Source> = fc
  .record({
    name: tsNameArb,
    generics: tsGenericsArb,
    heritage: fc.option(fc.constantFrom('extends Base', 'extends Base<{a: 1}>', 'implements I<{b: 2}>'), {
      nil: undefined,
    }),
    prefix: fc.constantFrom('', 'export ', 'export abstract ', 'export default '),
    heritageOnNextLine: fc.boolean(),
  })
  .map(({ name, generics, heritage, prefix, heritageOnNextLine }) => {
    const header = `${prefix}class ${name}${generics ?? ''}`;
    const headerLines = heritage
      ? heritageOnNextLine
        ? `${header}\n  ${heritage} {`
        : `${header} ${heritage} {`
      : `${header} {`;
    return {
      filePath: 'generated.ts',
      content: `${headerLines}\n  x = 1;\n}\n`,
      mustKeep: [`class ${name}${generics ?? ''}`, ...(heritage ? [heritage] : [])],
    };
  });
const tsFunctionArb: fc.Arbitrary<Source> = fc
  .record({
    name: tsNameArb,
    generics: tsGenericsArb,
    params: uniqueParams(fc.constantFrom('x: number', 'opts: {a: string}', 'cb: () => void', '{ y }: Y')),
    returnType: fc.option(fc.constantFrom('void', '{ok: boolean}', 'Promise<日本>'), { nil: undefined }),
    layout: layoutArb,
  })
  .map(({ name, generics, params, returnType, layout }) => ({
    filePath: 'generated.ts',
    content: `export function ${name}${generics ?? ''}(${joinParams(params, layout, '  ')})${
      returnType ? `: ${returnType}` : ''
    } {\n  return;\n}\n`,
    mustKeep: [`function ${name}${generics ?? ''}(`, ...params, ...(returnType ? [`: ${returnType}`] : [])],
  }));

const generatedSourceArb = fc.oneof(pythonSourceArb, goSourceArb, tsClassArb, tsFunctionArb);
const sourceArb = fc.oneof(fc.constantFrom(...fixtures), generatedSourceArb);

// CRLF on every line, or on a random subset of lines.
const withCrlf = (content: string, crlfLines: boolean[] | 'all'): string =>
  content
    .split('\n')
    .map((line, i, all) =>
      i < all.length - 1 && (crlfLines === 'all' || crlfLines[i % Math.max(crlfLines.length, 1)]) ? `${line}\r` : line,
    )
    .join('\n');
const crlfArb = fc.oneof(fc.constant('all' as const), fc.array(fc.boolean(), { minLength: 1, maxLength: 8 }));

const compress = async (source: Source, content = source.content): Promise<string> => {
  const result = await parseFile(content, source.filePath, config);
  expect(typeof result).toBe('string');
  return result as string;
};

describe('parseFile (property)', () => {
  test('compressing CRLF input gives the LF output with CRs', async () => {
    await fc.assert(
      fc.asyncProperty(sourceArb, crlfArb, async (source, crlfLines) => {
        const lfOutput = await compress(source);
        const crlfOutput = await compress(source, withCrlf(source.content, crlfLines));
        expect(crlfOutput.replaceAll('\r', '')).toBe(lfOutput);
      }),
    );
  });

  test('every emitted line is taken from a line of the input', async () => {
    await fc.assert(
      fc.asyncProperty(sourceArb, async (source) => {
        const inputLines = source.content.split('\n');
        for (const line of (await compress(source)).split('\n')) {
          if (line !== CHUNK_SEPARATOR) {
            expect(inputLines.some((inputLine) => inputLine.includes(line.trim()))).toBe(true);
          }
        }
      }),
    );
  });

  test('signatures keep their name, parameters, type parameters and return type', async () => {
    await fc.assert(
      fc.asyncProperty(generatedSourceArb, async (source) => {
        const output = await compress(source);
        for (const fragment of source.mustKeep) {
          expect(output).toContain(fragment);
        }
      }),
    );
  });
});
