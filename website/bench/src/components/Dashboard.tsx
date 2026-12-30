import { useCallback, useEffect, useMemo } from 'react';
import type { UpdateView } from '@/hooks/useViewState';
import { previousPeriod, resolvePeriod } from '@/lib/period';
import { buildSeries, caseLabel, listCpus } from '@/lib/series';
import { findShiftEvents } from '@/lib/shifts';
import { summarize } from '@/lib/summary';
import type { Dataset, SeriesData } from '@/lib/types';
import { DEFAULT_VIEW, type Tab, type ViewState } from '@/lib/viewState';
import { CasesTab } from './CasesTab';
import { CommitSheet } from './CommitSheet';
import { CommitsTab } from './CommitsTab';
import { CompareTab } from './CompareTab';
import { setHover } from './chart/hover';
import { FilterBar } from './FilterBar';
import { Overview } from './Overview';
import { RunnersTab } from './RunnersTab';
import { ShiftsTab } from './ShiftsTab';
import { TrendPanel } from './TrendPanel';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

interface Props {
  dataset: Dataset;
  view: ViewState;
  update: UpdateView;
}

export const selectSeries = (all: SeriesData[], view: ViewState) =>
  all.filter(
    ({ info, points }) =>
      points.length > 0 &&
      (view.os.length === 0 || view.os.includes(info.os)) &&
      view.runtimes.includes(info.runtime) &&
      view.modes.includes(info.mode),
  );

