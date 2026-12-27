import { describe, expect, test } from 'vitest';
import { DAY, inRange, previousPeriod, resolvePeriod } from '../src/lib/period';
import { DEFAULT_VIEW, decodePeriod, decodeView, encodePeriod, encodeView } from '../src/lib/viewState';
import { datasetOf, HOUR } from './helpers';

const dataset = datasetOf(24 * 100);
const last = dataset.entries.length - 1;

describe('periods', () => {
  test('presets count back from the newest result', () => {
    const range = resolvePeriod({ kind: 'preset', days: 7 }, dataset);
    expect(range).toEqual({ from: last * HOUR - 7 * DAY, to: last * HOUR });
    expect(inRange(dataset.entries, range)).toHaveLength(7 * 24 + 1);
  });

  test('all covers everything and has no previous period', () => {
    const range = resolvePeriod({ kind: 'preset', days: null }, dataset);
    expect(inRange(dataset.entries, range)).toHaveLength(dataset.entries.length);
    expect(previousPeriod(range, dataset)).toBeNull();
  });

  test('the previous period has the same length and does not overlap', () => {
    const range = resolvePeriod({ kind: 'preset', days: 30 }, dataset);
    const previous = previousPeriod(range, dataset);
    expect(previous).toEqual({ from: range.from - 30 * DAY, to: range.from - 1 });
  });

  test('an empty dataset does not break', () => {
    expect(inRange(datasetOf(0).entries, resolvePeriod({ kind: 'preset', days: 7 }, datasetOf(0)))).toEqual([]);
  });
});

describe('view state in the URL', () => {
  test('the default view needs no parameters', () => {
    expect(encodeView(DEFAULT_VIEW)).toBe('');
    expect(decodeView('')).toEqual(DEFAULT_VIEW);
  });

  test('every setting survives a round trip', () => {
    const view = {
      dataset: 'auto-perf-tuning',
      period: { kind: 'range', from: Date.UTC(2026, 10, 1, 8, 30), to: Date.UTC(2026, 11, 5) },
      os: ['Linux', 'Windows'],
      runtimes: ['node', 'bun'],
      modes: ['default', '--style json'],
      cpu: 'Intel Xeon 6975P-C',
      layout: 'os',
      relative: true,
      zeroBased: true,
      clip: false,
      band: false,
      points: false,
      markers: false,
      byCommit: false,
      window: 25,
      tab: 'compare',
      commit: 'ae5cc9dfb9',
      compareA: '2026-11-01T00:00~2026-11-08T00:00',
      compareB: 'ae5cc9dfb9',
    } as const;
    expect(decodeView(`#${encodeView(structuredClone(view) as unknown as typeof DEFAULT_VIEW)}`)).toEqual(view);
  });

  test('a zoomed period still contains its last commit after rounding to minutes', () => {
    const period = { kind: 'range', from: 1_798_000_030_000, to: 1_798_348_087_742 } as const;
    const decoded = decodePeriod(encodePeriod(period));
    if (decoded.kind !== 'range') throw new Error('expected a range');
    expect(decoded.from).toBeLessThanOrEqual(period.from);
    expect(decoded.to).toBeGreaterThanOrEqual(period.to);
  });

  test.each(['', '0d', 'abc', '2026-01-02T00:00~2026-01-01T00:00', '~'])(
    'period %j falls back to the default',
    (value) => {
      expect(decodePeriod(value)).toEqual(DEFAULT_VIEW.period);
    },
  );

  test('unknown values in a hand-edited link are ignored', () => {
    expect(decodeView('#view=pie&win=7&tab=x&data=y')).toEqual(DEFAULT_VIEW);
  });
});
