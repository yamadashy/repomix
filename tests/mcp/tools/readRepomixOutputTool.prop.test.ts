import type fs from 'node:fs/promises';
import fc from 'fast-check';
import { describe, expect, test, vi } from 'vitest';
import { registerReadRepomixOutputTool } from '../../../src/mcp/tools/readRepomixOutputTool.js';
import { silenceLogger } from '../../testing/loggerDoubles.js';
import { createMcpServerDouble, type ToolHandler } from '../../testing/mcpServerDoubles.js';

interface ReadArgs {
  outputId: string;
  startLine?: number;
  endLine?: number;
}

interface ReadResult {
  content: string;
  totalLines: number;
  linesRead: number;
  startLine?: number;
  endLine?: number;
}

const createHandler = (content: string): ToolHandler<ReadArgs> => {
  const server = createMcpServerDouble();
  registerReadRepomixOutputTool(server.server, undefined, {
    access: vi.fn(async () => {}),
    readFile: vi.fn(async () => content) as unknown as typeof fs.readFile,
    getOutputFilePath: () => '/virtual/output.xml',
    requiresSecretScan: () => false,
    createSecretLintConfig: vi.fn(),
    runSecretLint: vi.fn(async () => null),
  });
  return server.toolHandler<ToolHandler<ReadArgs>>();
};

// Line pieces include '\r' (CRLF output) and non-ASCII graphemes; '\n' is the separator only.
const lineArb = fc
  .array(fc.oneof(fc.constantFrom('', ' ', '\r', '<file path="a">', '</file>'), fc.string({ unit: 'grapheme' })), {
    maxLength: 4,
  })
  .map((parts) => parts.join('').replaceAll('\n', ''));
const linesArb = fc.array(lineArb, { minLength: 1, maxLength: 12 });

// Bounds range past the end of the file so EOF clamping and out-of-range starts are exercised.
const boundArb = fc.option(fc.integer({ min: 1, max: 16 }), { nil: undefined });

describe('read_repomix_output line range (property)', () => {
  test('the reported range matches the returned lines, clamped at EOF', async () => {
    silenceLogger();
    await fc.assert(
      fc.asyncProperty(linesArb, boundArb, boundArb, async (lines, startLine, endLine) => {
        const content = lines.join('\n');
        const result = await createHandler(content)({ outputId: 'id', startLine, endLine });

        const total = lines.length;
        const start = startLine ?? 1;
        if (start > total || (endLine !== undefined && start > endLine)) {
          expect(result.isError).toBe(true);
          return;
        }

        const end = Math.min(endLine ?? total, total);
        const structured = result.structuredContent as unknown as ReadResult;
        expect(result.isError).toBeUndefined();
        expect(structured.content).toBe(lines.slice(start - 1, end).join('\n'));
        expect(structured.totalLines).toBe(total);
        expect(structured.startLine).toBe(start);
        expect(structured.endLine).toBe(end);
        expect(structured.linesRead).toBe(end - start + 1);
      }),
    );
  });
});
