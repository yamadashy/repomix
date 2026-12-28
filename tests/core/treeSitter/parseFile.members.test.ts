import fc from 'fast-check';
import { expect, test } from 'vitest';
import { parseFile } from '../../../src/core/treeSitter/parseFile.js';
import { createMockConfig } from '../../testing/testUtils.js';

test.each(['js', 'jsx', 'ts', 'tsx'])(
  'keeps declarations without long values or handler bodies in .%s',
  async (ext) => {
    await fc.assert(
      fc.asyncProperty(fc.integer({ min: 121, max: 1024 }), fc.constantFrom('λ', 'item', '$x'), async (size, name) => {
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
