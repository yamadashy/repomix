import { describe, expect, test } from 'vitest';
import { detectChangePoints } from '../src/lib/changePoints';
import { findShiftEvents } from '../src/lib/shifts';
import { datasetOf, noise, pointsOf, seriesOf } from './helpers';

const level = (length: number, value: number, spread: number, random: () => number) =>
  Array.from({ length }, () => value * (1 + spread * random()));

describe('detectChangePoints', () => {
  test('finds a clear step and its size', () => {
    const random = noise(1);
    const [change, ...rest] = detectChangePoints([...level(40, 1000, 0.1, random), ...level(40, 700, 0.1, random)]);
    expect(rest).toEqual([]);
    expect(Math.abs(change.at - 40)).toBeLessThanOrEqual(1);
    expect(change.from).toBeLessThanOrEqual(change.at);
    expect(change.to).toBeGreaterThanOrEqual(change.at);
    expect(change.after / change.before).toBeCloseTo(0.7, 1);
  });

  test('reports nothing for noise alone', () => {
    for (let seed = 1; seed <= 20; seed++) {
      expect(detectChangePoints(level(200, 800, 0.25, noise(seed)))).toEqual([]);
    }
  });

  test('is not fooled by runners of two speeds', () => {
    // Alternates at random between a fast and a slow machine, like the hosted runners do.
    const random = noise(7);
    const values = Array.from({ length: 200 }, () => (random() > 0 ? 600 : 900) * (1 + 0.03 * random()));
    expect(detectChangePoints(values)).toEqual([]);
  });

  test('ignores a burst that is shorter than a level', () => {
    const random = noise(3);
    const values = [...level(40, 1000, 0.05, random), 5000, 4400, 4000, ...level(40, 1000, 0.05, random)];
    expect(detectChangePoints(values)).toEqual([]);
  });

  test('skips changes below the smallest size worth reporting', () => {
    expect(detectChangePoints([...Array(50).fill(1000), ...Array(50).fill(950)])).toEqual([]);
  });

  test('needs two full levels', () => {
    expect(detectChangePoints([])).toEqual([]);
    expect(detectChangePoints([...Array(6).fill(3000), ...Array(5).fill(1000)])).toEqual([]);
  });
});

describe('findShiftEvents', () => {
  const step = (at: number, seed: number, after = 700) => {
    const random = noise(seed);
    return [...level(at, 1000, 0.06, random), ...level(80 - at, after, 0.06, random)];
  };

  test('joins shifts of several systems into one event', () => {
    const series = [
      seriesOf('macOS', pointsOf(step(40, 1))),
      seriesOf('Linux', pointsOf(step(41, 2))),
      seriesOf('Windows', pointsOf(level(80, 1000, 0.06, noise(3)))),
    ];
    const events = findShiftEvents(datasetOf(80), series);
    expect(events).toHaveLength(1);
    expect(events[0].shifts.map((s) => s.info.os).sort()).toEqual(['Linux', 'macOS']);
    expect(events[0].observable).toBe(3);
    expect(events[0].ratio).toBeCloseTo(0.7, 1);
  });

  test('keeps distant shifts and opposite directions apart', () => {
    expect(
      findShiftEvents(datasetOf(80), [
        seriesOf('macOS', pointsOf(step(25, 1))),
        seriesOf('Linux', pointsOf(step(55, 2))),
      ]),
    ).toHaveLength(2);
    expect(
      findShiftEvents(datasetOf(80), [
        seriesOf('macOS', pointsOf(step(40, 1))),
        seriesOf('Linux', pointsOf(step(40, 2, 1400))),
      ]),
    ).toHaveLength(2);
  });

  test('commits without a result before the shift stay candidates', () => {
    const points = pointsOf([...Array(25).fill(1000), ...Array(15).fill(700)]).filter(
      (p) => p.index < 20 || p.index > 24,
    );
    const [event] = findShiftEvents(datasetOf(40), [seriesOf('Linux', points)]);
    expect([event.from, event.at]).toEqual([20, 25]);
  });

  test('an opposite shift in between does not split a joint shift', () => {
    const flat = (at: number, after: number) => pointsOf([...Array(at).fill(1000), ...Array(80 - at).fill(after)]);
    const systems = (windowsAt: number) =>
      findShiftEvents(datasetOf(80), [
        seriesOf('Linux', flat(40, 700)),
        seriesOf('Windows', flat(windowsAt, 1400)),
        seriesOf('macOS', flat(42, 700)),
      ]);
    expect(systems(41).map((e) => e.shifts.map((s) => s.info.os))).toEqual([['Linux', 'macOS'], ['Windows']]);
    expect(new Set(systems(40).map((e) => e.id)).size).toBe(2);
  });

  test('a gap in one system does not join shifts that are far apart', () => {
    const flat = (at: number) => pointsOf([...Array(at).fill(1000), ...Array(80 - at).fill(700)]);
    const series = [
      seriesOf('Linux', flat(20)),
      seriesOf(
        'Windows',
        flat(59).filter((p) => p.index < 23 || p.index > 58),
      ),
      seriesOf('macOS', flat(60)),
    ];
    const events = findShiftEvents(datasetOf(80), series);
    expect(events.map((e) => e.shifts.map((s) => s.info.os))).toEqual([['Linux'], ['Windows', 'macOS']]);
  });

  test('a system with too few results does not count as unaffected', () => {
    const few = pointsOf(level(80, 1000, 0.06, noise(3))).filter((p) => p.index === 5 || p.index === 70);
    const series = [seriesOf('Linux', pointsOf(step(40, 1))), seriesOf('Windows', few)];
    expect(findShiftEvents(datasetOf(80), series)[0].observable).toBe(1);
  });

  test('names a Node.js bump in the range, from the commit or from the recorded version', () => {
    const dataset = { ...datasetOf(80), nodeBumps: [{ version: '26.14.0', index: 40 }] };
    expect(findShiftEvents(dataset, [seriesOf('Linux', pointsOf(step(40, 1)))])[0].runtimeChanges).toEqual([
      'Node.js 26.14.0',
    ]);

    const recorded = pointsOf(step(40, 1), (i) => ({ runtimeVersion: i < 40 ? 'node 24.1.0' : 'node 26.0.0' }));
    expect(findShiftEvents(datasetOf(80), [seriesOf('Linux', recorded)])[0].runtimeChanges).toEqual(['Node.js 26.0.0']);
  });

  test('tells whether the runner CPUs changed at the shift', () => {
    const mix = (cpu: (i: number) => string | null) =>
      findShiftEvents(datasetOf(80), [
        seriesOf(
          'Linux',
          pointsOf(step(40, 1), (i) => ({ cpu: cpu(i) })),
        ),
      ])[0].shifts[0].cpuMix;
    expect(mix((i) => (i < 40 ? 'slow' : 'fast'))).toBe('changed');
    expect(mix((i) => (i % 2 === 0 ? 'slow' : 'fast'))).toBe('same');
    expect(mix((i) => (i < 40 || i % 2 === 0 ? 'slow' : 'fast'))).toBe('changed');
    expect(mix(() => null)).toBe('unknown');
  });
});
