import * as fc from 'fast-check';
import { expect, test } from 'vitest';
import { redactProcessorCommand } from '../../src/shared/urlRedact.js';

const piece = fc.oneof(
  fc.string(),
  fc.constantFrom('https://x', '@h.invalid', '?token=x', '&token=x', 'user:value@h.invalid:path'),
  fc.constantFrom(...' \t\n&;|<>(){}$`"\'\\^!%'),
);

test('processor command display preserves shell syntax in order', async () => {
  const syntax = (text: string) => text.match(/[\s&;|<>()${}`"'\\]/g) ?? [];
  const cmdSyntax = (text: string) => text.match(/[\s&;|<>()${}`"'\\^!%]/g) ?? [];
  await fc.assert(
    fc.property(fc.array(piece), (pieces) => {
      const command = `tool https://h.invalid/?token=x${pieces.join('')}`;
      expect(syntax(redactProcessorCommand(command, 'linux'))).toEqual(syntax(command));
      expect(cmdSyntax(redactProcessorCommand(command, 'win32'))).toEqual(cmdSyntax(command));
    }),
  );
});
