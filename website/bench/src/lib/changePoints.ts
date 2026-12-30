import { median, rollingMedian } from './stats';

/** Shortest stretch of commits that can be a level. Most of its results must be there, so short bursts do not count. */
export const MIN_LEVEL_LENGTH = 10;

export interface ChangePoint {
  /** First position of the new level. */
  at: number;
  /** Range of positions that explain the data almost as well as `at`. */
  from: number;
  to: number;
  before: number;
  after: number;
  /** Positions where the neighbouring levels start and end (end is exclusive). */
  levelStart: number;
  levelEnd: number;
}

export interface ChangePointOptions {
  minLength?: number;
  /** Smaller relative changes are not reported. */
  minChange?: number;
  /** Higher values report fewer changes. */
  penalty?: number;
}

/** Points are pulled to within this log distance of their neighbourhood, so single spikes cannot create a level. */
const CLAMP = 0.45;
const NEIGHBOURHOOD = 15;
/** Drop in fit, in noise variances, that still counts as "could also have happened here". */
const POSITION_TOLERANCE = 6;

/**
 * Finds lasting level shifts with an exact least-squares segmentation of the
 * log values (optimal partitioning with a BIC-style penalty). Logs make a 20%
 * change weigh the same at 3000 ms and at 600 ms. O(n^2), about 1 ms for 450 points.
 */
export const detectChangePoints = (
  values: number[],
  { minLength = MIN_LEVEL_LENGTH, minChange = 0.08, penalty = 3 }: ChangePointOptions = {},
): ChangePoint[] => {
  const n = values.length;
  if (n < minLength * 2) return [];

  const logs = values.map(Math.log);
  const local = rollingMedian(logs, NEIGHBOURHOOD).map((v, i) => v ?? logs[i]);
  const clamped = logs.map((v, i) => Math.min(local[i] + CLAMP, Math.max(local[i] - CLAMP, v)));
  // The floor keeps a perfectly flat series from having zero noise.
  const variance = Math.max(1e-5, clamped.reduce((sum, v, i) => sum + (v - local[i]) ** 2, 0) / n);

  const sums = [0];
  const squares = [0];
  clamped.forEach((v, i) => {
    sums.push(sums[i] + v);
    squares.push(squares[i] + v * v);
  });
  const cost = (a: number, b: number) => squares[b] - squares[a] - (sums[b] - sums[a]) ** 2 / (b - a);

  const beta = penalty * variance * Math.log(n);
  const best = [-beta, ...Array<number>(n).fill(Number.POSITIVE_INFINITY)];
  const previous = Array<number>(n + 1).fill(0);
  for (let end = minLength; end <= n; end++) {
    for (let start = 0; start <= end - minLength; start++) {
      const total = best[start] + cost(start, end) + beta;
      if (total < best[end]) {
        best[end] = total;
        previous[end] = start;
      }
    }
  }

  const bounds = [n];
  while (bounds[0] > 0) bounds.unshift(previous[bounds[0]]);

  // Merge levels whose medians are close, smallest change first.
  const level = (i: number) => median(values.slice(bounds[i], bounds[i + 1]));
  for (;;) {
    let smallest = -1;
    let size = Math.log(1 + minChange);
    for (let i = 1; i < bounds.length - 1; i++) {
      const change = Math.abs(Math.log(level(i) / level(i - 1)));
      if (change < size) {
        size = change;
        smallest = i;
      }
    }
    if (smallest === -1) break;
    bounds.splice(smallest, 1);
  }

  return bounds.slice(1, -1).map((at, i) => {
    const levelStart = bounds[i];
    const levelEnd = bounds[i + 2];
    const splitCost = (split: number) => cost(levelStart, split) + cost(split, levelEnd);
    const limit = splitCost(at) + POSITION_TOLERANCE * variance;
    let from = at;
    let to = at;
    while (from - 1 > levelStart && splitCost(from - 1) <= limit) from--;
    while (to + 1 < levelEnd && splitCost(to + 1) <= limit) to++;
    return { at, from, to, before: level(i), after: level(i + 1), levelStart, levelEnd };
  });
};
