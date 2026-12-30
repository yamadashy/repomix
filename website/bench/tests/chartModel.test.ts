import { describe, expect, test } from 'vitest';
import { buildChartModel, stackRuns, timeTicks } from '../src/lib/chartModel';
import { DAY } from '../src/lib/period';
import { datasetOf, HOUR, pointsOf, seriesOf } from './helpers';

const options = { relative: false, zeroBased: false, clip: true, band: true, points: true, byCommit: false };
const values = [...Array(12).fill(1000), 5000, ...Array(12).fill(1000)];
const data = {
  ...seriesOf('Linux', pointsOf(values)),
  outlier: values.map((v) => v === 5000),
  median: values.map(() => 1000),
};
const build = (patch: Partial<typeof options>, range = { from: 0, to: 24 * HOUR }) =>
  buildChartModel(datasetOf(25), [{ data, baseline: 800 }], range, { ...options, ...patch });

describe('buildChartModel', () => {
  test('a single selected commit shows its reading even when the rolling median differs', () => {
    const model = build({}, { from: 12 * HOUR, to: 12 * HOUR });
    expect(model.rows[0].median[data.info.id]).toBe(1000);
    expect(model.series[0].points[0].y).toBe(5000);
    expect(model.yDomain[1]).toBeGreaterThan(5000);
    expect(model.hidden).toBe(0);
  });

  test('clipping keeps an outlier from setting the scale and counts it', () => {
    const clipped = build({});
    expect(clipped.yDomain[1]).toBeLessThan(5000);
    expect(clipped.hidden).toBe(1);
    const full = build({ clip: false });
    expect(full.yDomain[1]).toBeGreaterThanOrEqual(5000);
    expect(full.hidden).toBe(0);
  });

  test('a fast outlier stays inside the axis', () => {
    const fast = values.map((v) => (v === 5000 ? 400 : v));
    const series = { ...data, points: pointsOf(fast) };
    const model = buildChartModel(
      datasetOf(25),
      [{ data: series, baseline: 800 }],
      { from: 0, to: 24 * HOUR },
      options,
    );
    expect(model.yDomain[0]).toBeLessThanOrEqual(400);
    expect(model.hidden).toBe(0);
  });

  test('the band fits the axis when nothing is clipped', () => {
    const series = { ...data, bandLow: values.map(() => 500), bandHigh: values.map(() => 2000) };
    const patch = { ...options, clip: false, points: false };
    const model = buildChartModel(datasetOf(25), [{ data: series, baseline: 800 }], { from: 0, to: 24 * HOUR }, patch);
    expect(model.yDomain[0]).toBeLessThanOrEqual(500);
    expect(model.yDomain[1]).toBeGreaterThanOrEqual(2000);
  });

  test('zero-based and relative scales', () => {
    expect(build({ zeroBased: true }).yDomain[0]).toBe(0);
    expect(build({ relative: true }).series[0].points[0].y).toBeCloseTo(25);
  });

  test('commit spacing and an empty period', () => {
    expect(build({ byCommit: true }, { from: 5 * HOUR, to: 9 * HOUR }).xDomain).toEqual([4.5, 9.5]);
    expect(build({}, { from: 900 * HOUR, to: 901 * HOUR }).rows).toEqual([]);
  });
});

test('the axis starts with the data when a series is newer than the period', () => {
  const recent = seriesOf('Linux', data.points.slice(20));
  const range = { from: 0, to: 24 * HOUR };
  const model = (byCommit: boolean) =>
    buildChartModel(datasetOf(25), [{ data: recent, baseline: null }], range, { ...options, byCommit });
  expect(model(true).xDomain).toEqual([19.5, 24.5]);
  expect(model(false).xDomain).toEqual([20 * HOUR, 24 * HOUR]);
});

test('timeTicks never exceed the available space', () => {
  const start = Date.UTC(2026, 2, 27);
  for (const days of [1, 7, 30, 90, 275, 900]) {
    const ticks = timeTicks(start, start + days * DAY, 8);
    expect(ticks.length).toBeGreaterThan(0);
    expect(ticks.length).toBeLessThanOrEqual(8);
  }
});

test('stackRuns stacks runs of the same bin', () => {
  expect(stackRuns([10, 11, 25], 10)).toEqual([
    { value: 10, level: 0 },
    { value: 11, level: 1 },
    { value: 25, level: 0 },
  ]);
});
