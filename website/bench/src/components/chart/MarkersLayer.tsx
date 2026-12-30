import { memo } from 'react';
import type { ChartModel } from '@/lib/chartModel';
import { formatChange } from '@/lib/format';
import type { ShiftEvent } from '@/lib/shifts';
import type { Dataset } from '@/lib/types';
import { usePlotScales } from './usePlotScales';

interface Props {
  dataset: Dataset;
  model: ChartModel;
  events: ShiftEvent[];
  releases: boolean;
}

const FLAG_WIDTH = 44;

/** Level shifts as flags on top, releases and Node.js bumps as small labels below them. */
export const MarkersLayer = memo(({ dataset, model, events, releases }: Props) => {
  const scales = usePlotScales(model);
  if (!scales) return null;
  const { x: scale, plot } = scales;
  const [min, max] = model.xDomain;
  const position = (value: number) => (value >= min && value <= max ? scale(value) : null);

  /** The release was tagged between two benchmark runs, so commit spacing uses the first run after it. */
  const atDate = (date: number) => {
    // Releases before memory tracking began have no position in its history.
    if (dataset.metric === 'memory' && date < dataset.entries[0].date) return null;
    const next = dataset.entries.find((e) => e.date >= date);
    return position(next && model.xOf(next.index) === next.index ? next.index : date);
  };
  const notes = releases
    ? [
        ...dataset.releases.map((r) => ({ key: `v${r.version}`, x: atDate(r.date) })),
        ...dataset.nodeBumps.map((b) => ({
          key: `Node ${b.version.replace(/\.\d+$/, '')}`,
          x: position(model.xOf(b.index)),
        })),
      ]
        .filter((n): n is { key: string; x: number } => n.x !== null)
        .sort((a, b) => a.x - b.x)
    : [];

  const shifts = events.flatMap((event) => {
    const x = position(model.xOf(event.at));
    return x === null ? [] : [{ event, x, tone: event.ratio < 1 ? 'var(--faster)' : 'var(--slower)' }];
  });

  let noteEnd = Number.NEGATIVE_INFINITY;
  let flagEnd = Number.NEGATIVE_INFINITY;
  return (
    <g pointerEvents="none">
      {shifts.map(({ event, x, tone }) => (
        <line key={event.id} x1={x} x2={x} y1={20} y2={plot.y + plot.height} stroke={tone} opacity={0.55} />
      ))}
      {notes.map((note) => {
        const width = note.key.length * 6.2;
        const start = Math.min(Math.max(note.x - width / 2, plot.x), plot.x + plot.width - width);
        const fits = start > noteEnd + 6;
        if (fits) noteEnd = start + width;
        return (
          <g key={note.key}>
            <line x1={note.x} x2={note.x} y1={plot.y - 5} y2={plot.y + 4} stroke="var(--muted-foreground)" />
            {fits && (
              // The outline keeps the text readable where a shift line runs through it.
              <text
                x={start}
                y={plot.y - 9}
                fontSize={11}
                fill="var(--muted-foreground)"
                stroke="var(--surface)"
                strokeWidth={4}
                paintOrder="stroke"
              >
                {note.key}
              </text>
            )}
          </g>
        );
      })}
      {shifts.map(({ event, x, tone }) => {
        const left = Math.min(Math.max(x - FLAG_WIDTH / 2, 0), plot.x + plot.width - FLAG_WIDTH);
        // Crowded flags keep their line. The list below the chart has every size.
        if (left < flagEnd) return null;
        flagEnd = left + FLAG_WIDTH;
        return (
          <g key={event.id}>
            <rect x={left} y={1} width={FLAG_WIDTH} height={19} rx={4} fill="var(--surface)" stroke={tone} />
            <text x={left + FLAG_WIDTH / 2} y={14.5} fontSize={12} fontWeight={600} textAnchor="middle" fill={tone}>
              {formatChange(event.ratio)}
            </text>
          </g>
        );
      })}
    </g>
  );
});
MarkersLayer.displayName = 'MarkersLayer';
