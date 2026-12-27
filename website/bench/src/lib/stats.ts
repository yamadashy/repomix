export const quantile = (values: number[], q: number): number => {
  if (values.length === 0) return Number.NaN;
  const sorted = [...values].sort((a, b) => a - b);
  const position = (sorted.length - 1) * q;
  const low = Math.floor(position);
  const high = Math.ceil(position);
  return sorted[low] + (sorted[high] - sorted[low]) * (position - low);
};

export const median = (values: number[]): number => quantile(values, 0.5);

/**
 * Centred rolling median. The window shrinks at both ends instead of padding,
 * so a level shift stays where it happened and short series still get a line.
 */
export const rollingMedian = (values: (number | null)[], window: number): (number | null)[] => {
  const half = Math.floor(window / 2);
  return values.map((_, i) => {
    const slice = values.slice(Math.max(0, i - half), i + half + 1).filter((v) => v !== null);
    return slice.length > 0 ? median(slice) : null;
  });
};

/** Points further than this factor from their neighbourhood are treated as outliers. */
const OUTLIER_FACTOR = 1.8;
const OUTLIER_WINDOW = 15;

/**
 * Compares each point with the median around it, not with the whole history,
 * because old results were several times slower without being outliers.
 */
export const findOutliers = (values: number[]): boolean[] => {
  const local = rollingMedian(values, OUTLIER_WINDOW);
  return values.map((value, i) => {
    const ratio = value / (local[i] ?? value);
    return ratio > OUTLIER_FACTOR || ratio < 1 / OUTLIER_FACTOR;
  });
};

const normalTail = (z: number): number => {
  // Abramowitz and Stegun 26.2.17, accurate to 1e-7, which is plenty for a threshold.
  const t = 1 / (1 + 0.2316419 * z);
  const poly = t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return (Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI)) * poly;
};

/** Two-sided Mann-Whitney U test (normal approximation). Makes no assumption about the noise shape. */
export const rankSumPValue = (a: number[], b: number[]): number => {
  if (a.length === 0 || b.length === 0) return 1;
  let u = 0;
  for (const x of a) for (const y of b) u += x > y ? 1 : x === y ? 0.5 : 0;
  const mean = (a.length * b.length) / 2;
  const counts = new Map<number, number>();
  for (const x of [...a, ...b]) counts.set(x, (counts.get(x) ?? 0) + 1);
  // Equal values lower the variance of U. Without this, repeated results hide real changes.
  const ties = [...counts.values()].reduce((sum, t) => sum + t ** 3 - t, 0);
  const n = a.length + b.length;
  const sd = Math.sqrt(((a.length * b.length) / 12) * (n + 1 - ties / (n * (n - 1))));
  if (!(sd > 0)) return 1;
  const z = Math.max(0, Math.abs(u - mean) - 0.5) / sd;
  return Math.min(1, 2 * normalTail(z));
};

export const geometricMean = (values: number[]): number =>
  Math.exp(values.reduce((sum, v) => sum + Math.log(v), 0) / values.length);

/** Round tick positions covering [min, max]. */
export const niceTicks = (min: number, max: number, target = 5): number[] => {
  const span = max - min || Math.abs(max) || 1;
  const rough = span / target;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((s) => s >= rough) ?? rough;
  const first = Math.floor(min / step);
  // Identical values on a round number still need an axis with some height.
  const last = Math.max(first + 1, Math.ceil(max / step));
  return Array.from({ length: last - first + 1 }, (_, i) => Number(((first + i) * step).toPrecision(12)));
};
