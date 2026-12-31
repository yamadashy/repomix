import * as fc from 'fast-check';
import { expect, test } from 'vitest';
import { parseFile } from '../../../src/core/treeSitter/parseFile.js';
import { createMockConfig } from '../../testing/testUtils.js';

test('keep Lua signatures through nested module blocks but stop at function bodies', async () => {
  const config = createMockConfig();
  await fc.assert(
    fc.property(
      fc.array(fc.constantFrom('do', 'if ok then', 'if ok then else'), { minLength: 1 }),
      fc.constantFrom('function M.run', 'local function run', 'M.run = function', 'local run = wrap(function'),
      async (blocks, prefix) => {
        const signature = `${prefix}(arg, ...)`;
        const declaration = `${signature} return arg end${prefix.includes('wrap') ? ')' : ''}`;
        const source = [...blocks, declaration, ...blocks.map(() => 'end')].join('\n');
        expect(await parseFile(source, 'module.lua', config)).toBe(signature);
        for (const outer of ['function outer()', 'local outer = function()']) {
          expect(await parseFile(`${outer}\n${source}\nend`, 'module.lua', config)).toBe(outer);
        }
      },
    ),
  );
});