export const Dashboard = ({ dataset, view, update }: Props) => {
  const { period, window: trendWindow, cpu, os, runtimes, modes } = view;
  const range = useMemo(() => resolvePeriod(period, dataset), [period, dataset]);
  const previous = useMemo(() => previousPeriod(range, dataset), [range, dataset]);
  const cpus = useMemo(() => listCpus(dataset), [dataset]);
  const all = useMemo(() => buildSeries(dataset, trendWindow, cpu), [dataset, trendWindow, cpu]);
  const everyRunner = useMemo(
    () => (cpu ? buildSeries(dataset, trendWindow, null) : all),
    [all, dataset, trendWindow, cpu],
  );
  // biome-ignore lint/correctness/useExhaustiveDependencies: only the filters matter, not the whole view
  const visible = useMemo(() => selectSeries(all, view), [all, os, runtimes, modes]);

  const chartSeries = useMemo(
    () =>
      visible
        .filter((s) => s.points.some((p) => p.date >= range.from && p.date <= range.to))
        .map((data) => ({ data, baseline: summarize(data, range, null).baseline })),
    [visible, range],
  );

  // Summarize the first mode with results in the period. Other modes may have missing samples.
  const mainCase = chartSeries[0]?.data.info ?? visible[0]?.info;
  const main = useMemo(() => visible.filter((s) => s.info.caseId === mainCase?.caseId), [visible, mainCase]);
  const summaries = useMemo(() => main.map((s) => summarize(s, range, previous)), [main, range, previous]);
  const allEvents = useMemo(() => findShiftEvents(dataset, main), [dataset, main]);
  const events = useMemo(
    () => allEvents.filter((e) => dataset.entries[e.at].date >= range.from && dataset.entries[e.at].date <= range.to),
    [allEvents, dataset, range],
  );

  const open = useCallback(
    (index: number) => update({ commit: dataset.entries[index].sha.slice(0, 10) }),
    [dataset, update],
  );
  const selected = view.commit ? (dataset.entries.find((e) => e.sha.startsWith(view.commit ?? '')) ?? null) : null;

  // The crosshair points at a commit, which means nothing after the filters change.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the shown data changes
  useEffect(() => setHover(null), [chartSeries]);

  const showTab = (tab: Tab) => {
    update({ tab });
    document.getElementById('details')?.scrollIntoView({ block: 'start' });
  };
  const zoom = (from: number, to: number) => {
    // Adding context can bring an earlier mode back into the chart and hide the selected shift.
    const focusCase = mainCase && mainCase.caseId !== visible[0]?.info.caseId;
    update({
      period: { kind: 'range', from: dataset.entries[from].date - 30_000, to: dataset.entries[to].date + 30_000 },
      ...(focusCase ? { modes: [mainCase.mode], runtimes: [mainCase.runtime] } : {}),
    });
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <FilterBar dataset={dataset} cpus={cpus} view={view} range={range} update={update} />
      <main className="mx-auto max-w-[1400px] space-y-4 px-4 pt-4 pb-16 sm:px-6">
        {chartSeries.length === 0 || !mainCase ? (
          <section className="rounded-xl border bg-surface px-6 py-16 text-center">
            <h2 className="text-lg font-semibold">No results match these filters</h2>
            <p className="mx-auto mt-1 mb-4 max-w-md text-sm text-muted-foreground">
              {view.metric === 'memory'
                ? 'Only Node.js runs record peak RSS. Try another date range or reset the filters.'
                : 'Some modes only started recently, and older commits did not record their runner CPU.'}
            </p>
            <Button
              variant="default"
              onClick={() => update({ ...DEFAULT_VIEW, dataset: view.dataset, metric: view.metric })}
            >
              Reset filters
            </Button>
          </section>
        ) : (
          <>
            <Overview
              dataset={dataset}
              view={view}
              range={range}
              caseName={caseLabel(mainCase) === 'Default' ? 'default options' : caseLabel(mainCase)}
              series={main}
              summaries={summaries}
              events={events}
              onShowShifts={() => showTab('shifts')}
            />
            <TrendPanel
              dataset={dataset}
              series={chartSeries}
              range={range}
              view={view}
              events={events}
              update={update}
              onOpen={open}
            />
          </>
        )}
        <section id="details" aria-label="Details" className="scroll-mt-28 rounded-xl border bg-surface">
          <Tabs value={view.tab} onValueChange={(tab) => update({ tab: tab as Tab })}>
            <TabsList aria-label="Details">
              <TabsTrigger value="shifts">Level shifts</TabsTrigger>
              <TabsTrigger value="commits">Commits</TabsTrigger>
              <TabsTrigger value="compare">Compare</TabsTrigger>
              <TabsTrigger value="cases">All modes</TabsTrigger>
              <TabsTrigger value="runners">Runners</TabsTrigger>
            </TabsList>
            <TabsContent value="shifts">
              <ShiftsTab dataset={dataset} events={events} total={allEvents.length} onZoom={zoom} onOpen={open} />
            </TabsContent>
            <TabsContent value="commits">
              <CommitsTab dataset={dataset} series={main} range={range} onOpen={open} />
            </TabsContent>
            <TabsContent value="compare">
              <CompareTab
                dataset={dataset}
                series={all}
                range={range}
                previous={previous}
                view={view}
                update={update}
              />
            </TabsContent>
            <TabsContent value="cases">
              <CasesTab series={all} range={range} previous={previous} update={update} />
            </TabsContent>
            <TabsContent value="runners">
              <RunnersTab
                series={everyRunner.filter((s) => main.some((m) => m.info.id === s.info.id))}
                range={range}
                update={update}
                onOpen={open}
              />
            </TabsContent>
          </Tabs>
        </section>
        <footer className="max-w-[80ch] text-[13px] leading-relaxed text-muted-foreground">
          {view.metric === 'memory'
            ? 'Each result is the median peak resident set size (RSS) of the runs that recorded it. It includes worker threads. Only Node.js runs record memory.'
            : 'Each result is the median time to pack the Repomix repository itself, so growth of the repository also shows up as time.'}{' '}
          Default (cold) runs 10 times with the token cache disabled. Other modes run 20 times, or 30 on macOS.
        </footer>
      </main>
      <CommitSheet dataset={dataset} series={everyRunner} entry={selected} update={update} />
    </>
  );
};
