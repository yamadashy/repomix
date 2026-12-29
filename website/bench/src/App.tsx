import { useEffect } from 'react';
import { Dashboard, selectSeries } from './components/Dashboard';
import { Header } from './components/Header';
import { Button } from './components/ui/button';
import { useDataset } from './hooks/useDataset';
import { MetricContext } from './hooks/useMetric';
import { useTheme } from './hooks/useTheme';
import { useViewState } from './hooks/useViewState';
import { toCsv } from './lib/csv';
import { resolvePeriod } from './lib/period';
import { buildSeries } from './lib/series';
import { DEFAULT_VIEW, reconcileView } from './lib/viewState';

const Loading = () => (
  <main aria-busy="true" className="mx-auto max-w-[1400px] space-y-4 px-4 pt-4 sm:px-6">
    <p className="sr-only" role="status">
      Loading results
    </p>
    <div className="h-72 animate-pulse rounded-xl bg-muted" />
    <div className="h-[30rem] animate-pulse rounded-xl bg-muted" />
  </main>
);

export const App = () => {
  const [requested, update] = useViewState();
  const [theme, setTheme] = useTheme();
  const [state, retry] = useDataset(requested.dataset);
  // The previous dataset stays in state for one render after a switch.
  const dataset = state.status === 'ready' && state.id === requested.dataset ? state.datasets[requested.metric] : null;
  // A shared link or an early switch can select commits before we know which have results.
  const view = dataset ? reconcileView(requested, dataset) : requested;
  useEffect(() => {
    if (view !== requested) update(view);
  }, [view, requested, update]);

  const exportCsv = () => {
    if (!dataset) return;
    const series = selectSeries(buildSeries(dataset, view.window, view.cpu), view);
    const csv = toCsv(dataset, series, resolvePeriod(view.period, dataset));
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `repomix-benchmark-${view.dataset}${view.metric === 'memory' ? '-memory' : ''}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <>
      <Header
        dataset={dataset}
        datasetId={view.dataset}
        metric={view.metric}
        onMetric={(metric) => update({ metric })}
        theme={theme}
        // Filters and commits of one branch rarely exist on the other, so only the look is kept.
        onDataset={(id) => update({ ...DEFAULT_VIEW, dataset: id, metric: view.metric })}
        onTheme={setTheme}
        onExport={exportCsv}
      />
      {state.status === 'error' ? (
        <main className="mx-auto max-w-lg px-4 py-24 text-center" role="alert">
          <h2 className="text-lg font-semibold">The results could not be loaded</h2>
          <p className="mt-1 mb-4 text-sm text-muted-foreground">{state.message}</p>
          <Button variant="default" onClick={retry}>
            Try again
          </Button>
        </main>
      ) : dataset === null ? (
        <Loading />
      ) : dataset.entries.length === 0 ? (
        <main className="mx-auto max-w-lg px-4 py-24 text-center">
          {view.metric === 'memory' ? (
            <h2 className="text-lg font-semibold">No peak memory results yet for this branch.</h2>
          ) : (
            <>
              <h2 className="text-lg font-semibold">No results yet</h2>
              <p className="mt-1 text-sm text-muted-foreground">The first push to this branch adds one.</p>
            </>
          )}
        </main>
      ) : (
        <MetricContext value={dataset.metric}>
          <Dashboard key={`${view.dataset}-${view.metric}`} dataset={dataset} view={view} update={update} />
        </MetricContext>
      )}
    </>
  );
};
