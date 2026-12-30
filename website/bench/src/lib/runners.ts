import { median } from './stats';
import type { Point, SeriesData, SeriesInfo } from './types';

export interface CpuGroup {
  cpu: string;
  points: Point[];
  median: number;
  /** Median relative to the fastest CPU of the same system. */
  ratio: number;
}

export interface RunnerBreakdown {
  info: SeriesInfo;
  groups: CpuGroup[];
  recorded: number;
  total: number;
}

/** How much of the spread comes from the machine a commit happened to run on. */
export const breakDownByCpu = (info: SeriesData['info'], points: Point[]): RunnerBreakdown => {
  const byCpu = new Map<string, Point[]>();
  for (const p of points) if (p.m.cpu) byCpu.set(p.m.cpu, [...(byCpu.get(p.m.cpu) ?? []), p]);
  const groups = [...byCpu].map(([cpu, list]) => ({ cpu, points: list, median: median(list.map((p) => p.m.value)) }));
  const fastest = Math.min(...groups.map((g) => g.median));
  return {
    info,
    groups: groups.map((g) => ({ ...g, ratio: g.median / fastest })).sort((a, b) => a.median - b.median),
    recorded: groups.reduce((n, g) => n + g.points.length, 0),
    total: points.length,
  };
};
