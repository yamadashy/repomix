import { memo } from 'react';
import type { ChartModel } from '@/lib/chartModel';
import { usePlotScales } from './usePlotScales';

/**
 * Raw results as one path per series: a zero-length segment with a round cap
 * draws a dot. That keeps 1,350 points at three DOM nodes instead of 1,350.
 */
export const PointsLayer = memo(
  ({ model, colors, clip }: { model: ChartModel; colors: Record<string, string>; clip: boolean }) => {
    const scales = usePlotScales(model);
    if (!scales) return null;
    const { x, y, plot } = scales;
    const [, top] = model.yDomain;

    return (
      <g pointerEvents="none">
        {model.series.map((series) => {
          const inside = series.points.filter((p) => p.y <= top);
          const above = clip ? series.points.filter((p) => p.y > top) : [];
          const dots = inside.map((p) => `M${x(p.x).toFixed(1)} ${y(p.y).toFixed(1)}h0`).join('');
          const arrows = above.map((p) => `M${(x(p.x) - 4).toFixed(1)} ${plot.y + 8}l4 -6l4 6z`).join('');
          const size = inside.length > 200 ? 4 : inside.length > 60 ? 5 : 7;
          return (
            <g key={series.id}>
              <path
                d={dots}
                stroke={colors[series.id]}
                strokeWidth={size}
                strokeLinecap="round"
                opacity={0.32}
                fill="none"
              />
              <path d={arrows} fill={colors[series.id]} />
            </g>
          );
        })}
      </g>
    );
  },
);
PointsLayer.displayName = 'PointsLayer';
