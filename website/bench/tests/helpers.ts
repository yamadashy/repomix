import type { Dataset, Measurement, Point, SeriesData } from '../src/lib/types';

export const HOUR = 3_600_000;

export const measurement = (value: number, extra: Partial<Measurement> = {}): Measurement => ({
  value,
  q1: null,
  q3: null,
  runs: [],
  cpu: null,
  cores: null,
  runtimeVersion: null,
  bunNodeRatio: null,
  ...extra,
});

/** Repeatable noise in [-1, 1], so a failing test fails every time. */
export const noise = (seed: number) => {
  let state = seed;
  return () => {
    state = (state * 1_103_515_245 + 12_345) % 2_147_483_648;
    return (state / 2_147_483_648) * 2 - 1;
  };
};

export const pointsOf = (values: number[], extra: (i: number) => Partial<Measurement> = () => ({})): Point[] =>
  values.map((value, index) => ({ index, date: index * HOUR, m: measurement(value, extra(index)) }));

export const seriesOf = (os: string, points: Point[]): SeriesData => ({
  info: { id: `Repomix Pack (${os})`, os, runtime: 'node', mode: 'default', caseId: 'node:default' },
  points,
  median: points.map((p) => p.m.value),
  bandLow: points.map(() => null),
  bandHigh: points.map(() => null),
  outlier: points.map(() => false),
});

export const datasetOf = (length: number, titles: Record<number, string> = {}): Dataset => ({
  metric: 'time',
  repoUrl: 'https://github.com/yamadashy/repomix',
  lastUpdate: 0,
  entries: Array.from({ length }, (_, index) => ({
    index,
    sha: index.toString(16).padStart(40, '0'),
    title: titles[index] ?? `commit ${index}`,
    author: 'someone',
    url: null,
    pr: null,
    date: index * HOUR,
    measurements: new Map(),
  })),
  series: [],
  releases: [],
  nodeBumps: [],
});
