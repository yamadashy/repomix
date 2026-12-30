import { ZoomIn } from 'lucide-react';
import { useMetric } from '@/hooks/useMetric';
import { formatChange, formatDate, joinWords, plural } from '@/lib/format';
import type { ShiftEvent } from '@/lib/shifts';
import type { Dataset } from '@/lib/types';
import { cn } from '@/lib/utils';
import { CommitLinks } from './CommitLink';
import { OsDot } from './chart/LineKey';
import { Button } from './ui/button';

interface Props {
  dataset: Dataset;
  events: ShiftEvent[];
  /** Shifts outside the period, so an empty list can say where to look. */
  total: number;
  onZoom: (from: number, to: number) => void;
  onOpen: (index: number) => void;
}

/** Says what the evidence supports. The data cannot prove a cause. */
const explain = (event: ShiftEvent): string => {
  const { shifts, observable, runtimeChanges } = event;
  const systems = joinWords(shifts.map((s) => s.info.os));
  const parts: string[] = [];
  if (runtimeChanges.length > 0) {
    parts.push(`CI moved to ${joinWords(runtimeChanges)} in this range, so the runtime may explain it.`);
  }
  if (shifts.length > 1) {
    parts.push(`${systems} moved together, which points to code or runtime rather than runner hardware.`);
  } else if (observable > 1) {
    parts.push(`Only ${systems} moved in this direction here. Different runner hardware is possible.`);
  }
  if (shifts.some((s) => s.cpuMix === 'changed')) parts.push('The mix of runner CPUs also changed here.');
  else if (shifts.every((s) => s.cpuMix === 'unknown')) parts.push('Runner CPUs were not recorded.');
  return parts.join(' ');
};

const CONTEXT = 12;

export const ShiftsTab = ({ dataset, events, total, onZoom, onOpen }: Props) => {
  const { format, decrease, increase } = useMetric();
  if (events.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No lasting level shift in this period.{' '}
        {total > 0
          ? `${plural(total, 'shift')} found in the whole history: choose All to see them.`
          : 'A shift needs at least 20 commits to show up.'}
      </p>
    );
  }
  return (
    <div className="space-y-6">
      <p className="max-w-[75ch] text-sm text-muted-foreground">
        These are estimates. A shift is a change of the typical level that lasted about 10 commits or longer, and the
        commit that caused it is somewhere in the listed range.
      </p>
      <ol className="divide-y">
        {[...events].reverse().map((event) => {
          const candidates = dataset.entries.slice(event.from, event.to + 1);
          return (
            <li
              key={event.id}
              className="grid gap-x-8 gap-y-3 py-5 first:pt-0 last:pb-0 grid-cols-1 lg:grid-cols-[11rem_minmax(0,1fr)_minmax(0,1.2fr)]"
            >
              <div>
                <p
                  className={cn(
                    'text-2xl font-semibold tracking-tight',
                    event.ratio < 1 ? 'text-faster' : 'text-slower',
                  )}
                >
                  {formatChange(event.ratio)}
                </p>
                <p className="text-sm">
                  {event.ratio < 1 ? decrease : increase} from {formatDate(dataset.entries[event.at].date)}
                </p>
                <Button
                  size="sm"
                  className="mt-2"
                  onClick={() =>
                    onZoom(Math.max(0, event.from - CONTEXT), Math.min(dataset.entries.length - 1, event.to + CONTEXT))
                  }
                >
                  <ZoomIn aria-hidden="true" />
                  Zoom in
                </Button>
              </div>
              <div className="min-w-0 space-y-2 text-sm">
                <ul className="space-y-1 tabular-nums">
                  {event.shifts.map((shift) => (
                    <li key={shift.info.id} className="flex flex-wrap items-center gap-x-2">
                      <OsDot os={shift.info.os} />
                      <span className="w-16">{shift.info.os}</span>
                      <span className="w-12 font-medium">{formatChange(shift.ratio)}</span>
                      <span className="text-muted-foreground">
                        {format(shift.before)} to {format(shift.after)}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="max-w-[60ch] leading-relaxed text-muted-foreground">{explain(event)}</p>
              </div>
              <details open={candidates.length <= 6} className="min-w-0 text-sm">
                <summary className="font-medium">{plural(candidates.length, 'candidate commit')}</summary>
                <ul className="mt-2 space-y-1.5">
                  {candidates.map((entry) => (
                    <li key={entry.sha} className="flex items-baseline justify-between gap-4">
                      <button
                        type="button"
                        className="min-w-0 truncate text-left hover:underline"
                        onClick={() => onOpen(entry.index)}
                      >
                        {entry.title}
                      </button>
                      <span className="shrink-0 text-[13px] text-muted-foreground">
                        <CommitLinks dataset={dataset} entry={entry} />
                      </span>
                    </li>
                  ))}
                </ul>
              </details>
            </li>
          );
        })}
      </ol>
    </div>
  );
};
