import knownReleases from '../data/releases.json';
import { parseDataJs, toDataset } from './parse';
import type { Dataset } from './types';
import type { DatasetId } from './viewState';

const PATHS: Record<DatasetId, string> = {
  main: 'data.js',
  'auto-perf-tuning': 'auto-perf-tuning/data.js',
};

/** The single-file preview carries the data inside the page, because file:// pages cannot fetch. */
const embeddedSource = (id: DatasetId): string | null => {
  const element = document.getElementById('embedded-data');
  if (!element?.textContent) return null;
  return (JSON.parse(element.textContent) as Partial<Record<DatasetId, string>>)[id] ?? null;
};

export const loadDataset = async (id: DatasetId, signal: AbortSignal): Promise<Dataset> => {
  const releases = id === 'main' ? knownReleases : [];
  const embedded = embeddedSource(id);
  if (embedded) return toDataset(parseDataJs(embedded), releases);
  // Pages caches for ten minutes. Revalidating shows a new result right away and costs one 304 otherwise.
  const response = await fetch(PATHS[id], { signal, cache: 'no-cache' });
  if (!response.ok) throw new Error(`The server answered ${response.status} for ${PATHS[id]}.`);
  return toDataset(parseDataJs(await response.text()), releases);
};
