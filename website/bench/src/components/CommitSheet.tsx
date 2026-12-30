import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMetric } from '@/hooks/useMetric';
import type { UpdateView } from '@/hooks/useViewState';
import { runExtent, stackRuns } from '@/lib/chartModel';
import { changeFromBefore } from '@/lib/compare';
import { formatChange, formatDateTime, formatRuntime, plural } from '@/lib/format';
import { caseLabel, osColor } from '@/lib/series';
import type { CommitEntry, Dataset, Measurement, SeriesData } from '@/lib/types';
import { CommitLinks } from './CommitLink';
import { OsDot } from './chart/LineKey';
import { Button } from './ui/button';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from './ui/sheet';

interface Props {
  dataset: Dataset;
  series: SeriesData[];
  entry: CommitEntry | null;
  update: UpdateView;
}

const WIDTH = 480;
const BINS = 48;
const DOT = 7;

/** Every run as a dot, stacked when close together, over the Q1 to Q3 range. */
const RunDistribution = ({ m, extent, os }: { m: Measurement; extent: [number, number]; os: string }) => {
  const { format } = useMetric();
  const [low, high] = extent;
  const x = (value: number) => 6 + ((Math.min(value, high) - low) / (high - low || 1)) * (WIDTH - 12);
  const dots = stackRuns(
    m.runs.map((r) => Math.min(r, high)),
    (high - low) / BINS || 1,
  );
  const height = (Math.max(0, ...dots.map((d) => d.level)) + 1) * DOT + 8;
  const clipped = m.runs.filter((r) => r > high).length;
  return (
    <>
      <svg
        viewBox={`0 0 ${WIDTH} ${height}`}
        className="mt-1 block w-full"
        role="img"
        aria-label={`${m.runs.length} runs from ${format(m.runs[0])} to ${format(m.runs[m.runs.length - 1])}`}
      >
        {m.q1 !== null && m.q3 !== null && (
          <rect
            x={x(m.q1)}
            width={Math.max(1, x(m.q3) - x(m.q1))}
            y={0}
            height={height}
            fill={osColor(os)}
            opacity={0.14}
            rx={2}
          />
        )}
        <line x1={0} x2={WIDTH} y1={height - 0.5} y2={height - 0.5} stroke="var(--axis)" />
        {dots.map((d, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: runs are sorted values without identity
          <circle key={i} cx={x(d.value)} cy={height - 5 - d.level * DOT} r={3} fill={osColor(os)} />
        ))}
        <line x1={x(m.value)} x2={x(m.value)} y1={0} y2={height} stroke="var(--foreground)" strokeWidth={2} />
      </svg>
      {clipped > 0 && (
        <p className="text-xs text-muted-foreground">
          {plural(clipped, 'run')} drawn at the right edge, up to {format(m.runs[m.runs.length - 1])}
        </p>
      )}
    </>
  );
};

export const CommitSheet = ({ dataset, series, entry, update }: Props) => {
  const { format } = useMetric();
  const close = () => update({ commit: null });
  const move = (step: number) => {
    const next = entry && dataset.entries[entry.index + step];
    if (next) update({ commit: next.sha.slice(0, 10) });
  };
  const measured = entry
    ? series.flatMap((s) => {
        const position = s.points.findIndex((p) => p.index === entry.index);
        return position === -1
          ? []
          : [{ info: s.info, m: s.points[position].m, change: changeFromBefore(s.points, position) }];
      })
    : [];
  const cases = [...new Map(measured.map((s) => [s.info.caseId, s.info])).values()];

  return (
    <Sheet open={entry !== null} onOpenChange={(open) => !open && close()}>
      <SheetContent>
        {entry && (
          <>
            <header className="space-y-3 border-b p-5 pr-16 sm:p-6 sm:pr-16">
              <SheetTitle className="text-lg leading-snug font-semibold text-balance break-words">
                {entry.title}
              </SheetTitle>
              <SheetDescription asChild>
                <p className="flex flex-wrap gap-x-3 text-sm text-muted-foreground">
                  <span>{formatDateTime(entry.date)}</span>
                  {entry.author && <span>{entry.author}</span>}
                  <CommitLinks dataset={dataset} entry={entry} />
                </p>
              </SheetDescription>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" disabled={entry.index === 0} onClick={() => move(-1)}>
                  <ChevronLeft aria-hidden="true" />
                  Older
                </Button>
                <Button size="sm" disabled={entry.index === dataset.entries.length - 1} onClick={() => move(1)}>
                  Newer
                  <ChevronRight aria-hidden="true" />
                </Button>
                <Button
                  size="sm"
                  disabled={entry.index === 0}
                  onClick={() =>
                    update({
                      commit: null,
                      tab: 'compare',
                      compareA: dataset.entries[entry.index - 1].sha.slice(0, 10),
                      compareB: entry.sha.slice(0, 10),
                    })
                  }
                >
                  Compare with the commit before
                </Button>
              </div>
            </header>
            <div className="space-y-8 p-5 sm:p-6">
              {cases.map((info) => {
                const rows = measured.filter((s) => s.info.caseId === info.caseId);
                const withRuns = rows.filter((r) => r.m.runs.length > 0);
                const extent = withRuns.length > 0 ? runExtent(withRuns.map((r) => r.m.runs)) : null;
                return (
                  <section key={info.caseId}>
                    <h3 className="mb-3 font-semibold">{caseLabel(info)}</h3>
                    <ul className="space-y-5">
                      {rows.map(({ info: { id, os }, m, change }) => (
                        <li key={id}>
                          <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
                            <span className="flex items-center gap-2">
                              <OsDot os={os} />
                              {os}
                            </span>
                            <span className="tabular-nums">
                              <span className="font-semibold">{format(m.value)}</span>
                              {change !== null && (
                                <span className="text-muted-foreground">
                                  {' '}
                                  {formatChange(change)} from up to 10 before
                                </span>
                              )}
                            </span>
                          </div>
                          {extent && m.runs.length > 0 && <RunDistribution m={m} extent={extent} os={os} />}
                          <p className="mt-1 text-[13px] text-muted-foreground">
                            {m.runs.length ? plural(m.runs.length, 'run') : 'Run count unavailable'}
                            {m.q1 !== null &&
                              m.q3 !== null &&
                              `, Q1 ${m.q1.toLocaleString('en-US')} to Q3 ${format(m.q3)}`}
                            . {m.cpu ? `${m.cpu}${m.cores ? `, ${m.cores} cores` : ''}.` : 'Runner not recorded.'}{' '}
                            {m.runtimeVersion ? `${formatRuntime(m.runtimeVersion)}.` : 'Runtime version not recorded.'}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
};
