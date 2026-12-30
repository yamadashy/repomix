import { describe, expect, test } from 'vitest';
import { changeFromBefore, compareCommits, comparePeriods } from '../src/lib/compare';
import { csvCell, toCsv } from '../src/lib/csv';
import { breakDownByCpu } from '../src/lib/runners';
import { commonStart, compareOnSameCpu, overallVerdict, summarize } from '../src/lib/summary';
import { datasetOf, HOUR, noise, pointsOf, seriesOf } from './helpers';

const noisy = (length: number, value: number, seed: number) => {
  const random = noise(seed);
  return Array.from({ length }, () => value * (1 + 0.05 * random()));
};
const range = (from: number, to: number) => ({ from: from * HOUR, to: to * HOUR });

describe('summarize', () => {
  const series = seriesOf('Linux', pointsOf([...noisy(40, 1000, 1), ...noisy(40, 700, 2)]));

  test('compares the newest commits with the level going into the period', () => {
    const summary = summarize(series, range(40, 79), range(0, 39));
    expect(summary.startsInside).toBe(false);
    expect(summary.sinceStart?.clear).toBe(true);
    expect(summary.sinceStart?.ratio).toBeCloseTo(0.7, 1);
    expect(summary.sincePrevious?.ratio).toBeCloseTo(0.7, 1);
    expect(summary.best?.m.value).toBe(Math.min(...series.points.map((p) => p.m.value)));
  });

  test('one noisy commit does not move the result', () => {
    const points = pointsOf([...noisy(30, 1000, 1), 5000]);
    expect(summarize(seriesOf('Linux', points), range(10, 30), null).sinceStart?.clear).toBe(false);
  });

  test('a series that starts inside the period compares its own ends without overlap', () => {
    const short = seriesOf('Linux', pointsOf(noisy(11, 500, 3)));
    const summary = summarize(short, range(-100, 10), range(-300, -101));
    expect(summary.startsInside).toBe(true);
    expect(summary.sinceStart?.clear).toBe(false);
    expect(summary.sincePrevious).toBeNull();
  });

  test('says nothing with too few commits', () => {
    const summary = summarize(seriesOf('Linux', pointsOf([500, 400])), range(0, 5), null);
    expect(summary.sinceStart).toBeNull();
    expect(overallVerdict([summary])).toBeNull();
    expect(summarize(series, range(500, 600), null)).toMatchObject({ latest: null, level: null, best: null });
  });
});

test('one start date is only named when every system shares it', () => {
  const old = seriesOf('Linux', pointsOf(noisy(120, 1000, 1)));
  const recent = seriesOf('macOS', old.points.slice(90));
  const period = range(40, 119);
  const start = (...list: (typeof old)[]) =>
    commonStart(
      list.map((s) => summarize(s, period, null)),
      period,
    );
  expect(start(old, old)).toBe(period.from);
  expect(start(recent, recent)).toBe(90 * HOUR);
  expect(start(old, recent)).toBeNull();
});

test('the overall verdict needs most systems to agree', () => {
  const faster = seriesOf('Linux', pointsOf([...noisy(20, 1000, 1), ...noisy(20, 600, 2)]));
  const flat = (os: string, seed: number) => seriesOf(os, pointsOf(noisy(40, 1000, seed)));
  const verdict = (...list: (typeof faster)[]) => overallVerdict(list.map((s) => summarize(s, range(20, 39), null)));
  expect(verdict(faster, faster, flat('macOS', 3))?.direction).toBe('faster');
  expect(verdict(faster, flat('macOS', 3), flat('Windows', 4))?.direction).toBe('unclear');
});

test('the same-CPU comparison removes a change that is only hardware', () => {
  // The code did not change. The second half only ran on the fast machine more often.
  const slowThenFast = pointsOf(
    [...Array(12)].map((_, i) => ((i < 6 ? i < 4 : i === 6) ? 900 : 600)),
    (i) => ({ cpu: (i < 6 ? i < 4 : i === 6) ? 'slow' : 'fast' }),
  );
  expect(compareOnSameCpu(slowThenFast.slice(0, 6), slowThenFast.slice(6))?.ratio).toBe(1);
  expect(compareOnSameCpu(pointsOf([1, 2, 3]), pointsOf([1, 2, 3]))).toBeNull();
});

describe('compare', () => {
  const series = seriesOf(
    'Linux',
    pointsOf([...noisy(20, 1000, 1), ...noisy(20, 500, 2)], (i) => (i >= 30 ? { cpu: i % 2 ? 'a' : 'b' } : {})),
  );

  test('two periods', () => {
    const [row] = comparePeriods([series], range(0, 19), range(20, 39));
    expect(row).toMatchObject({ countA: 20, countB: 20, sameCpu: null });
    expect(row.change).toMatchObject({ clear: true });
  });

  test('two commits report their CPUs and missing results', () => {
    const [row] = compareCommits([series], 31, 32);
    expect(row).toMatchObject({ cpuA: 'a', cpuB: 'b', sameCpu: null });
    expect(compareCommits([series], 5, 999)[0]).toMatchObject({ b: null, change: null });
  });

  test('change from the commits before', () => {
    expect(changeFromBefore(pointsOf([100, 100, 100, 150]), 3)).toBe(1.5);
    expect(changeFromBefore(pointsOf([100, 150]), 1)).toBeNull();
  });
});

test('breakDownByCpu ranks CPUs and counts unrecorded runs', () => {
  const points = pointsOf([600, 900, 620, 880, 700], (i) => (i === 4 ? {} : { cpu: i % 2 ? 'slow' : 'fast' }));
  const result = breakDownByCpu(seriesOf('Linux', points).info, points);
  expect(result).toMatchObject({ recorded: 4, total: 5 });
  expect(result.groups.map((g) => g.cpu)).toEqual(['fast', 'slow']);
  expect(result.groups[1].ratio).toBeCloseTo(890 / 610);
});

describe('CSV', () => {
  test('escapes separators and formulas', () => {
    expect(csvCell('a, "b"')).toBe('"a, ""b"""');
    expect(csvCell('=HYPERLINK("x")')).toBe('"\'=HYPERLINK(""x"")"');
    expect(csvCell(null)).toBe('');
    expect(csvCell(-5)).toBe('-5');
  });

  test('writes one row per result in the period', () => {
    const csv = toCsv(datasetOf(5, { 2: 'fix: a, b' }), [seriesOf('Linux', pointsOf([1, 2, 3, 4, 5]))], range(1, 3));
    const lines = csv.split('\n');
    expect(lines).toHaveLength(4);
    expect(lines[2]).toContain('"fix: a, b",Linux,node,default,3');
  });
});
