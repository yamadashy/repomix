import type { Dataset } from './types';

export const DAY = 86_400_000;

/** Last millisecond of the local day. Adding 24 hours would be wrong when daylight saving starts or ends. */
export const endOfDay = (ms: number): number => new Date(ms).setHours(23, 59, 59, 999);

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

/** Two halves that share no result, although both ends of a range are inclusive. */
export const splitRange = ({ from, to }: TimeRange): [TimeRange, TimeRange] => {
  const middle = Math.floor((from + to) / 2);
  return [
    { from, to: middle },
    { from: middle + 1, to },
  ];
};

export const inRange = <T extends { date: number }>(items: T[], range: TimeRange): T[] =>
  items.filter((item) => item.date >= range.from && item.date <= range.to);
