import { type ChangePoint, detectChangePoints, MIN_LEVEL_LENGTH } from './changePoints';
import { formatRuntime } from './format';
import { geometricMean } from './stats';
import type { Dataset, Point, SeriesData, SeriesInfo } from './types';

export interface SeriesShift extends ChangePoint {
  info: SeriesInfo;
  /** Like `from`, but without the commits that have no result. A long gap must not join separate shifts. */
  firstMeasured: number;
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

const countCpus = (points: Point[]) => {
  const known = points.map((p) => p.m.cpu).filter((cpu) => cpu !== null);
  const counts = new Map<string, number>();
  for (const cpu of known) counts.set(cpu, (counts.get(cpu) ?? 0) + 1);
  return { known: known.length, counts };
};

export const compareCpuMix = (before: Point[], after: Point[]): SeriesShift['cpuMix'] => {
  const a = countCpus(before);
  const b = countCpus(after);
  if (a.known < MIN_KNOWN_CPUS || b.known < MIN_KNOWN_CPUS) return 'unknown';
  const cpus = new Set([...a.counts.keys(), ...b.counts.keys()]);
  // Whole numbers over a common denominator, because summed fractions can miss an exact half.
  const moved = [...cpus].reduce(
    (sum, c) => sum + Math.abs((a.counts.get(c) ?? 0) * b.known - (b.counts.get(c) ?? 0) * a.known),
    0,
  );
  return moved >= CPU_MIX_CHANGE * 2 * a.known * b.known ? 'changed' : 'same';
};

const seriesShifts = ({ info, points }: SeriesData): SeriesShift[] =>
  detectChangePoints(points.map((p) => p.m.value)).map((cp) => ({
    ...cp,
    at: points[cp.at].index,
    // Commits without a result since the last point of the old level can be the cause too.
    from: points[cp.from - 1].index + 1,
    firstMeasured: points[cp.from].index,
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

/** A system without a full level on both sides could not have shown the shift. */
const couldShow = ({ points }: SeriesData, at: number): boolean => {
  const before = points.filter((p) => p.index < at).length;
  return before >= MIN_LEVEL_LENGTH && points.length - before >= MIN_LEVEL_LENGTH;
};

/** Groups the shifts of one benchmark case across operating systems. */
export const findShiftEvents = (dataset: Dataset, series: SeriesData[]): ShiftEvent[] => {
  const groups: SeriesShift[][] = [];
  for (const shift of series.flatMap(seriesShifts).sort((a, b) => a.at - b.at)) {
    // Not only the latest group: a shift in the other direction can lie in between.
    const group = groups.findLast(
      (group) =>
        !group.some((s) => s.info.id === shift.info.id) &&
        group[0].ratio < 1 === shift.ratio < 1 &&
        group.some((s) => shift.firstMeasured - s.to <= GROUP_DISTANCE && s.firstMeasured - shift.to <= GROUP_DISTANCE),
    );
    if (group) group.push(shift);
    else groups.push([shift]);
  }

  const events = groups.map((shifts) => {
    // The least ambiguous series narrows the range best. The middle estimate is steadier than any single one.
    const sharpest = shifts.reduce((a, b) => (b.to - b.from < a.to - a.from ? b : a));
    const positions = shifts.map((s) => s.at).sort((a, b) => a - b);
    const at = positions[Math.floor((positions.length - 1) / 2)];
    const from = Math.min(sharpest.from, ...shifts.map((s) => s.at));
    const to = Math.max(sharpest.to, ...shifts.map((s) => s.at));
    return {
      // Opposite shifts can share a commit, so the commit alone is not unique.
      id: [dataset.entries[at].sha.slice(0, 8), ...shifts.map((s) => s.info.id)].join(),
      at,
      from,
      to,
      shifts,
      ratio: geometricMean(shifts.map((s) => s.ratio)),
      observable: series.filter((s) => shifts.some((shift) => shift.info.id === s.info.id) || couldShow(s, at)).length,
      runtimeChanges: runtimeChangesIn(dataset, series, from, to),
    };
  });
  return events.sort((a, b) => a.at - b.at);
};
