import { describe, expect, test } from 'vitest';
import { parseFile } from '../../../src/core/treeSitter/parseFile.js';
import { createMockConfig } from '../../testing/testUtils.js';

describe.each(['js', 'ts'])('compressing function expressions in .%s', (ext) => {
  test.each([
    ['const add = function (a, b) {\n  return a + b;\n};', 'const add = function (a, b)'],
    ['var add = function add(a, b) {\n  return a + b;\n};', 'var add = function add(a, b)'],
    ['export const load = async function (id) {\n  return id;\n};', 'export const load = async function (id)'],
    ['const walk = function* (node) {\n  yield node;\n};', 'const walk = function* (node)'],
    ['export const\n  load = function (id) {\n    return id;\n  };', 'export const load = function (id)'],
    ['export default function () {\n  return 1;\n}', 'export default function ()'],
    ['export default async function (req, res) {\n  res.end();\n}', 'export default async function (req, res)'],
    ['export default async (req, res) => {\n  res.end();\n};', 'export default async (req, res) =>'],
  ])('keeps the signature of %j', async (source, expected) => {
    expect(await parseFile(source, `a.${ext}`, createMockConfig())).toBe(expected);
  });
});
