import fc from 'fast-check';
import { expect, test } from 'vitest';
import { parseFile } from '../../../src/core/treeSitter/parseFile.js';
import { createMockConfig } from '../../testing/testUtils.js';

test('keep stacked decorators in order even when names repeat', async () => {
  const config = createMockConfig();
  await fc.assert(
    fc.asyncProperty(fc.array(fc.constantFrom('@A', '@B()', '@C(1)'), { minLength: 1 }), async (stack) => {
      const source = [...stack, 'export class Example'].join('\n');
      expect(await parseFile(`${source} {}`, 'example.ts', config)).toBe(source);
    }),
  );
});
