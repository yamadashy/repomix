import * as fc from 'fast-check';
import { expect, test } from 'vitest';
import { processFiles } from '../../../src/core/file/fileProcess.js';
import fileProcessWorker from '../../../src/core/file/workers/fileProcessWorker.js';
import { inlineInitTaskRunner } from '../../testing/taskRunnerDoubles.js';
import { createMockConfig } from '../../testing/testUtils.js';

// Give the worker unambiguous whole-line comments. The same text is data in
// Markdown and plain text, even if the basename starts with "Dockerfile".
const fileArb = fc.constantFrom(
  { name: 'index.ts', comment: '// note' },
  { name: 'app.mjs', comment: '// note' },
  { name: 'main.py', comment: '# note' },
  { name: 'Makefile', comment: '# note' },
  { name: 'Dockerfile.dev', comment: '# note' },
  { name: 'Dockerfile.md', comment: null },
  { name: 'plain.txt', comment: null },
);
const inputArb = fc.record({
  file: fileArb,
  upper: fc.boolean(),
  eol: fc.constantFrom('\n', '\r\n'),
  blank: fc.constantFrom('', '\t', '  ', '\u3000'),
  leading: fc.constantFrom(0, 1, 2, 7, 8, 9, 98),
  indent: fc.constantFrom('', '    ', '\t'),
  value: fc.constantFrom('ok', '日本語', '😀'),
  // Data URI and bare payloads have different minimum lengths.
  uri: fc.boolean(),
  offset: fc.constantFrom(-1, 0, 1),
  output: fc.record({
    removeComments: fc.boolean(),
    truncateBase64: fc.boolean(),
    removeEmptyLines: fc.boolean(),
    showLineNumbers: fc.boolean(),
  }),
});

test('file transforms preserve code, indentation and line references through comment removal (property)', async () => {
  const deps = { initTaskRunner: inlineInitTaskRunner(fileProcessWorker) };
  await fc.assert(
    fc.property(inputArb, async ({ file, upper, eol, blank, leading, indent, value, uri, offset, output }) => {
      const path = `src/${upper ? file.name.toUpperCase() : file.name}`;
      const prefix = uri ? 'data:image/png;base64,' : '';
      const payload = 'AbcDef0123456789'.repeat(17).slice(0, (uri ? 40 : 256) + offset);
      const first = `${indent}label = "${value}"`;
      const comment = file.comment ?? '# note';
      const content =
        (blank + eol).repeat(leading) + [first, comment, blank, `image = "${prefix}${payload}"`, ''].join(eol);

      const result = await processFiles([{ path, content }], createMockConfig({ output }), () => {}, deps);

      // Model the visible rows from their roles, without rescanning the source.
      // Comment removers right-trim each row, including the CR in a CRLF.
      const stripped = output.removeComments && file.comment !== null;
      const image = output.truncateBase64 && offset >= 0 ? `${payload.slice(0, 32)}...` : payload;
      const middle = stripped ? ['', ''] : [comment, blank];
      const rows = [
        first,
        ...(output.removeEmptyLines ? (stripped ? [] : [comment]) : middle),
        `image = "${prefix}${image}"`,
      ];
      // Number original lines unless blank lines were explicitly removed.
      const skipped = output.removeEmptyLines ? 0 : leading;
      const width = String(skipped + rows.length).length;
      const expected = output.showLineNumbers
        ? rows.map((row, i) => `${String(skipped + i + 1).padStart(width)}: ${row}`)
        : [first.trimStart(), ...rows.slice(1)];
      expect(result).toEqual([{ path, content: expected.join(stripped ? '\n' : eol) }]);
    }),
  );
});
