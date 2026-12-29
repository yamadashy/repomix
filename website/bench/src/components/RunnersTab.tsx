import { useMetric } from '@/hooks/useMetric';
import type { UpdateView } from '@/hooks/useViewState';
import { inRange, type TimeRange } from '@/lib/period';
import { breakDownByCpu } from '@/lib/runners';
import { osColor } from '@/lib/series';
import type { SeriesData } from '@/lib/types';
import { OsDot } from './chart/LineKey';
import { Button } from './ui/button';

interface Props {
  series: SeriesData[];
  range: TimeRange;
  update: UpdateView;
  onOpen: (index: number) => void;
}

export const RunnersTab = ({ series, range, update, onOpen }: Props) => {
  const { format, memory } = useMetric();
  const breakdowns = series.map((s) => breakDownByCpu(s.info, inRange(s.points, range)));
  if (breakdowns.every((b) => b.recorded === 0)) {
    return (
      <p className="text-sm text-muted-foreground">
        No commit in this period recorded its runner. Choose a period with newer commits.
      </p>
    );
  }
  const all = breakdowns.flatMap((b) => b.groups.flatMap((g) => g.points.map((p) => p.m.value)));
  const low = Math.min(...all) * 0.97;
  const high = Math.max(...all) * 1.02;
  const left = (value: number) => `${((value - low) / (high - low)) * 100}%`;

  return (
    <div className="space-y-8">
      <p className="max-w-[75ch] text-sm leading-relaxed text-muted-foreground">
        GitHub assigns a different machine to every run. Each dot is one commit, and the bar is the median for that CPU.
        Where the rows of a system sit far apart, a jump between two commits can be the machine and not the code.
      </p>
      {breakdowns.map(({ info, groups, recorded, total }) => (
        <div key={info.id}>
          <h3 className="flex flex-wrap items-center gap-x-2 text-sm font-semibold">
            <OsDot os={info.os} />
            {info.os}
            <span className="font-normal text-muted-foreground">
              {recorded} of {total} commits recorded a runner
              {groups.length > 1 &&
                (memory
                  ? `, highest median peak RSS is ${groups[groups.length - 1].ratio.toFixed(2)} times the lowest`
                  : `, slowest CPU takes ${groups[groups.length - 1].ratio.toFixed(2)} times as long as the fastest`)}
            </span>
          </h3>
          <ul className="mt-2">
            {groups.map((group) => (
              <li
                key={group.cpu}
                className="grid items-center gap-x-4 border-b py-2 last:border-0 sm:grid-cols-[14rem_1fr_9rem]"
              >
                <Button
                  variant="link"
                  size="inline"
                  className="justify-start"
                  title="Show only this CPU"
                  onClick={() => update({ cpu: group.cpu })}
                >
                  {group.cpu}
                </Button>
                <div className="relative mx-2 h-7">
                  <span className="absolute inset-x-0 top-1/2 h-px bg-border" />
                  {group.points.map((p) => (
                    <button
                      key={p.index}
                      type="button"
                      aria-label={`Open commit with ${format(p.m.value)}`}
                      onClick={() => onOpen(p.index)}
                      className="absolute top-1/2 flex size-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full"
                      style={{ left: left(p.m.value) }}
                    >
                      <span className="size-2.5 rounded-full opacity-60" style={{ background: osColor(info.os) }} />
                    </button>
                  ))}
                  <span
                    className="pointer-events-none absolute top-1/2 h-5 w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground"
                    style={{ left: left(group.median) }}
                  />
                </div>
                <p className="text-sm tabular-nums sm:text-right">
                  <span className="font-medium">{format(group.median)}</span>{' '}
                  <span className="text-muted-foreground">({group.points.length})</span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
};
