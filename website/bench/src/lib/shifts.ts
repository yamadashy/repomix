import { type ChangePoint, detectChangePoints } from './changePoints';
import { formatRuntime } from './format';
import { geometricMean } from './stats';
import type { Dataset, Point, SeriesData, SeriesInfo } from './types';

export interface SeriesShift extends ChangePoint {
  info: SeriesInfo;
  /** after / before */
  ratio: number;
  cpuMix: 'changed' | 'same' | 'unknown';
}

/** A level shift seen at about the same commit on one or more operating systems. */
export interface ShiftEvent {
  id: string;
  /** Entry indexes. The change most likely landed between `from` and `to`. */
  at: number;
  from: number;
  to: number;
  shifts: SeriesShift[];
  ratio: number;
  /** Operating systems that had enough data to show this shift. */
  observable: number;
  /** Node.js or Bun versions that changed inside the range. */
  runtimeChanges: string[];
}

const CPU_WINDOW = 10;
const MIN_KNOWN_CPUS = 5;
/** Share of runs that must have moved to other CPUs before the mix counts as changed. */
const CPU_MIX_CHANGE = 0.5;

const cpuShares = (points: Point[]) => {
  const known = points.map((p) => p.m.cpu).filter((cpu) => cpu !== null);
  const shares = new Map<string, number>();
  for (const cpu of known) shares.set(cpu, (shares.get(cpu) ?? 0) + 1 / known.length);
  return { known: known.length, shares };
};

export const compareCpuMix = (before: Point[], after: Point[]): SeriesShift['cpuMix'] => {
  const a = cpuShares(before);
  const b = cpuShares(after);
  if (a.known < MIN_KNOWN_CPUS || b.known < MIN_KNOWN_CPUS) return 'unknown';
  const cpus = new Set([...a.shares.keys(), ...b.shares.keys()]);
  const distance = [...cpus].reduce((d, c) => d + Math.abs((a.shares.get(c) ?? 0) - (b.shares.get(c) ?? 0)), 0) / 2;
  return distance >= CPU_MIX_CHANGE ? 'changed' : 'same';
};

const seriesShifts = ({ info, points }: SeriesData): SeriesShift[] =>
  detectChangePoints(points.map((p) => p.m.value)).map((cp) => ({
    ...cp,
    at: points[cp.at].index,
    from: points[cp.from].index,
    to: points[cp.to].index,
    info,
    ratio: cp.after / cp.before,
    cpuMix: compareCpuMix(
      points.slice(Math.max(0, cp.at - CPU_WINDOW), cp.at),
      points.slice(cp.at, cp.at + CPU_WINDOW),
    ),
  }));

/** Shifts this many commits apart can still be one change, because each position is an estimate. */
const GROUP_DISTANCE = 4;

const runtimeChangesIn = (dataset: Dataset, series: SeriesData[], from: number, to: number): string[] => {
  const changes = new Set<string>();
  const runtime = series[0]?.info.runtime;
  if (runtime === 'node') {
    for (const bump of dataset.nodeBumps) {
      if (bump.index >= from && bump.index <= to) changes.add(`Node.js ${bump.version}`);
    }
  }
  for (const { points } of series) {
    let previous: string | null = null;
    for (const p of points) {
      const version = p.m.runtimeVersion;
      if (!version) continue;
      if (previous && previous !== version && p.index >= from && p.index <= to) {
        changes.add(formatRuntime(version));
      }
      previous = version;
    }
  }
  return [...changes];
};

/** Groups the shifts of one benchmark case across operating systems. */
export const findShiftEvents = (dataset: Dataset, series: SeriesData[]): ShiftEvent[] => {
  const groups: SeriesShift[][] = [];
  for (const shift of series.flatMap(seriesShifts).sort((a, b) => a.at - b.at)) {
    const group = groups.at(-1);
    const joins =
      group &&
      !group.some((s) => s.info.id === shift.info.id) &&
      group[0].ratio < 1 === shift.ratio < 1 &&
      group.some((s) => shift.from - s.to <= GROUP_DISTANCE && s.from - shift.to <= GROUP_DISTANCE);
    if (joins) group.push(shift);
    else groups.push([shift]);
  }

  return groups.map((shifts) => {
    // The least ambiguous series narrows the range best. The middle estimate is steadier than any single one.
    const sharpest = shifts.reduce((a, b) => (b.to - b.from < a.to - a.from ? b : a));
    const positions = shifts.map((s) => s.at).sort((a, b) => a - b);
    const at = positions[Math.floor((positions.length - 1) / 2)];
    const from = Math.min(sharpest.from, ...shifts.map((s) => s.at));
    const to = Math.max(sharpest.to, ...shifts.map((s) => s.at));
    return {
      id: dataset.entries[at].sha.slice(0, 8),
      at,
      from,
      to,
      shifts,
      ratio: geometricMean(shifts.map((s) => s.ratio)),
      observable: series.filter((s) => s.points.some((p) => p.index < from) && s.points.some((p) => p.index > to))
        .length,
      runtimeChanges: runtimeChangesIn(dataset, series, from, to),
    };
  });
};
