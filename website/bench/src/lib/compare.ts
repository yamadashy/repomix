import { inRange, type TimeRange } from './period';
import { median } from './stats';
import { type Change, compareLevels, compareOnSameCpu, typicalScatter } from './summary';
import type { Point, SeriesData, SeriesInfo } from './types';

export interface ComparisonRow {
  info: SeriesInfo;
  a: number | null;
  b: number | null;
  countA: number;
  countB: number;
  change: Change | null;
  /** Same change with the CPU model held constant, when the runs recorded one. */
  sameCpu: Change | null;
  cpuA: string | null;
  cpuB: string | null;
}

export const comparePeriods = (series: SeriesData[], a: TimeRange, b: TimeRange): ComparisonRow[] =>
  series.map(({ info, points }) => {
    const before = inRange(points, a);
    const after = inRange(points, b);
    const values = (list: Point[]) => list.map((p) => p.m.value);
    return {
      info,
      a: before.length > 0 ? median(values(before)) : null,
      b: after.length > 0 ? median(values(after)) : null,
      countA: before.length,
      countB: after.length,
      change: compareLevels(values(before), values(after)),
      sameCpu: compareOnSameCpu(before, after),
      cpuA: null,
      cpuB: null,
    };
  });

/** A single commit is one noisy sample, so a change must clearly exceed the usual scatter to count. */
const SCATTER_FACTOR = 3;

export const compareCommits = (series: SeriesData[], indexA: number, indexB: number): ComparisonRow[] =>
  series.map((s) => {
    const a = s.points.find((p) => p.index === indexA);
    const b = s.points.find((p) => p.index === indexB);
    const scatter = typicalScatter(s, { from: Number.NEGATIVE_INFINITY, to: Number.POSITIVE_INFINITY });
    const ratio = a && b ? b.m.value / a.m.value : null;
    const change =
      ratio === null
        ? null
        : { ratio, clear: scatter !== null && Math.abs(Math.log(ratio)) > Math.log(1 + scatter * SCATTER_FACTOR) };
    return {
      info: s.info,
      a: a?.m.value ?? null,
      b: b?.m.value ?? null,
      countA: a ? 1 : 0,
      countB: b ? 1 : 0,
      change,
      sameCpu: a?.m.cpu && a.m.cpu === b?.m.cpu ? change : null,
      cpuA: a?.m.cpu ?? null,
      cpuB: b?.m.cpu ?? null,
    };
  });

const BEFORE_WINDOW = 10;

/** Change of one commit against the commits right before it. */
export const changeFromBefore = (points: Point[], position: number): number | null => {
  const before = points.slice(Math.max(0, position - BEFORE_WINDOW), position).map((p) => p.m.value);
  return before.length >= 3 ? points[position].m.value / median(before) : null;
};
