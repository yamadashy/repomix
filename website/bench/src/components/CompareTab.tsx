import { useMemo, useState } from 'react';
import { useMetric } from '@/hooks/useMetric';
import type { UpdateView } from '@/hooks/useViewState';
import { type ComparisonRow, compareCommits, comparePeriods } from '@/lib/compare';
import { formatDate, formatDateTime, plural, shortSha, toDateInput } from '@/lib/format';
import { endOfDay, splitRange, type TimeRange } from '@/lib/period';
import { caseLabel } from '@/lib/series';
import type { Dataset, SeriesData } from '@/lib/types';
import { decodePeriod, encodePeriod, type ViewState } from '@/lib/viewState';
import { LineKey } from './chart/LineKey';
import { Delta } from './Delta';
import { Button } from './ui/button';
import { Input } from './ui/field';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Table, Td, Th } from './ui/table';
import { ToggleGroup, ToggleGroupItem } from './ui/toggle-group';

interface Props {
  dataset: Dataset;
  series: SeriesData[];
  range: TimeRange;
  previous: TimeRange | null;
  view: ViewState;
  update: UpdateView;
}

const CommitPicker = ({
  dataset,
  label,
  index,
  onPick,
}: {
  dataset: Dataset;
  label: string;
  index: number;
  onPick: (index: number) => void;
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const entry = dataset.entries[index];
  const matches = useMemo(() => {
    const word = query.trim().toLowerCase();
    return dataset.entries
      .filter((e) => `${e.title} ${e.sha} #${e.pr ?? ''}`.toLowerCase().includes(word))
      .slice(-40)
      .reverse();
  }, [dataset, query]);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button className="h-auto w-full min-w-0 justify-start gap-3 py-2 text-left">
          <span className="text-muted-foreground">{label}</span>
          <span className="min-w-0">
            <span className="block truncate">{entry.title}</span>
            <span className="block text-[13px] font-normal text-muted-foreground">
              {shortSha(entry.sha)}, {formatDateTime(entry.date)}
            </span>
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[min(26rem,calc(100vw-2rem))] p-2">
        <Input
          type="search"
          aria-label="Search commits"
          placeholder="Search title, hash or PR"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="w-full"
        />
        <ul className="mt-2 max-h-72 overflow-y-auto">
          {matches.map((e) => (
            <li key={e.sha}>
              <button
                type="button"
                className="w-full rounded-md px-2 py-1.5 text-left hover:bg-muted focus-visible:outline-offset-[-2px]"
                onClick={() => {
                  onPick(e.index);
                  setOpen(false);
                }}
              >
                <span className="block truncate">{e.title}</span>
                <span className="block text-[13px] text-muted-foreground">
                  {shortSha(e.sha)}, {formatDateTime(e.date)}
                </span>
              </button>
            </li>
          ))}
          {matches.length === 0 && <li className="px-2 py-3 text-muted-foreground">No commit matches.</li>}
        </ul>
      </PopoverContent>
    </Popover>
  );
};

const PeriodPicker = ({
  label,
  range,
  onChange,
}: {
  label: string;
  range: TimeRange;
  onChange: (range: TimeRange) => void;
}) => {
  const change = (key: 'from' | 'to', value: string) => {
    const day = new Date(`${value}T00:00:00`).getTime();
    if (!Number.isFinite(day)) return;
    const next = { ...range, [key]: key === 'from' ? day : endOfDay(day) };
    if (next.from < next.to) onChange(next);
  };
  return (
    <fieldset className="flex flex-wrap items-center gap-2 rounded-md border border-input px-3 py-2 text-sm">
      <legend className="sr-only">Period {label}</legend>
      <span className="mr-1 text-muted-foreground">{label}</span>
      <Input
        type="date"
        aria-label={`Period ${label} from`}
        value={toDateInput(range.from)}
        onChange={(e) => change('from', e.target.value)}
      />
      <span className="text-muted-foreground">to</span>
      <Input
        type="date"
        aria-label={`Period ${label} to`}
        value={toDateInput(range.to)}
        onChange={(e) => change('to', e.target.value)}
      />
      {/* The default periods start and end within a day, which the date fields cannot show. */}
      <span className="w-full text-[13px] text-muted-foreground">
        {formatDateTime(range.from)} to {formatDateTime(range.to)}
      </span>
    </fieldset>
  );
};

const HardwareCell = ({ row, commits }: { row: ComparisonRow; commits: boolean }) => {
  if (!commits) {
    return row.sameCpu ? (
      <Delta change={row.sameCpu} />
    ) : (
      <span className="text-muted-foreground">Not enough recorded runners</span>
    );
  }
  if (!row.cpuA || !row.cpuB) return <span className="text-muted-foreground">Not recorded for both</span>;
  if (row.cpuA === row.cpuB) return <span>Same: {row.cpuA}</span>;
  return (
    <span>
      Different: {row.cpuA}, then {row.cpuB}
    </span>
  );
};

const isPeriod = (value: string | null) => value?.includes('~') ?? false;

