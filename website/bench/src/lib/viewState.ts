import type { Period } from './period';
import { listCpus } from './series';
import type { Dataset, Metric } from './types';

export type DatasetId = 'main' | 'auto-perf-tuning';
export type Layout = 'overlay' | 'os' | 'case';
export type Tab = 'shifts' | 'commits' | 'compare' | 'cases' | 'runners';

export interface ViewState {
  dataset: DatasetId;
  metric: Metric;
  period: Period;
  /** Empty means every system. */
  os: string[];
  runtimes: string[];
  modes: string[];
  cpu: string | null;
  layout: Layout;
  relative: boolean;
  zeroBased: boolean;
  clip: boolean;
  band: boolean;
  points: boolean;
  markers: boolean;
  /** Even spacing per commit. A time axis squeezes the busy days, where most results are, into a few pixels. */
  byCommit: boolean;
  window: number;
  tab: Tab;
  commit: string | null;
  compareA: string | null;
  compareB: string | null;
}

export const DEFAULT_VIEW: ViewState = {
  dataset: 'main',
  metric: 'time',
  period: { kind: 'preset', days: 90 },
  os: [],
  runtimes: ['node'],
  modes: ['default'],
  cpu: null,
  layout: 'overlay',
  relative: false,
  zeroBased: false,
  clip: true,
  band: true,
  points: true,
  markers: true,
  byCommit: true,
  window: 15,
  tab: 'shifts',
  commit: null,
  compareA: null,
  compareB: null,
};

export const WINDOWS = [5, 9, 15, 25];
const TABS: Tab[] = ['shifts', 'commits', 'compare', 'cases', 'runners'];
const LAYOUTS: Layout[] = ['overlay', 'os', 'case'];

/** A comparison must keep both commits or neither. One missing side would select an unrelated commit. */
export const reconcileView = (view: ViewState, dataset: Dataset): ViewState => {
  const missing = (sha: string | null) => sha !== null && !dataset.entries.some((entry) => entry.sha.startsWith(sha));
  const commits = [view.compareA, view.compareB].filter((side) => side && !side.includes('~'));
  const resetComparison = commits.length === 1 || commits.some(missing);
  const resetCommit = missing(view.commit);
  const resetCpu = view.cpu !== null && !listCpus(dataset).includes(view.cpu);
  const resetRuntime = dataset.metric === 'memory' && view.runtimes.join() !== 'node';
  if (!resetComparison && !resetCommit && !resetCpu && !resetRuntime) return view;
  return {
    ...view,
    runtimes: resetRuntime ? ['node'] : view.runtimes,
    cpu: resetCpu ? null : view.cpu,
    commit: resetCommit ? null : view.commit,
    compareA: resetComparison ? null : view.compareA,
    compareB: resetComparison ? null : view.compareB,
  };
};

/** Exact to the millisecond, because rounding the end of a day would move it to the next date. */
const stamp = (ms: number) => new Date(ms).toISOString().replace(/(:00)?\.000Z$|Z$/, '');

export const encodePeriod = (period: Period): string => {
  if (period.kind === 'preset') return period.days === null ? 'all' : `${period.days}d`;
  return `${stamp(period.from)}~${stamp(period.to)}`;
};

export const decodePeriod = (value: string | null): Period => {
  if (value === 'all') return { kind: 'preset', days: null };
  const days = /^(\d{1,4})d$/.exec(value ?? '');
  if (days && Number(days[1]) > 0) return { kind: 'preset', days: Number(days[1]) };
  const [from, to] = (value ?? '').split('~').map((part) => Date.parse(`${part}Z`));
  if (Number.isFinite(from) && Number.isFinite(to) && from < to) return { kind: 'range', from, to };
  return DEFAULT_VIEW.period;
};

const FLAGS = {
  relative: 'rel',
  zeroBased: 'zero',
  clip: 'clip',
  band: 'band',
  points: 'pts',
  markers: 'marks',
  byCommit: 'even',
} as const;
const LISTS = { os: 'os', runtimes: 'rt', modes: 'mode' } as const;
const STRINGS = { cpu: 'cpu', commit: 'c', compareA: 'a', compareB: 'b' } as const;
const keysOf = <T extends object>(o: T) => Object.keys(o) as (keyof T)[];

/** Only what differs from the default is written, so a plain link stays short. */
export const encodeView = (view: ViewState): string => {
  const params = new URLSearchParams();
  if (view.dataset !== DEFAULT_VIEW.dataset) params.set('data', view.dataset);
  if (view.metric !== DEFAULT_VIEW.metric) params.set('metric', view.metric);
  const period = encodePeriod(view.period);
  if (period !== encodePeriod(DEFAULT_VIEW.period)) params.set('p', period);
  for (const key of keysOf(LISTS)) {
    if (view[key].join() !== DEFAULT_VIEW[key].join()) params.set(LISTS[key], view[key].join(','));
  }
  for (const key of keysOf(STRINGS)) {
    const value = view[key];
    if (value) params.set(STRINGS[key], value);
  }
  for (const key of keysOf(FLAGS)) {
    if (view[key] !== DEFAULT_VIEW[key]) params.set(FLAGS[key], view[key] ? '1' : '0');
  }
  if (view.layout !== DEFAULT_VIEW.layout) params.set('view', view.layout);
  if (view.window !== DEFAULT_VIEW.window) params.set('win', String(view.window));
  if (view.tab !== DEFAULT_VIEW.tab) params.set('tab', view.tab);
  return params.toString();
};

/** Links can be edited by hand, so unknown values fall back to the default. */
export const decodeView = (hash: string): ViewState => {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const view: ViewState = { ...DEFAULT_VIEW, period: decodePeriod(params.get('p')) };
  if (params.get('data') === 'auto-perf-tuning') view.dataset = 'auto-perf-tuning';
  if (params.get('metric') === 'memory') view.metric = 'memory';
  for (const key of keysOf(LISTS)) {
    const value = params.get(LISTS[key]);
    if (value !== null) view[key] = value.split(',').filter(Boolean);
  }
  for (const key of keysOf(STRINGS)) view[key] = params.get(STRINGS[key]) || null;
  for (const key of keysOf(FLAGS)) {
    const value = params.get(FLAGS[key]);
    if (value === '0' || value === '1') view[key] = value === '1';
  }
  view.layout = LAYOUTS.find((l) => l === params.get('view')) ?? DEFAULT_VIEW.layout;
  view.window = WINDOWS.find((w) => w === Number(params.get('win'))) ?? DEFAULT_VIEW.window;
  view.tab = TABS.find((t) => t === params.get('tab')) ?? DEFAULT_VIEW.tab;
  return view;
};
