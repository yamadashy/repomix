import { type PointerEvent, useState } from 'react';
import { createPortal } from 'react-dom';
import type { ChartModel, ChartSeries } from '@/lib/chartModel';
import type { Dataset } from '@/lib/types';
import { getHover, setHover, useHover } from './hover';
import { PointTooltip } from './PointTooltip';
import { usePlotScales } from './usePlotScales';

interface Props {
  dataset: Dataset;
  model: ChartModel;
  series: ChartSeries[];
  colors: Record<string, string>;
  panel: string;
  /** HTML element over the chart that the tooltip is drawn into. */
  overlay: HTMLElement | null;
  onSelectRange: (fromIndex: number, toIndex: number) => void;
  onOpen: (index: number) => void;
}

const DRAG_THRESHOLD = 6;

const nearestRow = (model: ChartModel, value: number) => {
  let low = 0;
  let high = model.rows.length - 1;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (model.rows[middle].x < value) low = middle + 1;
    else high = middle;
  }
  const before = model.rows[low - 1];
  const after = model.rows[low];
  return before && value - before.x < after.x - value ? before : after;
};

export const InteractionLayer = ({ dataset, model, series, colors, panel, overlay, onSelectRange, onOpen }: Props) => {
  const scales = usePlotScales(model);
  const hover = useHover();
  const [drag, setDrag] = useState<{ start: number; end: number; touchedSame: boolean } | null>(null);
  if (!scales || model.rows.length === 0) return null;
  const { x, y, xValue, plot } = scales;

  const pointerX = (event: PointerEvent<SVGRectElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return Math.min(Math.max(event.clientX - box.left, 0), plot.width) + plot.x;
  };
  const rowAt = (px: number) => nearestRow(model, xValue(px));
  const dragging = drag !== null && Math.abs(drag.end - drag.start) > DRAG_THRESHOLD;

  const finish = (event: PointerEvent<SVGRectElement>) => {
    if (!drag) return;
    const end = pointerX(event);
    if (Math.abs(end - drag.start) > DRAG_THRESHOLD) {
      const from = rowAt(Math.min(drag.start, end)).index;
      const to = rowAt(Math.max(drag.start, end)).index;
      if (to > from) onSelectRange(from, to);
    } else if (event.pointerType === 'mouse' || drag.touchedSame) {
      // On touch the first tap shows the tooltip and a second tap opens the commit.
      onOpen(rowAt(end).index);
    }
    setDrag(null);
  };

  const row = hover ? model.rows.find((r) => r.index === hover.index) : undefined;
  const cursor = row ? x(row.x) : null;

  return (
    <g>
      {cursor !== null && row && !dragging && (
        <g pointerEvents="none">
          <line x1={cursor} x2={cursor} y1={plot.y} y2={plot.y + plot.height} stroke="var(--muted-foreground)" />
          {model.series.map((s) => {
            const point = s.points.find((p) => p.index === row.index);
            if (!point) return null;
            const cy = Math.max(y(point.y), plot.y + 5);
            return (
              <circle
                key={s.id}
                cx={cursor}
                cy={cy}
                r={5}
                fill={colors[s.id]}
                stroke="var(--surface)"
                strokeWidth={2}
              />
            );
          })}
        </g>
      )}
      {dragging && drag && (
        <rect
          x={Math.min(drag.start, drag.end)}
          width={Math.abs(drag.end - drag.start)}
          y={plot.y}
          height={plot.height}
          fill="var(--ring)"
          opacity={0.16}
        />
      )}
      <rect
        x={plot.x}
        y={plot.y}
        width={plot.width}
        height={plot.height}
        fill="transparent"
        className="cursor-crosshair touch-pan-y"
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          const start = pointerX(event);
          const index = rowAt(start).index;
          setDrag({ start, end: start, touchedSame: getHover()?.index === index && getHover()?.panel === panel });
          setHover({ index, panel });
        }}
        onPointerMove={(event) => {
          const px = pointerX(event);
          if (drag) setDrag({ ...drag, end: px });
          setHover({ index: rowAt(px).index, panel });
        }}
        onPointerUp={finish}
        onPointerCancel={() => setDrag(null)}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse' && !drag) setHover(null);
        }}
      />
      {overlay &&
        row &&
        cursor !== null &&
        hover?.panel === panel &&
        !dragging &&
        createPortal(
          <PointTooltip
            dataset={dataset}
            series={series}
            index={row.index}
            left={cursor}
            right={plot.x + plot.width}
          />,
          overlay,
        )}
    </g>
  );
};
