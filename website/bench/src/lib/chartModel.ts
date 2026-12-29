import { formatMonth, formatShortDate } from './format';
import { DAY, type TimeRange } from './period';
import { niceTicks, quantile } from './stats';
import type { Dataset, SeriesData } from './types';
import type { ViewState } from './viewState';

export interface ChartSeries {
  data: SeriesData;
  /** 0% line of the relative view, in the selected unit. */
  baseline: number | null;
}

export interface PlottedPoint {
  index: number;
  x: number;
  y: number;
  outlier: boolean;
}

export interface PlottedSeries {
  id: string;
  points: PlottedPoint[];
}

export interface ChartRow {
  index: number;
  x: number;
  median: Record<string, number>;
  band: Record<string, [number, number]>;
}

export interface ChartModel {
  rows: ChartRow[];
  series: PlottedSeries[];
  xDomain: [number, number];
  xOf: (index: number) => number;
  yDomain: [number, number];
  yTicks: number[];
  /** Points above the axis when outliers are clipped. */
  hidden: number;
}

type ModelOptions = Pick<ViewState, 'relative' | 'zeroBased' | 'clip' | 'band' | 'points' | 'byCommit'>;

export const buildChartModel = (
  dataset: Dataset,
  series: ChartSeries[],
  range: TimeRange,
  options: ModelOptions,
): ChartModel => {
  const inside = dataset.entries.filter((e) => e.date >= range.from && e.date <= range.to);
  // A mode that only started recently would sit in a corner of an empty chart, so the axis starts with the data.
  const firstDates = series.flatMap(({ data }) => data.points.find((p) => p.date >= range.from)?.date ?? []);
  const start = firstDates.reduce((a, b) => Math.min(a, b), Number.POSITIVE_INFINITY);
  const entries = inside.filter((e) => e.date >= start);
  const xOf = (index: number) => (options.byCommit ? index : dataset.entries[index].date);
  const rows = new Map<number, ChartRow>(
    entries.map((e) => [e.index, { index: e.index, x: xOf(e.index), median: {}, band: {} }]),
  );
  const extent: number[] = [];
  const results: number[] = [];

  const plotted = series.map(({ data, baseline }) => {
    const scale = (value: number) => (options.relative && baseline ? (value / baseline - 1) * 100 : value);
    const points: PlottedPoint[] = [];
    data.points.forEach((p, i) => {
      const row = rows.get(p.index);
      if (!row) return;
      const y = scale(p.m.value);
      row.median[data.info.id] = scale(data.median[i]);
      const low = data.bandLow[i];
      const high = data.bandHigh[i];
      if (options.band && low !== null && high !== null) {
        row.band[data.info.id] = [scale(low), scale(high)];
        if (!options.clip) extent.push(scale(low), scale(high));
      }
      points.push({ index: p.index, x: row.x, y, outlier: data.outlier[i] });
      extent.push(row.median[data.info.id]);
      // Only high outliers are clipped. Lower ones cannot stretch the axis below zero.
      const clipped = options.clip && entries.length > 1 && data.outlier[i] && p.m.value > data.median[i];
      if (options.points && !clipped) results.push(y);
    });
    return { id: data.info.id, points };
  });

  // Clipping also gives up the highest 1%, or a noisy week sets the scale for the whole history.
  const cap = options.clip && entries.length > 2 ? quantile(results, 0.99) : Number.POSITIVE_INFINITY;
  for (const y of results) if (y <= cap) extent.push(y);

  // reduce, not Math.min(...extent): the spread would hit the argument limit on a long history.
  let low = extent.reduce((a, b) => Math.min(a, b), Number.POSITIVE_INFINITY);
  let high = extent.reduce((a, b) => Math.max(a, b), Number.NEGATIVE_INFINITY);
  if (extent.length === 0) [low, high] = [0, 1];
  // A lone result is drawn as a dot. Leave room for its radius at both edges.
  if (entries.length === 1) {
    const padding = (high - low || Math.abs(high) || 1) * 0.08;
    low = options.relative ? low - padding : Math.max(0, low - padding);
    high += padding;
  }
  if (options.zeroBased) [low, high] = [Math.min(low, 0), Math.max(high, 0)];
  const yTicks = niceTicks(low, high, 5);
  const yDomain: [number, number] = [yTicks[0], yTicks[yTicks.length - 1]];

  return {
    rows: [...rows.values()],
    series: plotted,
    xOf,
    xDomain: options.byCommit
      ? [(entries[0]?.index ?? 0) - 0.5, (entries.at(-1)?.index ?? 1) + 0.5]
      : entries.length === 1
        ? [start - 30_000, start + 30_000]
        : [Number.isFinite(start) ? Math.max(range.from, start) : range.from, range.to],
    yDomain,
    yTicks,
    hidden: options.points ? plotted.reduce((n, s) => n + s.points.filter((p) => p.y > yDomain[1]).length, 0) : 0,
  };
};

const startOfDay = (ms: number) => new Date(ms).setHours(0, 0, 0, 0);

/** Calendar-aligned ticks: months, then weeks, then days, then hours. */
export const timeTicks = (from: number, to: number, max: number): { value: number; label: string }[] => {
  const span = to - from;
  const ticks: { value: number; label: string }[] = [];
  if (span > 100 * DAY) {
    const cursor = new Date(from);
    cursor.setHours(0, 0, 0, 0);
    cursor.setDate(1);
    for (cursor.setMonth(cursor.getMonth() + 1); cursor.getTime() <= to; cursor.setMonth(cursor.getMonth() + 1)) {
      ticks.push({ value: cursor.getTime(), label: formatMonth(cursor.getTime()) });
    }
  } else if (span > 2.5 * DAY) {
    const days = [1, 2, 7, 14].find((step) => span / DAY / step <= max) ?? 28;
    const cursor = new Date(startOfDay(from));
    // setDate keeps ticks on midnight across daylight saving changes.
    for (cursor.setDate(cursor.getDate() + 1); cursor.getTime() <= to; cursor.setDate(cursor.getDate() + days)) {
      ticks.push({ value: cursor.getTime(), label: formatShortDate(cursor.getTime()) });
    }
  } else {
    const step = Math.max(span / max, 60_000);
    const format = new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
    for (let t = from + step / 2; t <= to; t += step) ticks.push({ value: t, label: format.format(t) });
  }
  const every = Math.ceil(ticks.length / max);
  return ticks.filter((_, i) => i % every === 0);
};

export const commitTicks = (rows: ChartRow[], dataset: Dataset, max: number) => {
  const every = Math.max(1, Math.ceil(rows.length / max));
  return (
    rows
      .filter((_, i) => i % every === Math.floor(every / 2))
      .map((row) => ({ value: row.x, label: formatShortDate(dataset.entries[row.index].date) }))
      // Many commits land on one day, and a repeated date says nothing new.
      .filter((tick, i, all) => tick.label !== all[i - 1]?.label)
  );
};

/** Bins for the distribution of runs: each run gets a stack level within its bin. */
export const stackRuns = (runs: number[], binWidth: number): { value: number; level: number }[] => {
  const levels = new Map<number, number>();
  return runs.map((value) => {
    const bin = Math.floor(value / binWidth);
    const level = levels.get(bin) ?? 0;
    levels.set(bin, level + 1);
    return { value, level };
  });
};

export const runExtent = (lists: number[][]): [number, number] => {
  const all = lists.flat();
  // The highest few values of a noisy case would squeeze everything else, so the axis ends near p98.
  return [Math.min(...all), quantile(all, 0.98) * 1.02];
};
