import * as fc from 'fast-check';
import { expect, test } from 'vitest';
import { redactProcessorCommand } from '../../src/shared/urlRedact.js';

const encodedByte = fc.integer({ min: 0, max: 255 }).map((byte) => `%${byte.toString(16).padStart(2, '0')}`);

const piece = fc.oneof(
  fc.string(),
  encodedByte,
  fc.constantFrom('https://x', '@h.invalid', '?token=x', '&token=x', 'user:value@h.invalid:path'),
  fc.constantFrom(...' \t\n&;|<>(){}$`"\'\\^!%'),
);

test('processor command display preserves shell syntax in order', async () => {
  const syntax = (text: string) => text.match(/[\s&;|<>()${}`"'\\]/g) ?? [];
  const cmdSyntax = (text: string) => text.match(/[\s&;|<>()${}`"'\\^!]|%(?![\da-f]{2})/gi) ?? [];
  await fc.assert(
    fc.property(fc.array(piece), (pieces) => {
      const command = `tool https://h.invalid/?token=x${pieces.join('')}`;
      expect(syntax(redactProcessorCommand(command, 'linux'))).toEqual(syntax(command));
      expect(cmdSyntax(redactProcessorCommand(command, 'win32'))).toEqual(cmdSyntax(command));
    }),
  );
});

test('Windows masks percent-encoded credential bytes and keeps literal percent signs and variables', async () => {
  await fc.assert(
    fc.property(
      fc.array(encodedByte, { minLength: 1 }),
      fc.constantFrom('%', '%2', '%2G', '%NAME%', '%CD%', '!NAME!'),
      (bytes, suffix) => {
        const value = `p${bytes.join('')}q`;
        const command = `tool "https://${value}@h.invalid/x?token=${value}${suffix}" {file}`;
        expect(redactProcessorCommand(command, 'win32')).toBe(
          `tool "https://***@h.invalid/x?token=***${suffix}" {file}`,
        );
      },
    ),
  );
});
