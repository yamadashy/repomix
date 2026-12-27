import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import {
  commitTitle,
  normalizeCpu,
  parseDataJs,
  parseExtra,
  parseSeriesName,
  pullRequestNumber,
  toDataset,
} from '../src/lib/parse';

const fixture = readFileSync(new URL('./fixtures/data.js.txt', import.meta.url), 'utf8');

describe('parseDataJs', () => {
  test('reads the assignment without running it', () => {
    expect(parseDataJs('window.BENCHMARK_DATA = {"entries": {}}')).toEqual({ entries: {} });
    expect(parseDataJs('window.BENCHMARK_DATA = {"entries": {}};\n')).toEqual({ entries: {} });
  });

  test('rejects anything else', () => {
    expect(() => parseDataJs('<html>{}</html>')).toThrow('does not look like benchmark data');
    expect(() => parseDataJs('')).toThrow();
    expect(() => parseDataJs('alert(1); window.BENCHMARK_DATA = {}')).toThrow();
  });
});

describe('parseExtra', () => {
  test('reads a recent entry', () => {
    const extra = [
      'Median of 5 runs',
      'Q1: 694ms, Q3: 849ms',
      'All times: 694, 642, 736, 849, 1063ms',
      'Runner: AMD EPYC 9V74 80-Core Processor                 x4',
      'Runtime: bun 1.5.0',
      'Bun/Node: 0.77 (Node median 736ms on the same runner)',
    ].join('\n');
    expect(parseExtra(extra)).toEqual({
      q1: 694,
      q3: 849,
      runs: [642, 694, 736, 849, 1063],
      cpu: 'AMD EPYC 9V74',
      cores: 4,
      runtimeVersion: 'bun 1.5.0',
      bunNodeRatio: 0.77,
    });
  });

  test('leaves runner and runtime empty for an old entry', () => {
    const parsed = parseExtra('Median of 20 runs\nQ1: 1884ms, Q3: 2509ms\nAll times: 1500, 2261ms');
    expect(parsed).toMatchObject({ q1: 1884, q3: 2509, runs: [1500, 2261], cpu: null, cores: null });
    expect(parsed.runtimeVersion).toBeNull();
    expect(parsed.bunNodeRatio).toBeNull();
  });

  test('survives missing text and an unknown runtime', () => {
    expect(parseExtra('')).toMatchObject({ q1: null, q3: null, runs: [], cpu: null });
    expect(parseExtra('Runtime: node unknown').runtimeVersion).toBeNull();
  });
});

test.each([
  ['AMD EPYC 7763 64-Core Processor', 'AMD EPYC 7763'],
  ['AMD EPYC 9V45 96-Core Processor                ', 'AMD EPYC 9V45'],
  ['INTEL(R) XEON(R) PLATINUM 8573C', 'Intel Xeon Platinum 8573C'],
  ['Intel(R) Xeon(R) 6975P-C', 'Intel Xeon 6975P-C'],
  ['Apple M1 (Virtual)', 'Apple M1 (Virtual)'],
])('normalizeCpu %s', (raw, expected) => {
  expect(normalizeCpu(raw)).toBe(expected);
});

test.each([
  ['Repomix Pack (macOS)', 'macOS', 'node', 'default'],
  ['Repomix Pack --style json (Windows)', 'Windows', 'node', '--style json'],
  ['Repomix Pack [Bun] (Linux)', 'Linux', 'bun', 'default'],
  ['Repomix Pack --compress [Bun] (Linux)', 'Linux', 'bun', '--compress'],
  ['Something new', 'Other', 'node', 'Something new'],
])('parseSeriesName %s', (name, os, runtime, mode) => {
  expect(parseSeriesName(name)).toMatchObject({ id: name, os, runtime, mode });
});

test('commit titles and PR numbers', () => {
  const merge = 'Merge pull request #12 from a/b\n\nfeat(core): Add x\n\nintent(core): y';
  expect(commitTitle(merge)).toBe('feat(core): Add x');
  expect(pullRequestNumber(merge)).toBe(12);
  expect(commitTitle('fix: Plain (#34)\n\nbody #99')).toBe('fix: Plain (#34)');
  expect(pullRequestNumber('fix: Plain (#34)\n\nbody #99')).toBe(34);
  expect(pullRequestNumber('fix: See #99 first')).toBeNull();
  expect(commitTitle('Merge pull request #12 from a/b')).toBe('Merge pull request #12 from a/b');
});

describe('toDataset', () => {
  const dataset = toDataset(parseDataJs(fixture), [{ version: '1.18.1', date: '2026-09-21T15:09:54+09:00' }]);

  test('reads real entries of every age', () => {
    expect(dataset.entries).toHaveLength(7);
    expect(dataset.series).toHaveLength(15);
    const [oldest] = dataset.entries;
    const newest = dataset.entries[6];
    expect(oldest.measurements.get('Repomix Pack (macOS)')).toMatchObject({ value: 2261, cpu: null });
    expect(newest.measurements.get('Repomix Pack (Linux)')).toMatchObject({
      value: 627,
      cpu: 'Intel Xeon Platinum 8573C',
      runtimeVersion: 'node 26.15.1',
    });
  });

  test('keeps a commit where one system has no result', () => {
    expect([...dataset.entries[2].measurements.keys()]).toEqual(['Repomix Pack (Linux)', 'Repomix Pack (Windows)']);
  });

  test('finds Node.js bumps and does not repeat a known release', () => {
    expect(dataset.nodeBumps).toEqual([{ version: '26.14.0', index: 4 }]);
    expect(dataset.releases.map((r) => r.version)).toEqual(['1.18.1']);
    expect(toDataset(parseDataJs(fixture)).releases.map((r) => r.version)).toEqual(['1.18.1']);
  });

  test('drops broken entries and unsafe links', () => {
    const commit = { id: 'abc', message: 'x', url: 'javascript:alert(1)' };
    const benches = [{ name: 'Repomix Pack (Linux)', value: 5 }, { name: 'bad', value: 'NaN' }, null];
    const result = toDataset({ entries: { a: [null, { commit: {} }, { commit, date: 1, benches }] } });
    expect(result.entries).toHaveLength(1);
    expect(result.entries[0].url).toBeNull();
    expect(result.entries[0].measurements.size).toBe(1);
  });

  test('accepts a file without results', () => {
    expect(toDataset({ entries: {} }).entries).toEqual([]);
    expect(() => toDataset({})).toThrow('no entries');
  });
});
