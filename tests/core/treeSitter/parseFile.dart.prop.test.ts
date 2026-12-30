import * as fc from 'fast-check';
import { expect, test } from 'vitest';
import { parseFile } from '../../../src/core/treeSitter/parseFile.js';
import { createMockConfig } from '../../testing/testUtils.js';

test('keep Dart declarations without the contents of multiline initializers or local variables', async () => {
  const config = createMockConfig();
  await fc.assert(
    fc.property(
      fc.constantFrom('const', 'final', 'late final', 'var', 'List<int>'),
      fc.array(fc.nat(), { minLength: 1 }),
      async (prefix, values) => {
        const items = values.map((value) => `  ${value},`).join('\n');
        const source = `${prefix} numbers = [\n${items}\n];\nvoid run() {\n  final local = numbers;\n}`;
        expect(await parseFile(source, 'numbers.dart', config)).toBe(`${prefix} numbers = [\n⋮----\nvoid run() {`);
      },
    ),
  );
});
