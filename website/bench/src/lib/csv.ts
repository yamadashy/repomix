import type { TimeRange } from './period';
import type { Dataset, SeriesData } from './types';

/** Commit titles are untrusted: a leading formula character would run in a spreadsheet. */
export const csvCell = (value: string | number | null): string => {
  if (value === null) return '';
  if (typeof value === 'number') return String(value);
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
};

const HEADER = [
  'date',
  'commit',
  'title',
  'os',
  'runtime',
  'mode',
  'median_ms',
  'q1_ms',
  'q3_ms',
  'runs',
  'cpu',
  'runtime_version',
];

export const toCsv = (dataset: Dataset, series: SeriesData[], range: TimeRange): string => {
  const rows = series.flatMap(({ info, points }) =>
    points
      .filter((p) => p.date >= range.from && p.date <= range.to)
      .map((p) => {
        const entry = dataset.entries[p.index];
        const { m } = p;
        return [
          new Date(p.date).toISOString(),
          entry.sha,
          entry.title,
          info.os,
          info.runtime,
          info.mode,
          m.value,
          m.q1,
          m.q3,
          m.runs.length,
          m.cpu,
          m.runtimeVersion,
        ];
      }),
  );
  return [HEADER, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
};
