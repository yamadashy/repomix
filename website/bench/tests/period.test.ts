import { describe, expect, test } from 'vitest';
import { DAY, endOfDay, inRange, previousPeriod, resolvePeriod, splitRange } from '../src/lib/period';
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

  test('the two halves of a period share no commit', () => {
    const [a, b] = splitRange({ from: 0, to: 20 * HOUR });
    expect(inRange(dataset.entries, a)).toHaveLength(11);
    expect(inRange(dataset.entries, b)).toHaveLength(10);
  });

  // Covers daylight saving changes when the local time zone has them.
  test('a day ends right before the next local midnight', () => {
    for (let day = 1; day <= 365; day++) {
      expect(endOfDay(new Date(2026, 0, day).getTime()) + 1).toBe(new Date(2026, 0, day + 1).getTime());
    }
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
      metric: 'memory',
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

  test('a period keeps its exact bounds, so the last day does not move', () => {
    const period = { kind: 'range', from: 1_798_000_030_000, to: 1_798_348_087_742 } as const;
    expect(decodePeriod(encodePeriod(period))).toEqual(period);
    const lastDay = { kind: 'range', from: Date.UTC(2026, 11, 1), to: Date.UTC(2026, 11, 2) - 1 } as const;
    expect(decodePeriod(encodePeriod(lastDay))).toEqual(lastDay);
  });

  test.each(['', '0d', 'abc', '2026-01-02T00:00~2026-01-01T00:00', '~'])(
    'period %j falls back to the default',
    (value) => {
      expect(decodePeriod(value)).toEqual(DEFAULT_VIEW.period);
    },
  );

  test('unknown values in a hand-edited link are ignored', () => {
    expect(decodeView('#view=pie&win=7&tab=x&data=y&metric=cpu')).toEqual(DEFAULT_VIEW);
    expect(decodeView('#pts=invalid&clip=&rel=yes')).toEqual(DEFAULT_VIEW);
  });
});
