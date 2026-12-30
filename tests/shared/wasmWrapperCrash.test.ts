import { beforeAll, describe, expect, test } from 'vitest';
import { allowV8FlagChanges, avoidWasmWrapperCrash } from '../../src/shared/wasmWrapperCrash.js';

const NODE_26 = { v8: '14.6.202.34-node.59' };

const run = async (overrides: Partial<NonNullable<Parameters<typeof avoidWasmWrapperCrash>[0]>> = {}) => {
  const calls: string[][] = [];
  const setFlags = async (flags: string) => {
    await new Promise((resolve) => setImmediate(resolve)); // the helper has to wait for the flag
    calls.push([flags]);
  };
  await avoidWasmWrapperCrash({ versions: NODE_26, arch: 'arm64', setFlags, ...overrides });
  return calls;
};

// Runs first: allowV8FlagChanges() cannot be undone within this file.
test('changes nothing until the CLI allows it, so library users keep their V8 flags', async () => {
  expect(await run()).toEqual([]);
});

describe('avoidWasmWrapperCrash', () => {
  beforeAll(() => allowV8FlagChanges());

  test.each([
    ['Node.js 25', '14.1.146.11-node.25'],
    ['Node.js 26', NODE_26.v8],
  ])('turns off the generic wrapper on %s', async (_, v8) => {
    expect(await run({ versions: { v8 } })).toEqual([['--no-wasm-generic-wrapper']]);
  });

  test.each([
    ['Node.js 22', '12.4.254.21-node.35'],
    ['Node.js 24', '13.6.233.17-node.50'],
    ['Node.js 27', '15.6.75.60-node.17'],
  ])('changes nothing on %s', async (_, v8) => {
    expect(await run({ versions: { v8 } })).toEqual([]);
  });

  test('changes nothing on x64, where the instruction cache is coherent', async () => {
    expect(await run({ arch: 'x64' })).toEqual([]);
  });

  test('changes nothing on Bun', async () => {
    expect(await run({ versions: { ...NODE_26, bun: '1.5.0' } })).toEqual([]);
  });
});
