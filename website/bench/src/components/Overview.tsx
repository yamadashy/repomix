import { formatChange, formatDate, formatMs, joinWords, plural } from '@/lib/format';
import type { TimeRange } from '@/lib/period';
import { osColor } from '@/lib/series';
import type { ShiftEvent } from '@/lib/shifts';
import { commonStart, overallVerdict, type SeriesSummary } from '@/lib/summary';
import type { Dataset, SeriesData } from '@/lib/types';
import type { ViewState } from '@/lib/viewState';
import { Delta } from './Delta';
import { Sparkline } from './Sparkline';
import { Button } from './ui/button';

interface Props {
  dataset: Dataset;
  view: ViewState;
  range: TimeRange;
  caseName: string;
  series: SeriesData[];
  summaries: SeriesSummary[];
  events: ShiftEvent[];
  onShowShifts: () => void;
}

const headline = (summaries: SeriesSummary[], days: number | null, from: number | null) => {
  const verdict = overallVerdict(summaries);
  if (!verdict) return 'Too few results in this period to call a trend.';
  if (verdict.direction === 'unclear') {
    if (from === null) return "No clear change from each system's starting level.";
    return days ? `No clear change in the last ${days} days.` : `No clear change since ${formatDate(from)}.`;
  }
  const percent = Math.abs(Math.round((verdict.ratio - 1) * 100));
  const amount = verdict.direction === 'faster' ? `${percent}% less` : `${percent}% more`;
  if (from === null) return `Takes ${amount} time than each system's starting level.`;
  return `Takes ${amount} time than ${days ? `${days} days ago` : `on ${formatDate(from)}`}.`;
};

const SystemSummary = ({
  summary,
  series,
  range,
  dataset,
}: {
  summary: SeriesSummary;
  series: SeriesData;
  range: TimeRange;
  dataset: Dataset;
}) => {
  const { info, latest, level, best } = summary;
  return (
    <div className="grid content-start gap-3 p-4 sm:p-5" style={{ boxShadow: `inset 0 2px ${osColor(info.os)}` }}>
      <div>
        <h3 className="text-sm font-medium text-muted-foreground">{info.os}</h3>
        <p className="mt-0.5 text-2xl font-semibold tracking-tight">
          {level === null ? 'No results' : formatMs(level)}
        </p>
      </div>
      <Sparkline series={series} range={range} height={56} />
      <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 text-[13px]">
        <dt className="text-muted-foreground">Since start</dt>
        <dd className="text-right">
          <Delta change={summary.sinceStart} />
        </dd>
        {summary.sinceStartOnSameCpu && (
          <>
            <dt className="text-muted-foreground">On the same CPUs</dt>
            <dd className="text-right">
              <Delta change={summary.sinceStartOnSameCpu} />
            </dd>
          </>
        )}
        {summary.sincePrevious && (
          <>
            <dt className="text-muted-foreground">Previous period</dt>
            <dd className="text-right">
              <Delta change={summary.sincePrevious} />
            </dd>
          </>
        )}
        {latest && (
          <>
            <dt className="text-muted-foreground">Latest commit</dt>
            <dd className="text-right tabular-nums">{formatMs(latest.m.value)}</dd>
          </>
        )}
        {best && (
          <>
            <dt className="text-muted-foreground">Best</dt>
            <dd className="text-right tabular-nums" title={dataset.entries[best.index].title}>
              {formatMs(best.m.value)}
            </dd>
          </>
        )}
      </dl>
      {summary.points.length > 0 && summary.points.length < 20 && (
        <p className="text-[13px] text-muted-foreground">
          {plural(summary.points.length, 'commit')} since {formatDate(summary.points[0].date)}
        </p>
      )}
    </div>
  );
};

export const Overview = ({ dataset, view, range, caseName, series, summaries, events, onShowShifts }: Props) => {
  const from = commonStart(summaries, range);
  const days = view.period.kind === 'preset' ? view.period.days : null;
  const last = events.at(-1);
  const commits = new Set(summaries.flatMap((s) => s.points.map((p) => p.index))).size;

  return (
    <section
      aria-label="Summary"
      className="overflow-hidden rounded-xl border bg-surface lg:grid lg:grid-cols-[minmax(20rem,5fr)_9fr]"
    >
      <div className="flex flex-col justify-between gap-6 p-4 sm:p-6">
        <div>
          <p className="text-sm text-muted-foreground">Packing the Repomix repository, {caseName}</p>
          <h2 className="mt-2 text-balance text-3xl leading-[1.12] font-semibold tracking-[-0.022em] xl:text-4xl">
            {headline(summaries, from === range.from ? days : null, from)}
          </h2>
        </div>
        <div className="space-y-3 text-sm leading-relaxed">
          {last ? (
            <p>
              The last lasting shift was {formatChange(last.ratio)} around {formatDate(dataset.entries[last.at].date)},
              on {last.shifts.length} of {last.observable} systems.
              {last.runtimeChanges.length > 0 && ` CI moved to ${joinWords(last.runtimeChanges)} at the same time.`}{' '}
              <Button variant="link" size="inline" onClick={onShowShifts}>
                See level shifts
              </Button>
            </p>
          ) : (
            <p>No lasting level shift was found in this period.</p>
          )}
          <p className="text-[13px] text-muted-foreground">
            Levels are medians of up to 10 commits, over {plural(commits, 'commit')} in this period. A grey change is
            within the noise.
          </p>
        </div>
      </div>
      <div
        className="grid border-t max-sm:divide-y sm:grid-cols-[repeat(var(--n),minmax(0,1fr))] sm:divide-x lg:border-t-0 lg:border-l"
        style={{ '--n': summaries.length } as React.CSSProperties}
      >
        {summaries.map((summary, i) => (
          <SystemSummary key={summary.info.id} summary={summary} series={series[i]} range={range} dataset={dataset} />
        ))}
      </div>
    </section>
  );
};
