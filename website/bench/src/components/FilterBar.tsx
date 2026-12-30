import { CalendarDays, SlidersHorizontal } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import type { UpdateView } from '@/hooks/useViewState';
import { formatDate, toDateInput } from '@/lib/format';
import { endOfDay, PRESETS, type TimeRange } from '@/lib/period';
import { modeLabel, runtimeLabel, sortModes, sortOs } from '@/lib/series';
import type { Dataset } from '@/lib/types';
import { cn } from '@/lib/utils';
import type { ViewState } from '@/lib/viewState';
import { OsDot } from './chart/LineKey';
import { Button } from './ui/button';
import { Input, Select } from './ui/field';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { ToggleGroup, ToggleGroupItem } from './ui/toggle-group';

interface Props {
  dataset: Dataset;
  cpus: string[];
  view: ViewState;
  range: TimeRange;
  update: UpdateView;
}

const parseLocalDay = (value: string) => new Date(`${value}T00:00:00`).getTime();

const DateRange = ({ dataset, view, range, update }: Omit<Props, 'cpus'>) => {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const custom = view.period.kind === 'range';
  const min = toDateInput(dataset.entries[0].date);
  const max = toDateInput(dataset.entries[dataset.entries.length - 1].date);

  const apply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const from = parseLocalDay(String(data.get('from')));
    const to = endOfDay(parseLocalDay(String(data.get('to'))));
    if (!(from < to)) {
      setError('The start must be on or before the end.');
      return;
    }
    setError('');
    update({ period: { kind: 'range', from, to } });
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button className={cn(custom && 'border-foreground')}>
          <CalendarDays aria-hidden="true" />
          {custom ? `${formatDate(range.from)} to ${formatDate(range.to)}` : 'Dates'}
        </Button>
      </PopoverTrigger>
      <PopoverContent>
        <form onSubmit={apply} className="grid gap-3">
          <label htmlFor="period-from" className="grid gap-1">
            <span className="text-muted-foreground">From</span>
            <Input
              type="date"
              id="period-from"
              name="from"
              required
              min={min}
              max={max}
              defaultValue={toDateInput(Math.max(range.from, dataset.entries[0].date))}
            />
          </label>
          <label htmlFor="period-to" className="grid gap-1">
            <span className="text-muted-foreground">To</span>
            <Input
              type="date"
              id="period-to"
              name="to"
              required
              min={min}
              max={max}
              defaultValue={toDateInput(range.to)}
            />
          </label>
          {error && (
            <p role="alert" className="text-slower">
              {error}
            </p>
          )}
          <Button type="submit" variant="default">
            Show these dates
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  );
};

export const FilterBar = ({ dataset, cpus, view, range, update }: Props) => {
  const [expanded, setExpanded] = useState(false);
  const systems = sortOs([...new Set(dataset.series.map((s) => s.os))]);
  const modes = sortModes([...new Set(dataset.series.map((s) => s.mode))]);
  const runtimes = (['node', 'bun'] as const).filter((r) => dataset.series.some((s) => s.runtime === r));
  const preset = view.period.kind === 'preset' ? String(view.period.days ?? 'all') : '';
  const selectedOs = view.os.length > 0 ? view.os : systems;

  return (
    <div className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-2 px-4 py-2.5 sm:px-6">
        <ToggleGroup
          type="single"
          aria-label="Period"
          value={preset}
          onValueChange={(value: string) => {
            if (value) update({ period: { kind: 'preset', days: value === 'all' ? null : Number(value) } });
          }}
        >
          {PRESETS.map((days) => (
            <ToggleGroupItem
              key={days ?? 'all'}
              value={String(days ?? 'all')}
              aria-label={days ? `Last ${days} days` : 'All results'}
            >
              {days ? `${days}d` : 'All'}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <DateRange dataset={dataset} view={view} range={range} update={update} />
        <Button className="md:hidden" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          <SlidersHorizontal aria-hidden="true" />
          Filters
        </Button>
        <div className={cn('w-full flex-wrap items-center gap-2 md:flex md:w-auto', expanded ? 'flex' : 'hidden')}>
          <ToggleGroup
            type="multiple"
            aria-label="Operating systems"
            value={selectedOs}
            // An empty selection would show nothing, so the last system stays on.
            onValueChange={(value: string[]) => {
              if (value.length > 0) update({ os: value.length === systems.length ? [] : sortOs(value) });
            }}
          >
            {systems.map((os) => (
              <ToggleGroupItem key={os} value={os} className="data-[state=off]:[&>span]:opacity-35">
                <OsDot os={os} />
                {os}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          {runtimes.length > 1 && (
            <ToggleGroup
              type="multiple"
              aria-label="Runtimes"
              value={view.runtimes}
              onValueChange={(value: string[]) =>
                value.length > 0 && update({ runtimes: runtimes.filter((r) => value.includes(r)) })
              }
            >
              {runtimes.map((runtime) => (
                <ToggleGroupItem key={runtime} value={runtime}>
                  {runtimeLabel(runtime)}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          )}
          {modes.length > 1 && (
            <ToggleGroup
              type="multiple"
              aria-label="Modes"
              value={view.modes}
              onValueChange={(value: string[]) => value.length > 0 && update({ modes: sortModes(value) })}
            >
              {modes.map((mode) => (
                <ToggleGroupItem key={mode} value={mode}>
                  {modeLabel(mode)}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          )}
          {cpus.length > 0 && (
            <Select
              aria-label="Runner CPU"
              value={view.cpu ?? ''}
              onChange={(event) => update({ cpu: event.target.value || null })}
              className={cn('w-44', view.cpu && 'border-foreground')}
            >
              <option value="">Any runner CPU</option>
              {cpus.map((cpu) => (
                <option key={cpu}>{cpu}</option>
              ))}
            </Select>
          )}
        </div>
      </div>
    </div>
  );
};
