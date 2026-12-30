import { useCallback, useEffect, useState } from 'react';
import { loadDataset } from '@/lib/load';
import type { Dataset, Metric } from '@/lib/types';
import type { DatasetId } from '@/lib/viewState';

export type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; datasets: Record<Metric, Dataset>; id: DatasetId };

export const useDataset = (id: DatasetId): [LoadState, () => void] => {
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  // biome-ignore lint/correctness/useExhaustiveDependencies: attempt restarts the request on retry
  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading' });
    loadDataset(id, controller.signal).then(
      (datasets) => {
        if (!controller.signal.aborted) setState({ status: 'ready', datasets, id });
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        setState({ status: 'error', message: error instanceof Error ? error.message : String(error) });
      },
    );
    return () => controller.abort();
  }, [id, attempt]);

  return [state, useCallback(() => setAttempt((n) => n + 1), [])];
};
