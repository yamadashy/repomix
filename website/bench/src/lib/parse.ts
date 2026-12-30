import type { CommitEntry, Dataset, Measurement, Metric, NodeBump, Release, SeriesInfo } from './types';

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const text = (value: unknown): string => (typeof value === 'string' ? value : '');

/**
 * data.js is a script that assigns one JSON literal. It is cut out and parsed
 * instead of executed, because it holds commit messages written by anyone.
 */
export const parseDataJs = (source: string): unknown => {
  const start = source.indexOf('{');
  const end = source.lastIndexOf('}');
  if (start === -1 || end < start || !/^\s*window\.BENCHMARK_DATA\s*=\s*$/.test(source.slice(0, start))) {
    throw new Error('The file does not look like benchmark data.');
  }
  return JSON.parse(source.slice(start, end + 1));
};

/** CPU names come with irregular padding and trademark signs. */
export const normalizeCpu = (raw: string): string =>
  raw
    .replace(/\((?:R|TM)\)/gi, ' ')
    .replace(/\b\d+-Core Processor\b/i, ' ')
    .replace(/\bINTEL\b/g, 'Intel')
    .replace(/\bXEON\b/g, 'Xeon')
    .replace(/\bPLATINUM\b/g, 'Platinum')
    .replace(/\s+/g, ' ')
    .trim();

const numberFrom = (extra: string, pattern: RegExp): number | null => {
  const match = pattern.exec(extra);
  const value = match ? Number(match[1]) : Number.NaN;
  return Number.isFinite(value) ? value : null;
};

/** Reads the free-text `extra` field. Every line is optional. */
export const parseExtra = (extra: string, metric: Metric = 'time'): Omit<Measurement, 'value'> => {
  const memory = metric === 'memory';
  const list = memory ? /^All peaks: (.+?) MiB\s*$/m : /^All times: (.+?)(?:ms)?\s*$/m;
  const runs = (list.exec(extra)?.[1] ?? '')
    .split(',')
    .map((part) => Number.parseFloat(part))
    .filter((v) => Number.isFinite(v) && (!memory || v > 0))
    .sort((a, b) => a - b);
  const runner = /^Runner: (.+?)(?: x(\d+))?\s*$/m.exec(extra);
  const runtime = /^Runtime: (\S+) v?(\S+)/m.exec(extra);
  return {
    q1: numberFrom(extra, memory ? /^Peak RSS: .*\bQ1 ([\d.]+)/m : /\bQ1: ([\d.]+)/),
    q3: numberFrom(extra, memory ? /^Peak RSS: .*\bQ3 ([\d.]+)/m : /\bQ3: ([\d.]+)/),
    runs,
    cpu: runner ? normalizeCpu(runner[1]) : null,
    cores: runner?.[2] ? Number(runner[2]) : null,
    runtimeVersion: runtime && runtime[2] !== 'unknown' ? `${runtime[1]} ${runtime[2]}` : null,
    bunNodeRatio: memory ? null : numberFrom(extra, /^Bun\/Node: ([\d.]+)/m),
  };
};

/** "Repomix Pack --compress [Bun] (Linux)" and future modes of the same shape. */
export const parseSeriesName = (name: string): SeriesInfo => {
  const match = /^Repomix Pack(?: (.+?))??(?: \[(Bun)\])? \(([^()]+)\)$/.exec(name);
  if (!match) return { id: name, os: 'Other', runtime: 'node', mode: name, caseId: `node:${name}` };
  const runtime = match[2] ? 'bun' : 'node';
  const mode = match[1] ?? 'default';
  return { id: name, os: match[3], runtime, mode, caseId: `${runtime}:${mode}` };
};

/** A merge commit's first line only names the branch, so the PR title below it is used. */
export const commitTitle = (message: string): string => {
  const lines = message
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  if (/^Merge pull request #\d+/.test(lines[0] ?? '') && lines[1]) return lines[1];
  return lines[0] ?? '';
};

export const pullRequestNumber = (message: string): number | null => {
  const firstLine = message.split('\n', 1)[0];
  const match = /^Merge pull request #(\d+)/.exec(firstLine) ?? /\(#(\d+)\)\s*$/.exec(firstLine);
  return match ? Number(match[1]) : null;
};

/** Commit URLs end up in links, so anything but https is dropped. */
const httpsUrl = (value: unknown): string | null => (text(value).startsWith('https://') ? text(value) : null);

const parseEntry = (raw: unknown, metric: Metric): Omit<CommitEntry, 'index'> | null => {
  if (!isObject(raw) || !isObject(raw.commit) || !Array.isArray(raw.benches)) return null;
  const { commit } = raw;
  const date = Number(raw.date);
  if (!text(commit.id) || !Number.isFinite(date)) return null;
  const message = text(commit.message);
  const measurements = new Map<string, Measurement>();
  for (const bench of raw.benches) {
    if (!isObject(bench) || !text(bench.name)) continue;
    const extra = text(bench.extra);
    const value = metric === 'memory' ? numberFrom(extra, /^Peak RSS: ([\d.]+) MiB\b/m) : Number(bench.value);
    if (value === null || !Number.isFinite(value) || value <= 0) continue;
    measurements.set(text(bench.name), { value, ...parseExtra(extra, metric) });
  }
  if (metric === 'memory' && measurements.size === 0) return null;
  return {
    sha: text(commit.id),
    title: commitTitle(message),
    author: isObject(commit.author) ? text(commit.author.username) || text(commit.author.name) : '',
    url: httpsUrl(commit.url),
    pr: pullRequestNumber(message),
    date,
    measurements,
  };
};

/** The CI Node.js version was not recorded before runner information existed, but its bumps were committed. */
export const findNodeBumps = (entries: CommitEntry[]): NodeBump[] =>
  entries.flatMap((entry) => {
    const match = /\bbump\b.*\bnode(?:\.js)? to v?(\d+\.\d+\.\d+)/i.exec(entry.title);
    return match ? [{ version: match[1], index: entry.index }] : [];
  });

/** Known tags plus version bumps found in the data, so new releases appear without a rebuild. */
export const mergeReleases = (known: { version: string; date: string }[], entries: CommitEntry[]): Release[] => {
  const byVersion = new Map(known.map((r) => [r.version, { version: r.version, date: Date.parse(r.date) }]));
  for (const entry of entries) {
    const version = /^chore\(release\): bump version to v?(\d+\.\d+\.\d+)/i.exec(entry.title)?.[1];
    if (version && !byVersion.has(version)) byVersion.set(version, { version, date: entry.date });
  }
  return [...byVersion.values()].sort((a, b) => a.date - b.date);
};

export const toDataset = (
  raw: unknown,
  knownReleases: { version: string; date: string }[] = [],
  metric: Metric = 'time',
): Dataset => {
  if (!isObject(raw) || !isObject(raw.entries)) throw new Error('The benchmark data has no entries.');
  const group = Object.values(raw.entries).find(Array.isArray) ?? [];
  const entries = group
    .map((entry) => parseEntry(entry, metric))
    .filter((entry) => entry !== null)
    .sort((a, b) => a.date - b.date)
    .map((entry, index) => ({ ...entry, index }));

  const names = new Set(entries.flatMap((entry) => [...entry.measurements.keys()]));
  return {
    metric,
    repoUrl: httpsUrl(raw.repoUrl) ?? 'https://github.com/yamadashy/repomix',
    lastUpdate: Number(raw.lastUpdate) || (entries.at(-1)?.date ?? 0),
    entries,
    series: [...names].map(parseSeriesName),
    releases: mergeReleases(knownReleases, entries),
    nodeBumps: findNodeBumps(entries),
  };
};
