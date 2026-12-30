import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight } from 'lucide-react';
import { type ReactNode, useMemo, useState } from 'react';
import { useMetric } from '@/hooks/useMetric';
import { changeFromBefore } from '@/lib/compare';
import { formatChange, formatDateTime, plural } from '@/lib/format';
import type { TimeRange } from '@/lib/period';
import type { CommitEntry, Dataset, SeriesData } from '@/lib/types';
import { cn } from '@/lib/utils';
import { CommitLinks } from './CommitLink';
import { OsDot } from './chart/LineKey';
import { Button } from './ui/button';
import { Input } from './ui/field';
import { Table, Td, Th } from './ui/table';

interface Props {
  dataset: Dataset;
  series: SeriesData[];
  range: TimeRange;
  onOpen: (index: number) => void;
}

interface Sort {
  /** "date" or a series id. */
  key: string;
  by: 'value' | 'change';
  descending: boolean;
}

interface Cell {
  value: number;
  change: number | null;
}

const PAGE = 25;
/** Smaller differences are everyday noise on shared runners. */
const NOTABLE = 0.15;

const SortButton = ({
  active,
  descending,
  onSort,
  children,
}: {
  active: boolean;
  descending: boolean;
  onSort: () => void;
  children: ReactNode;
}) => {
  const Icon = descending ? ArrowDown : ArrowUp;
  return (
    <button
      type="button"
      className={cn('inline-flex items-center gap-1 hover:text-foreground', active && 'text-foreground')}
      onClick={onSort}
    >
      {children}
      {active && <Icon className="size-3.5" aria-label={descending ? 'sorted high to low' : 'sorted low to high'} />}
    </button>
  );
};

export const CommitsTab = ({ dataset, series, range, onOpen }: Props) => {
  const { format } = useMetric();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<Sort>({
    key: 'date',
    by: 'value',
    descending: true,
  });
  const [page, setPage] = useState(0);

  const rows = useMemo(() => {
    const cells = new Map<number, Record<string, Cell>>();
    for (const s of series) {
      s.points.forEach((p, i) => {
        const row = cells.get(p.index) ?? {};
        row[s.info.id] = { value: p.m.value, change: changeFromBefore(s.points, i) };
        cells.set(p.index, row);
      });
    }
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const matches = (e: CommitEntry) => {
      const haystack = `${e.title} ${e.sha} #${e.pr ?? ''} ${e.author}`.toLowerCase();
      return words.every((word) => haystack.includes(word));
    };
    const list = dataset.entries
      .filter((e) => e.date >= range.from && e.date <= range.to && cells.has(e.index) && matches(e))
      .map((entry) => ({ entry, cells: cells.get(entry.index) ?? {} }));
    const direction = sort.descending ? -1 : 1;
    return list.sort((a, b) => {
      if (sort.key === 'date') return (a.entry.date - b.entry.date) * direction;
      const x = a.cells[sort.key]?.[sort.by] ?? null;
      const y = b.cells[sort.key]?.[sort.by] ?? null;
      // Commits without a result stay at the end in both directions.
      if (x === null || y === null) return Number(x === null) - Number(y === null);
      return (x - y) * direction;
    });
  }, [dataset, series, range, query, sort]);

  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const current = Math.min(page, pages - 1);

  const sortBy = (key: string, by: Sort['by'] = 'value') => ({
    active: sort.key === key && sort.by === by,
    descending: sort.descending,
    onSort: () => {
      setSort({ key, by, descending: sort.key === key && sort.by === by ? !sort.descending : true });
      setPage(0);
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Input
          type="search"
          aria-label="Search commits"
          placeholder="Search title, hash, PR or author"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setPage(0);
          }}
          className="w-full sm:w-80"
        />
        <p className="text-sm text-muted-foreground">
          {plural(rows.length, 'commit')}. Changes compare with up to 10 commits before.
        </p>
      </div>
      {rows.length === 0 ? (
        <p className="py-6 text-sm text-muted-foreground">No commit matches. Try fewer words or a longer period.</p>
      ) : (
        <Table>
          <thead>
            <tr>
              <Th className="min-w-64">
                <SortButton {...sortBy('date')}>Commit</SortButton>
              </Th>
              {series.map(({ info }) => (
                <Th key={info.id} className="text-right">
                  <span className="inline-flex items-center gap-3">
                    <SortButton {...sortBy(info.id)}>
                      <OsDot os={info.os} />
                      {info.os}
                    </SortButton>
                    <SortButton {...sortBy(info.id, 'change')}>Change</SortButton>
                  </span>
                </Th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.slice(current * PAGE, (current + 1) * PAGE).map(({ entry, cells }) => (
              <tr key={entry.sha} className="hover:bg-muted/50">
                <Td className="max-w-md">
                  <button
                    type="button"
                    className="block max-w-full truncate text-left font-medium hover:underline"
                    onClick={() => onOpen(entry.index)}
                  >
                    {entry.title}
                  </button>
                  <span className="flex flex-wrap gap-x-3 text-[13px] text-muted-foreground">
                    {formatDateTime(entry.date)}
                    <CommitLinks dataset={dataset} entry={entry} />
                  </span>
                </Td>
                {series.map(({ info }) => {
                  const cell = cells[info.id];
                  const change = cell?.change ?? null;
                  const notable = change !== null && Math.abs(change - 1) >= NOTABLE;
                  return (
                    <Td key={info.id} className="whitespace-nowrap text-right">
                      {cell ? (
                        <>
                          <span className="inline-block">{format(cell.value)}</span>
                          <span
                            className={cn(
                              'inline-block w-16',
                              !notable ? 'text-muted-foreground' : change < 1 ? 'text-faster' : 'text-slower',
                            )}
                          >
                            {change === null ? '' : formatChange(change)}
                          </span>
                        </>
                      ) : (
                        <span className="text-muted-foreground">No result</span>
                      )}
                    </Td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </Table>
      )}
      {pages > 1 && (
        <nav aria-label="Pages" className="flex items-center gap-2 text-sm">
          <Button size="icon" aria-label="Previous page" disabled={current === 0} onClick={() => setPage(current - 1)}>
            <ChevronLeft />
          </Button>
          <span className="tabular-nums">
            Page {current + 1} of {pages}
          </span>
          <Button
            size="icon"
            aria-label="Next page"
            disabled={current === pages - 1}
            onClick={() => setPage(current + 1)}
          >
            <ChevronRight />
          </Button>
        </nav>
      )}
    </div>
  );
};
