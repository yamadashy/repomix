import { type KeyboardEvent, useId, useMemo, useState } from 'react';
import { Area, CartesianGrid, ComposedChart, Line, ReferenceLine, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { useMetric } from '@/hooks/useMetric';
import { buildChartModel, type ChartRow, type ChartSeries, commitTicks, timeTicks } from '@/lib/chartModel';
import { formatChange, formatDate, shortSha } from '@/lib/format';
import type { TimeRange } from '@/lib/period';
import { caseDash, caseLabel, osColor } from '@/lib/series';
import type { ShiftEvent } from '@/lib/shifts';
import type { Dataset } from '@/lib/types';
import type { ViewState } from '@/lib/viewState';
import { getHover, setHover } from './hover';
import { InteractionLayer } from './InteractionLayer';
import { MarkersLayer } from './MarkersLayer';
import { PointsLayer } from './PointsLayer';

interface Props {
  dataset: Dataset;
  series: ChartSeries[];
  range: TimeRange;
  view: ViewState;
  events: ShiftEvent[];
  height: number;
  label: string;
  onSelectRange: (fromIndex: number, toIndex: number) => void;
  onOpen: (index: number) => void;
}

const TICK_SPACING = 62;
const tickStyle = { fontSize: 12, fill: 'var(--muted-foreground)' };

export const TrendChart = ({ dataset, series, range, view, events, height, label, onSelectRange, onOpen }: Props) => {
  const { format } = useMetric();
  const panel = useId();
  const [overlay, setOverlay] = useState<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(0);
  const [spoken, setSpoken] = useState('');
  const { relative, zeroBased, clip, band, points, byCommit, markers } = view;

  const model = useMemo(
    () => buildChartModel(dataset, series, range, { relative, zeroBased, clip, band, points, byCommit }),
    [dataset, series, range, relative, zeroBased, clip, band, points, byCommit],
  );
  const colors = useMemo(
    () => Object.fromEntries(series.map((s) => [s.data.info.id, osColor(s.data.info.os)])),
    [series],
  );
  const maxTicks = Math.max(2, Math.floor((width - 60) / TICK_SPACING));
  const xTicks = byCommit ? commitTicks(model.rows, dataset, maxTicks) : timeTicks(...model.xDomain, maxTicks);
  const xLabels = new Map(xTicks.map((t) => [t.value, t.label]));

  const onKeyDown = (event: KeyboardEvent) => {
    const { rows } = model;
    if (rows.length === 0) return;
    const at = rows.findIndex((r) => r.index === getHover()?.index);
    const jump = event.shiftKey ? 10 : 1;
    const target = {
      ArrowLeft: at === -1 ? rows.length - 1 : Math.max(0, at - jump),
      ArrowRight: at === -1 ? 0 : Math.min(rows.length - 1, at + jump),
      Home: 0,
      End: rows.length - 1,
    }[event.key];
    if (target !== undefined) {
      event.preventDefault();
      const { index } = rows[target];
      setHover({ index, panel });
      const entry = dataset.entries[index];
      const values = series.flatMap(({ data }) => {
        const point = data.points.find((p) => p.index === index);
        return point ? [`${data.info.os} ${caseLabel(data.info)} ${format(point.m.value)}`] : [];
      });
      setSpoken(`${formatDate(entry.date)}, ${shortSha(entry.sha)}: ${values.join(', ')}`);
    } else if (event.key === 'Enter' && at !== -1) {
      event.preventDefault();
      onOpen(rows[at].index);
    } else if (event.key === 'Escape') {
      setHover(null);
    }
  };

  return (
    <div
      role="application"
      // biome-ignore lint/a11y/noNoninteractiveTabindex: arrow keys move the cursor along the chart
      tabIndex={0}
      aria-label={`${label}. Use the arrow keys to read commits and Enter to open one.`}
      className="relative select-none rounded-md"
      onKeyDown={onKeyDown}
      onBlur={() => setHover(null)}
    >
      <ResponsiveContainer width="100%" height={height} onResize={setWidth}>
        <ComposedChart
          data={model.rows}
          margin={{ top: markers ? 40 : 10, right: 16, bottom: 0, left: 0 }}
          accessibilityLayer={false}
        >
          <CartesianGrid vertical={false} stroke="var(--grid)" />
          <XAxis
            type="number"
            dataKey="x"
            domain={model.xDomain}
            allowDataOverflow
            ticks={xTicks.map((t) => t.value)}
            interval={0}
            tickFormatter={(value: number) => xLabels.get(value) ?? ''}
            tick={tickStyle}
            tickLine={false}
            axisLine={{ stroke: 'var(--axis)' }}
            height={28}
          />
          <YAxis
            type="number"
            domain={model.yDomain}
            allowDataOverflow
            ticks={model.yTicks}
            interval={0}
            tickFormatter={(value: number) =>
              relative ? formatChange(1 + value / 100) : value.toLocaleString('en-US')
            }
            tick={tickStyle}
            tickLine={false}
            axisLine={false}
            width={48}
          />
          {relative && <ReferenceLine y={0} stroke="var(--muted-foreground)" strokeDasharray="6 4" strokeWidth={1.5} />}
          {/* With a single row Recharts draws the band's upper quartile as a second result. */}
          {band &&
            model.rows.length > 1 &&
            series.map(({ data: { info } }) => (
              <Area
                key={info.id}
                dataKey={(row: ChartRow) => row.band[info.id]}
                stroke="none"
                fill={colors[info.id]}
                fillOpacity={0.12}
                connectNulls
                isAnimationActive={false}
                activeDot={false}
              />
            ))}
          {points && <PointsLayer model={model} colors={colors} clip={clip} />}
          {series.map(({ data: { info } }, i) => (
            <Line
              key={info.id}
              dataKey={(row: ChartRow) => row.median[info.id]}
              stroke={colors[info.id]}
              strokeWidth={2.25}
              strokeDasharray={caseDash(info.caseId) === '0' ? undefined : caseDash(info.caseId)}
              strokeLinejoin="round"
              dot={model.series[i].points.length === 1 ? { r: 5, fill: colors[info.id], stroke: 'none' } : false}
              activeDot={false}
              connectNulls
              isAnimationActive={false}
            />
          ))}
          {markers && <MarkersLayer dataset={dataset} model={model} events={events} releases />}
          <InteractionLayer
            dataset={dataset}
            model={model}
            series={series}
            colors={colors}
            panel={panel}
            overlay={overlay}
            onSelectRange={onSelectRange}
            onOpen={onOpen}
          />
        </ComposedChart>
      </ResponsiveContainer>
      <div ref={setOverlay} className="pointer-events-none absolute inset-0" />
      <p aria-live="polite" className="sr-only">
        {spoken}
      </p>
      {model.hidden > 0 && (
        <p className="mt-1 text-[13px] text-muted-foreground">
          {model.hidden === 1 ? '1 result is' : `${model.hidden} results are`} above the axis, marked with a triangle.
        </p>
      )}
    </div>
  );
};
