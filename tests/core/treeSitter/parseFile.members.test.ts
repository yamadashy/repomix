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

test('keeps the decorator comment and the field on their own rows', async () => {
  const source = `class Entity {
  @PrimaryGeneratedColumn() // primary key
  private readonly primaryKeyIdentifierForLongTableName!: number;
  @Bind() // handler
  onChange = (event: Event) => notify(event);
}`;
  expect(await parseFile(source, 'entity.ts', createMockConfig())).toBe(
    'class Entity\n⋮----\n@PrimaryGeneratedColumn() // primary key\nprivate readonly primaryKeyIdentifierForLongTableName!: number\n@Bind() // handler\nonChange = (event: Event) =>',
  );
});

test('keeps the opening line of a wrapped handler, form and tagged template', async () => {
  const source = `class View {
  form = new FormGroup({
    hidden: true,
  });
  handle = debounce(async (e: Event) => {
    await save(e);
  });
}
export const Button = styled.div\`
  display: block;
\`;`;
  expect(await parseFile(source, 'view.ts', createMockConfig())).toBe(
    'class View\n⋮----\nform = new FormGroup({\nhandle = debounce(async (e: Event) => {\n⋮----\nexport const Button = styled.div`',
  );
});

test.each(['js', 'ts'])('bounds only the first value line in .%s', async (ext) => {
  const equal = `${'x'.repeat(119)}(`;
  const source = `export const keep = ${equal}
  hidden);
export const omit = x${equal}
  hidden);
export const next =
  build({
    hidden: true,
  });
`;
  expect(await parseFile(source.replaceAll('\n', '\r\n'), `limits.${ext}`, createMockConfig())).toBe(
    `export const keep = ${equal}\nexport const omit =\nexport const next =`,
  );
});
