import { caseDash, osColor } from '@/lib/series';
import type { SeriesInfo } from '@/lib/types';

/** A short sample of the line as it looks in the chart. */
export const LineKey = ({ info, width = 22 }: { info: Pick<SeriesInfo, 'os' | 'caseId'>; width?: number }) => (
  <svg width={width} height={8} aria-hidden="true" className="shrink-0">
    <line
      x1={1}
      x2={width - 1}
      y1={4}
      y2={4}
      stroke={osColor(info.os)}
      strokeWidth={2.5}
      strokeLinecap={caseDash(info.caseId) === '0' ? 'round' : 'butt'}
      strokeDasharray={caseDash(info.caseId) === '0' ? undefined : caseDash(info.caseId)}
    />
  </svg>
);

export const OsDot = ({ os }: { os: string }) => (
  <span
    aria-hidden="true"
    className="inline-block size-2.5 shrink-0 rounded-full"
    style={{ background: osColor(os) }}
  />
);
