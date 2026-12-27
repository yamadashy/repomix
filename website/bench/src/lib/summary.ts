import { inRange, type TimeRange } from './period';
import { geometricMean, median, rankSumPValue } from './stats';
import type { Point, SeriesData, SeriesInfo } from './types';

/** Commits in each window when the start and the end of a period are compared. */
const LEVEL_WINDOW = 10;
const MIN_WINDOW = 3;
/** Smaller changes are never called a change, whatever the test says. */
const MIN_CHANGE = 0.03;
const SIGNIFICANCE = 0.02;

export interface Change {
  /** new / old */
  ratio: number;
  clear: boolean;
}

export const compareLevels = (before: number[], after: number[]): Change | null => {
  if (before.length < MIN_WINDOW || after.length < MIN_WINDOW) return null;
  const ratio = median(after) / median(before);
  return { ratio, clear: Math.abs(ratio - 1) >= MIN_CHANGE && rankSumPValue(before, after) < SIGNIFICANCE };
};

export interface SeriesSummary {
  info: SeriesInfo;
  points: Point[];
  latest: Point | null;
  /** Median of the newest commits in the period. */
  level: number | null;
  /** Level going into the period. This is also the 0% line of the relative view. */
  baseline: number | null;
  /** True when the series has no commits before the period to compare with. */
  startsInside: boolean;
  sinceStart: Change | null;
  sinceStartOnSameCpu: Change | null;
  sincePrevious: Change | null;
  best: Point | null;
}

/**
 * Compares only runs that shared a CPU model, which removes the runner lottery.
 * Needs the same model on both sides, so it is null for entries without runner information.
 */
export const compareOnSameCpu = (before: Point[], after: Point[]): Change | null => {
  const normalise = (points: Point[], scale: Map<string, number>) =>
    points.flatMap((p) => {
      const base = p.m.cpu === null ? undefined : scale.get(p.m.cpu);
      return base === undefined ? [] : [p.m.value / base];
    });
  const cpus = new Set(before.map((p) => p.m.cpu).filter((cpu) => cpu !== null));
  const scale = new Map<string, number>();
  for (const cpu of cpus) {
    if (after.some((p) => p.m.cpu === cpu)) {
      scale.set(cpu, median(before.filter((p) => p.m.cpu === cpu).map((p) => p.m.value)));
    }
  }
  return compareLevels(normalise(before, scale), normalise(after, scale));
};

const values = (list: Point[]) => list.map((p) => p.m.value);

/**
 * The level going into the period: the newest commits before it, mirroring how
 * the latest level is measured. A series that starts inside the period has
 * nothing before it, so its own first commits are used instead.
 */
const splitWindows = (all: Point[], inside: Point[], range: TimeRange) => {
  const before = all.filter((p) => p.date < range.from).slice(-LEVEL_WINDOW);
  if (before.length >= MIN_WINDOW) return { first: before, last: inside.slice(-LEVEL_WINDOW), startsInside: false };
  // The two windows never overlap, so a short series gets smaller windows.
  const window = Math.min(LEVEL_WINDOW, Math.floor(inside.length / 2));
  return { first: inside.slice(0, window), last: window > 0 ? inside.slice(-window) : inside, startsInside: true };
};

export const summarize = (series: SeriesData, range: TimeRange, previous: TimeRange | null): SeriesSummary => {
  const points = inRange(series.points, range);
  const { first, last, startsInside } = splitWindows(series.points, points, range);
  return {
    info: series.info,
    points,
    latest: points.at(-1) ?? null,
    level: last.length > 0 ? median(values(last)) : null,
    baseline: first.length > 0 ? median(values(first)) : (points[0]?.m.value ?? null),
    startsInside,
    sinceStart: compareLevels(values(first), values(last)),
    sinceStartOnSameCpu: compareOnSameCpu(first, last),
    sincePrevious: previous ? compareLevels(values(inRange(series.points, previous)), values(points)) : null,
    best: points.length > 0 ? points.reduce((a, b) => (b.m.value < a.m.value ? b : a)) : null,
  };
};

export interface Verdict {
  ratio: number;
  direction: 'faster' | 'slower' | 'unclear';
  /** Number of series the verdict is based on. */
  count: number;
}

/** One answer for all systems. A clear change needs most systems to agree. */
export const overallVerdict = (summaries: SeriesSummary[]): Verdict | null => {
  const changes = summaries.map((s) => s.sinceStart).filter((c) => c !== null);
  if (changes.length === 0) return null;
  const ratio = geometricMean(changes.map((c) => c.ratio));
  const agreeing = changes.filter((c) => c.clear && c.ratio < 1 === ratio < 1).length;
  const clear = Math.abs(ratio - 1) >= MIN_CHANGE && agreeing * 2 > changes.length;
  return { ratio, direction: clear ? (ratio < 1 ? 'faster' : 'slower') : 'unclear', count: changes.length };
};

/** The date every comparison starts from, or null when the systems start on different days. */
export const commonStart = (summaries: SeriesSummary[], range: TimeRange): number | null => {
  const compared = summaries.filter((s) => s.sinceStart !== null);
  const starts = compared.map((s) => (s.startsInside ? s.points[0].date : range.from));
  const days = new Set(starts.map((ms) => new Date(ms).setHours(0, 0, 0, 0)));
  if (days.size > 1) return null;
  return starts.reduce((a, b) => Math.min(a, b), starts[0] ?? range.from);
};

/** Typical spread around the trend, as a fraction. Single commits inside it say nothing. */
export const typicalScatter = (series: SeriesData, range: TimeRange): number | null => {
  const deviations = series.points.flatMap((p, i) =>
    p.date >= range.from && p.date <= range.to ? [Math.abs(p.m.value / series.median[i] - 1)] : [],
  );
  return deviations.length >= MIN_WINDOW ? median(deviations) : null;
};
