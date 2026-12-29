import { useMetric } from '@/hooks/useMetric';
import type { ChartSeries } from '@/lib/chartModel';
import { formatChange, formatDateTime, shortSha } from '@/lib/format';
import { caseLabel } from '@/lib/series';
import type { Dataset } from '@/lib/types';
import { LineKey } from './LineKey';

const WIDTH = 300;

interface Props {
  dataset: Dataset;
  series: ChartSeries[];
  index: number;
  left: number;
  right: number;
}

export const PointTooltip = ({ dataset, series, index, left, right }: Props) => {
  const { format } = useMetric();
  const entry = dataset.entries[index];
  const rows = series.flatMap(({ data }) => {
    const i = data.points.findIndex((p) => p.index === index);
    return i === -1 ? [] : [{ info: data.info, m: data.points[i].m, trend: data.median[i] }];
  });
  const several = new Set(series.map((s) => s.data.info.caseId)).size > 1;
  const flip = left + WIDTH + 16 > right;
  const position = flip ? Math.max(0, left - WIDTH - 12) : left + 12;

  return (
    <div
      className="absolute top-12 z-20 rounded-lg border bg-surface p-3 text-[13px] shadow-lg"
      style={{ left: position, width: `min(${WIDTH}px, 100%)` }}
    >
      <p className="line-clamp-2 font-medium leading-snug">{entry.title}</p>
      <p className="mt-0.5 text-muted-foreground">
        {shortSha(entry.sha)}, {formatDateTime(entry.date)}
      </p>
      <ul className="mt-2 space-y-1.5">
        {rows.map(({ info, m, trend }) => (
          <li key={info.id} className="grid grid-cols-[22px_1fr_auto] items-baseline gap-x-2">
            <span className="self-center">
              <LineKey info={info} />
            </span>
            <span className="truncate text-muted-foreground">
              {several ? `${info.os}, ${caseLabel(info)}` : info.os}
            </span>
            <span className="font-semibold tabular-nums">{format(m.value)}</span>
            <span className="col-start-2 col-end-4 text-xs text-muted-foreground max-sm:hidden">
              {formatChange(m.value / trend)} from the trend, {m.cpu ?? 'runner not recorded'}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};
