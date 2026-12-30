import { RotateCcw, Settings2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { useMetric } from '@/hooks/useMetric';
import type { UpdateView } from '@/hooks/useViewState';
import type { ChartSeries } from '@/lib/chartModel';
import { inRange, type TimeRange } from '@/lib/period';
import { caseLabel } from '@/lib/series';
import type { ShiftEvent } from '@/lib/shifts';
import type { Dataset, SeriesInfo } from '@/lib/types';
import { DEFAULT_VIEW, type Layout, type ViewState, WINDOWS } from '@/lib/viewState';
import { LineKey } from './chart/LineKey';
import { TrendChart } from './chart/TrendChart';
import { Button } from './ui/button';
import { Select } from './ui/field';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Switch } from './ui/switch';
import { ToggleGroup, ToggleGroupItem } from './ui/toggle-group';

interface Props {
  dataset: Dataset;
  series: ChartSeries[];
  range: TimeRange;
  view: ViewState;
  events: ShiftEvent[];
  update: UpdateView;
  onOpen: (index: number) => void;
}

const NO_EVENTS: ShiftEvent[] = [];
const LAYOUT_LABELS: Record<Layout, string> = { overlay: 'Together', os: 'By system', case: 'By mode' };

const Option = ({ label, children }: { label: string; children: ReactNode }) => (
  // biome-ignore lint/a11y/noLabelWithoutControl: the control is passed as children
  <label className="flex min-h-8 items-center justify-between gap-3">
    <span>{label}</span>
    {children}
  </label>
);

const DisplayOptions = ({ view, update }: { view: ViewState; update: UpdateView }) => {
  const flag = (key: 'clip' | 'zeroBased' | 'band' | 'points' | 'markers' | 'byCommit', label: string) => (
    <Option label={label}>
      <Switch checked={view[key]} onCheckedChange={(checked) => update({ [key]: checked })} />
    </Option>
  );
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button>
          <Settings2 aria-hidden="true" />
          Display
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="grid gap-1.5">
        {flag('points', 'Single results')}
        {flag('band', 'Q1 to Q3 of the runs')}
        {flag('markers', 'Shifts and releases')}
        {flag('clip', 'Clip outliers')}
        {flag('zeroBased', 'Start the axis at zero')}
        {flag('byCommit', 'Space commits evenly')}
        <Option label="Trend line">
          <Select
            value={view.window}
            onChange={(event) => update({ window: Number(event.target.value) })}
            className="h-8"
          >
            {WINDOWS.map((size) => (
              <option key={size} value={size}>
                {size} commits
              </option>
            ))}
          </Select>
        </Option>
      </PopoverContent>
    </Popover>
  );
};

const groupSeries = (
  series: ChartSeries[],
  layout: Layout,
): { key: string; title: string | null; series: ChartSeries[] }[] => {
  if (layout === 'overlay') return [{ key: 'all', title: null, series }];
  const groups = new Map<string, ChartSeries[]>();
  for (const s of series) {
    const key = layout === 'os' ? s.data.info.os : caseLabel(s.data.info);
    groups.set(key, [...(groups.get(key) ?? []), s]);
  }
  return [...groups].map(([key, list]) => ({ key, title: key, series: list }));
};

/** Panels already name the system or the mode, so the legend lists only the other one. */
const legend = (series: ChartSeries[], layout: Layout) => {
  const infos = series.map((s) => s.data.info);
  const several = new Set(infos.map((i) => i.caseId)).size > 1;
  const label = (info: SeriesInfo) => {
    if (layout === 'case' || !several) return info.os;
    return layout === 'os' ? caseLabel(info) : `${info.os}, ${caseLabel(info)}`;
  };
  return [...new Map(infos.map((info) => [label(info), { info, label: label(info) }])).values()];
};

export const TrendPanel = ({ dataset, series, range, view, events, update, onOpen }: Props) => {
  const { unit, title, memory } = useMetric();
  const groups = groupSeries(series, view.layout);
  const eventCase = events[0]?.shifts[0]?.info.caseId;
  const commits = new Set(series.flatMap(({ data }) => inRange(data.points, range).map((p) => p.index))).size;
  const zoomed = view.period.kind === 'range';

  const onSelectRange = (from: number, to: number) => {
    // Half a minute of slack, because the URL stores whole minutes.
    const slack = 30_000;
    update({
      period: { kind: 'range', from: dataset.entries[from].date - slack, to: dataset.entries[to].date + slack },
    });
  };

  return (
    <section aria-label="Trend" className="rounded-xl border bg-surface p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="mr-auto min-w-52">
          <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
          <p className="text-[13px] text-muted-foreground">
            {view.relative ? 'Change from the start of the period' : memory ? 'Mebibytes' : 'Milliseconds'},
            {memory ? ' lower is better.' : ' lower is faster.'}{' '}
            {commits === 1 ? 'Click a point for commit details.' : 'Drag to zoom, click a commit for details.'}
          </p>
        </div>
        {zoomed && (
          <Button onClick={() => update({ period: DEFAULT_VIEW.period })}>
            <RotateCcw aria-hidden="true" />
            Reset zoom
          </Button>
        )}
        <ToggleGroup
          type="single"
          aria-label="Unit"
          value={view.relative ? 'relative' : unit}
          onValueChange={(value: string) => value && update({ relative: value === 'relative' })}
        >
          <ToggleGroupItem value={unit}>{unit}</ToggleGroupItem>
          <ToggleGroupItem value="relative" aria-label="Percent change">
            %
          </ToggleGroupItem>
        </ToggleGroup>
        <ToggleGroup
          type="single"
          aria-label="Layout"
          value={view.layout}
          onValueChange={(value: string) => value && update({ layout: value as Layout })}
        >
          {(Object.keys(LAYOUT_LABELS) as Layout[]).map((layout) => (
            <ToggleGroupItem key={layout} value={layout}>
              {LAYOUT_LABELS[layout]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <DisplayOptions view={view} update={update} />
      </div>

      <ul className="mb-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px]">
        {legend(series, view.layout).map(({ info, label }) => (
          <li key={info.id} className="flex items-center gap-2">
            <LineKey info={info} />
            {label}
          </li>
        ))}
      </ul>

      <div className={groups.length > 1 ? 'grid gap-x-8 gap-y-6 xl:grid-cols-2' : undefined}>
        {groups.map((group) => (
          <div key={group.key} className="min-w-0">
            {group.title && <h3 className="mb-1 text-sm font-medium">{group.title}</h3>}
            <TrendChart
              dataset={dataset}
              series={group.series}
              range={range}
              view={view}
              // Shifts were found in one mode and say nothing about panels that only show another.
              events={group.series.some((s) => s.data.info.caseId === eventCase) ? events : NO_EVENTS}
              height={commits <= 2 ? 200 : groups.length > 1 ? 280 : 400}
              label={`${title}${group.title ? `, ${group.title}` : ''}`}
              onSelectRange={onSelectRange}
              onOpen={onOpen}
            />
          </div>
        ))}
      </div>
    </section>
  );
};
