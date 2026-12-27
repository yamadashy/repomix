import type { Dataset } from './types';

export const DAY = 86_400_000;

export type Period = { kind: 'preset'; days: number | null } | { kind: 'range'; from: number; to: number };

export const PRESETS = [7, 30, 90, null] as const;

export interface TimeRange {
  from: number;
  /** Inclusive. */
  to: number;
}

/** Presets count back from the latest result, not from today, so a paused dataset still shows data. */
export const resolvePeriod = (period: Period, dataset: Dataset): TimeRange => {
  const first = dataset.entries[0]?.date ?? 0;
  const last = dataset.entries.at(-1)?.date ?? 0;
  if (period.kind === 'range') return { from: period.from, to: period.to };
  if (period.days === null) return { from: first, to: last };
  return { from: last - period.days * DAY, to: last };
};

/** The period of the same length directly before, or null when no data can be there. */
export const previousPeriod = (range: TimeRange, dataset: Dataset): TimeRange | null => {
  const first = dataset.entries[0]?.date ?? 0;
  if (range.from <= first) return null;
  return { from: range.from - (range.to - range.from), to: range.from - 1 };
};

export const inRange = <T extends { date: number }>(items: T[], range: TimeRange): T[] =>
  items.filter((item) => item.date >= range.from && item.date <= range.to);
