import { findOutliers, rollingMedian } from './stats';
import type { Dataset, Runtime, SeriesData, SeriesInfo } from './types';

const OS_ORDER = ['macOS', 'Linux', 'Windows'];
const MODE_ORDER = ['default', 'cold', '--compress', '--style json'];

const rank = (order: string[], value: string) => {
  const i = order.indexOf(value);
  return i === -1 ? order.length : i;
};

export const sortOs = (list: string[]) => [...list].sort((a, b) => rank(OS_ORDER, a) - rank(OS_ORDER, b));
export const sortModes = (list: string[]) => [...list].sort((a, b) => rank(MODE_ORDER, a) - rank(MODE_ORDER, b));

export const sortSeries = <T extends SeriesInfo>(list: T[]): T[] =>
  [...list].sort(
    (a, b) =>
      a.runtime.localeCompare(b.runtime) * -1 ||
      rank(MODE_ORDER, a.mode) - rank(MODE_ORDER, b.mode) ||
      rank(OS_ORDER, a.os) - rank(OS_ORDER, b.os),
  );

export const modeLabel = (mode: string) => (mode === 'default' ? 'Default' : mode === 'cold' ? 'Default (cold)' : mode);
export const runtimeLabel = (runtime: Runtime) => (runtime === 'bun' ? 'Bun' : 'Node.js');
export const caseLabel = (info: Pick<SeriesInfo, 'mode' | 'runtime'>) =>
  info.runtime === 'bun' ? `${modeLabel(info.mode)} on Bun` : modeLabel(info.mode);

/** Colour follows the system and dash follows the case, so filters never repaint a line. */
export const osColor = (os: string) => `var(--series-${Math.min(rank(OS_ORDER, os), 3) + 1})`;
const DASHES: Record<string, string> = {
  'node:default': '0',
  'node:cold': '12 5',
  'node:--compress': '7 4',
  'node:--style json': '2 4',
  'bun:default': '12 4 2 4',
  'bun:--compress': '5 3 1 3 1 3',
};
export const caseDash = (caseId: string) => DASHES[caseId] ?? '3 3';

/** Collects the points of every series and the values derived from its whole history. */
export const buildSeries = (dataset: Dataset, window: number, cpu: string | null): SeriesData[] =>
  sortSeries(dataset.series).map((info) => {
    const points = dataset.entries.flatMap((entry) => {
      const m = entry.measurements.get(info.id);
      return m && (cpu === null || m.cpu === cpu) ? [{ index: entry.index, date: entry.date, m }] : [];
    });
    const values = points.map((p) => p.m.value);
    return {
      info,
      points,
      median: rollingMedian(values, window).map((v, i) => v ?? values[i]),
      bandLow: rollingMedian(
        points.map((p) => p.m.q1),
        window,
      ),
      bandHigh: rollingMedian(
        points.map((p) => p.m.q3),
        window,
      ),
      outlier: findOutliers(values),
    };
  });

export const listCpus = (dataset: Dataset): string[] =>
  [...new Set(dataset.entries.flatMap((e) => [...e.measurements.values()].flatMap((m) => m.cpu ?? [])))].sort();
