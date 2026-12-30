import { useMetric } from '@/hooks/useMetric';
import type { UpdateView } from '@/hooks/useViewState';
import type { TimeRange } from '@/lib/period';
import { caseLabel, runtimeLabel, sortOs } from '@/lib/series';
import { median } from '@/lib/stats';
import { type SeriesSummary, summarize } from '@/lib/summary';
import type { SeriesData } from '@/lib/types';
import { OsDot } from './chart/LineKey';
import { Delta } from './Delta';
import { Sparkline } from './Sparkline';
import { Button } from './ui/button';
import { Table, Td, Th } from './ui/table';

interface Props {
  series: SeriesData[];
  range: TimeRange;
  previous: TimeRange | null;
  update: UpdateView;
}

const bunRatio = (summary: SeriesSummary) => {
  const ratios = summary.points.map((p) => p.m.bunNodeRatio).filter((r) => r !== null);
  return ratios.length > 0 ? { value: median(ratios), low: Math.min(...ratios), high: Math.max(...ratios) } : null;
};

/** Every benchmark case next to each other, whatever the filters say. */
export const CasesTab = ({ series, range, previous, update }: Props) => {
  const { format } = useMetric();
  const systems = sortOs([...new Set(series.map((s) => s.info.os))]);
  const cases = [...new Map(series.map((s) => [s.info.caseId, s.info])).values()];
  const summaries = new Map(series.map((s) => [s.info.id, summarize(s, range, previous)]));
  const find = (caseId: string, os: string) => series.find((s) => s.info.caseId === caseId && s.info.os === os);
  const bunCases = cases.filter((c) =>
    series.some((s) => s.info.caseId === c.caseId && s.points.some((p) => p.m.bunNodeRatio !== null)),
  );

  return (
    <div className="space-y-10">
      <Table>
        <thead>
          <tr>
            <Th>Mode</Th>
            {systems.map((os) => (
              <Th key={os}>
                <span className="inline-flex items-center gap-1.5">
                  <OsDot os={os} />
                  {os}
                </span>
              </Th>
            ))}
          </tr>
        </thead>
        <tbody>
          {cases.map((info) => (
            <tr key={info.caseId}>
              <Td className="whitespace-nowrap">
                <Button
                  variant="link"
                  size="inline"
                  onClick={() => update({ modes: [info.mode], runtimes: [info.runtime] })}
                >
                  {caseLabel(info)}
                </Button>
                <span className="block text-[13px] text-muted-foreground">{runtimeLabel(info.runtime)}</span>
              </Td>
              {systems.map((os) => {
                const data = find(info.caseId, os);
                const summary = data && summaries.get(data.info.id);
                return (
                  <Td key={os} className="min-w-44">
                    {data && summary && summary.level !== null ? (
                      <div className="grid grid-cols-[auto_1fr] items-center gap-x-4">
                        <span className="font-medium">{format(summary.level)}</span>
                        <span className="row-span-2">
                          <Sparkline series={data} range={range} height={32} />
                        </span>
                        <Delta change={summary.sinceStart} className="text-[13px]" />
                      </div>
                    ) : (
                      <span className="text-muted-foreground">No results</span>
                    )}
                  </Td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </Table>

      {bunCases.length > 0 && (
        <div>
          <h3 className="font-semibold">Bun compared with Node.js</h3>
          <p className="mt-1 mb-3 max-w-[75ch] text-sm text-muted-foreground">
            Both runtimes ran on the same machine for each commit, so runner hardware cancels out. 0.80 means Bun needs
            80% of the time Node.js needs. Shown as the median with the lowest and highest commit.
          </p>
          <Table className="w-auto">
            <thead>
              <tr>
                <Th>Mode</Th>
                {systems.map((os) => (
                  <Th key={os}>{os}</Th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bunCases.map((info) => (
                <tr key={info.caseId}>
                  <Td>{caseLabel({ ...info, runtime: 'node' })}</Td>
                  {systems.map((os) => {
                    const data = find(info.caseId, os);
                    const summary = data && summaries.get(data.info.id);
                    const ratio = summary ? bunRatio(summary) : null;
                    return (
                      <Td key={os} className="pr-8">
                        {ratio ? (
                          <>
                            <span className="font-medium">{ratio.value.toFixed(2)}</span>{' '}
                            <span className="text-muted-foreground">
                              ({ratio.low.toFixed(2)} to {ratio.high.toFixed(2)})
                            </span>
                          </>
                        ) : (
                          <span className="text-muted-foreground">No results</span>
                        )}
                      </Td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      )}
    </div>
  );
};
