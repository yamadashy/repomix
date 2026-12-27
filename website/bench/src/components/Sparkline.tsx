import type { TimeRange } from '@/lib/period';
import { osColor } from '@/lib/series';
import type { SeriesData } from '@/lib/types';

const WIDTH = 200;

/** Rolling median over the period, without axes. */
export const Sparkline = ({
  series,
  range,
  height = 40,
}: {
  series: SeriesData;
  range: TimeRange;
  height?: number;
}) => {
  const points = series.points.flatMap((p, i) =>
    p.date >= range.from && p.date <= range.to ? [{ x: p.index, y: series.median[i] }] : [],
  );
  if (points.length < 2) return <div style={{ height }} />;
  const ys = points.map((p) => p.y);
  const low = Math.min(...ys);
  const high = Math.max(...ys);
  const start = points[0].x;
  const span = points[points.length - 1].x - start || 1;
  const path = points
    .map((p, i) => {
      const x = ((p.x - start) / span) * WIDTH;
      const y = height - 3 - ((p.y - low) / (high - low || 1)) * (height - 6);
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join('');
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${height}`}
      preserveAspectRatio="none"
      className="block w-full"
      style={{ height }}
      aria-hidden="true"
    >
      <path
        d={path}
        fill="none"
        stroke={osColor(series.info.os)}
        strokeWidth={2}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
};
