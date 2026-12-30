export type Metric = 'time' | 'memory';
export type Runtime = 'node' | 'bun';

/** One benchmark case on one OS at one commit. */
export interface Measurement {
  value: number;
  q1: number | null;
  q3: number | null;
  /** Individual measurements in ascending order. Empty when the entry did not record them. */
  runs: number[];
  /** Normalised CPU name. Null for entries recorded before runner information existed. */
  cpu: string | null;
  cores: number | null;
  /** For example "node 26.15.1". Null for older entries. */
  runtimeVersion: string | null;
  /** Bun median divided by Node median on the same runner. */
  bunNodeRatio: number | null;
}

export interface SeriesInfo {
  /** The original series name in data.js. */
  id: string;
  os: string;
  runtime: Runtime;
  mode: string;
  /** Mode and runtime together, shared by the same case on every OS. */
  caseId: string;
}

export interface CommitEntry {
  /** Position in the whole history, oldest first. */
  index: number;
  sha: string;
  title: string;
  author: string;
  url: string | null;
  pr: number | null;
  /** When the benchmark ran, in epoch milliseconds. */
  date: number;
  measurements: Map<string, Measurement>;
}

export interface Release {
  version: string;
  date: number;
}

export interface NodeBump {
  version: string;
  index: number;
}

export interface Dataset {
  metric: Metric;
  repoUrl: string;
  lastUpdate: number;
  entries: CommitEntry[];
  series: SeriesInfo[];
  releases: Release[];
  nodeBumps: NodeBump[];
}

export interface Point {
  /** Index of the commit in Dataset.entries. */
  index: number;
  date: number;
  m: Measurement;
}

/** All points of one series, with values derived from the whole history. */
export interface SeriesData {
  info: SeriesInfo;
  points: Point[];
  /** Rolling median, aligned with points. */
  median: number[];
  bandLow: (number | null)[];
  bandHigh: (number | null)[];
  outlier: boolean[];
}