export const CompareTab = ({ dataset, series, range, previous, view, update }: Props) => {
  const { format } = useMetric();
  if (dataset.entries.length < 2) {
    return <p className="text-sm text-muted-foreground">A comparison needs at least two commits.</p>;
  }
  const last = dataset.entries.length - 1;
  const findCommit = (sha: string | null) => (sha ? dataset.entries.findIndex((e) => e.sha.startsWith(sha)) : -1);
  const indexA = findCommit(view.compareA);
  const indexB = findCommit(view.compareB);
  const commits = indexA !== -1 || indexB !== -1;

  const readPeriod = (value: string | null, fallback: TimeRange): TimeRange => {
    const period = isPeriod(value) ? decodePeriod(value) : null;
    return period?.kind === 'range' ? { from: period.from, to: period.to } : fallback;
  };
  // Without anything before the period, its first half is compared with its second half.
  const first = dataset.entries[0].date;
  const start = dataset.metric === 'memory' && first < range.to ? Math.max(range.from, first) : range.from;
  const [defaultA, defaultB] = previous ? [previous, range] : splitRange({ ...range, from: start });
  const periodA = readPeriod(view.compareA, defaultA);
  const periodB = readPeriod(view.compareB, defaultB);
  const a = indexA === -1 ? Math.max(0, last - 1) : indexA;
  const b = indexB === -1 ? last : indexB;

  const sha = (index: number) => dataset.entries[index].sha.slice(0, 10);
  const encode = (r: TimeRange) => encodePeriod({ kind: 'range', ...r });
  const rows = commits ? compareCommits(series, a, b) : comparePeriods(series, periodA, periodB);
  const visible = rows.filter((r) => r.a !== null || r.b !== null);
  // Most history has no runner information, and an empty column would only distract.
  const hardware = commits || visible.some((r) => r.sameCpu);

  return (
    <div className="space-y-5">
      <ToggleGroup
        type="single"
        aria-label="Compare"
        value={commits ? 'commits' : 'periods'}
        onValueChange={(value: string) => {
          if (value === 'commits') update({ compareA: sha(Math.max(0, last - 1)), compareB: sha(last) });
          else if (value === 'periods') update({ compareA: null, compareB: null });
        }}
      >
        <ToggleGroupItem value="periods">Two periods</ToggleGroupItem>
        <ToggleGroupItem value="commits">Two commits</ToggleGroupItem>
      </ToggleGroup>
      <div className="grid gap-3 lg:grid-cols-2">
        {commits ? (
          <>
            <CommitPicker
              dataset={dataset}
              label="A"
              index={a}
              onPick={(i) => update({ compareA: sha(i), compareB: sha(b) })}
            />
            <CommitPicker
              dataset={dataset}
              label="B"
              index={b}
              onPick={(i) => update({ compareA: sha(a), compareB: sha(i) })}
            />
          </>
        ) : (
          <>
            <PeriodPicker
              label="A"
              range={periodA}
              onChange={(r) => update({ compareA: encode(r), compareB: encode(periodB) })}
            />
            <PeriodPicker
              label="B"
              range={periodB}
              onChange={(r) => update({ compareA: encode(periodA), compareB: encode(r) })}
            />
          </>
        )}
      </div>
      {visible.length === 0 ? (
        <p className="text-sm text-muted-foreground">Neither side has results. Pick other dates.</p>
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Series</Th>
              <Th className="text-right">A</Th>
              <Th className="text-right">B</Th>
              <Th className="text-right">Change</Th>
              {hardware && <Th>{commits ? 'Runner CPU' : 'Change on the same CPUs'}</Th>}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={row.info.id}>
                <Td className="whitespace-nowrap">
                  <span className="inline-flex items-center gap-2">
                    <LineKey info={row.info} />
                    {row.info.os}, {caseLabel(row.info)}
                  </span>
                </Td>
                {([row.a, row.b] as const).map((value, i) => (
                  <Td key={i === 0 ? 'a' : 'b'} className="whitespace-nowrap text-right">
                    {value === null ? <span className="text-muted-foreground">No results</span> : format(value)}
                    {!commits && value !== null && (
                      <span className="block text-[13px] text-muted-foreground">
                        {plural(i === 0 ? row.countA : row.countB, 'commit')}
                      </span>
                    )}
                  </Td>
                ))}
                <Td className="text-right">{row.a !== null && row.b !== null && <Delta change={row.change} />}</Td>
                {hardware && (
                  <Td>
                    <HardwareCell row={row} commits={commits} />
                  </Td>
                )}
              </tr>
            ))}
          </tbody>
        </Table>
      )}
      <p className="max-w-[75ch] text-[13px] text-muted-foreground">
        {commits
          ? 'One commit is a single sample from one machine. A grey change is within the usual scatter of that series.'
          : `Medians of all commits in each period: ${formatDate(periodA.from)} to ${formatDate(periodA.to)}, and ${formatDate(periodB.from)} to ${formatDate(periodB.to)}.`}
      </p>
    </div>
  );
};
