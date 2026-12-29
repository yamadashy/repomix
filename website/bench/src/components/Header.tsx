import { Check, Download, Link2, Monitor, Moon, Sun } from 'lucide-react';
import { useState } from 'react';
import type { Theme } from '@/hooks/useTheme';
import { formatDate, formatDateTime } from '@/lib/format';
import type { Dataset, Metric } from '@/lib/types';
import type { DatasetId } from '@/lib/viewState';
import { Button } from './ui/button';
import { Select } from './ui/field';
import { ToggleGroup, ToggleGroupItem } from './ui/toggle-group';

interface Props {
  dataset: Dataset | null;
  datasetId: DatasetId;
  metric: Metric;
  onMetric: (metric: Metric) => void;
  theme: Theme;
  onDataset: (id: DatasetId) => void;
  onTheme: (theme: Theme) => void;
  onExport: () => void;
}

const THEMES = {
  system: { icon: Monitor, next: 'light' },
  light: { icon: Sun, next: 'dark' },
  dark: { icon: Moon, next: 'system' },
} as const;

export const Header = ({ dataset, datasetId, metric, onMetric, theme, onDataset, onTheme, onExport }: Props) => {
  const [copied, setCopied] = useState<'yes' | 'failed' | null>(null);
  const ThemeIcon = THEMES[theme].icon;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied('yes');
    } catch {
      setCopied('failed');
    }
    setTimeout(() => setCopied(null), 2500);
  };

  return (
    <header className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-2 gap-y-3 px-4 pt-5 pb-3 sm:gap-x-4 sm:px-6">
      <div className="mr-auto">
        <h1 className="text-xl font-semibold tracking-tight">Repomix performance</h1>
        <p className="text-[13px] text-muted-foreground">
          {metric === 'memory' && dataset?.entries.length
            ? `Node.js peak RSS since ${formatDate(dataset.entries[0].date)}`
            : dataset?.entries.length
              ? `Last result ${formatDateTime(dataset.lastUpdate)}`
              : 'Measured on GitHub runners after every push'}
        </p>
      </div>
      <ToggleGroup
        type="single"
        aria-label="Metric"
        value={metric}
        onValueChange={(value) => {
          if (value === 'time' || value === 'memory') onMetric(value);
        }}
      >
        <ToggleGroupItem value="time">Time</ToggleGroupItem>
        <ToggleGroupItem value="memory">Memory</ToggleGroupItem>
      </ToggleGroup>
      <div className="flex flex-wrap items-center gap-2">
        <Select aria-label="Branch" value={datasetId} onChange={(event) => onDataset(event.target.value as DatasetId)}>
          <option value="main">main</option>
          <option value="auto-perf-tuning">perf/auto-perf-tuning</option>
        </Select>
        <Button onClick={copy}>
          {copied === 'yes' ? <Check aria-hidden="true" /> : <Link2 aria-hidden="true" />}
          <span aria-live="polite" className="max-sm:sr-only">
            {copied === 'yes' ? 'Copied' : copied === 'failed' ? 'Copy blocked' : 'Copy link'}
          </span>
        </Button>
        <Button onClick={onExport} disabled={!dataset?.entries.length}>
          <Download aria-hidden="true" />
          <span className="max-sm:sr-only">CSV</span>
        </Button>
        <Button
          size="icon"
          aria-label={`Theme: ${theme}. Switch to ${THEMES[theme].next}.`}
          title={`Theme: ${theme}`}
          onClick={() => onTheme(THEMES[theme].next)}
        >
          <ThemeIcon />
        </Button>
      </div>
    </header>
  );
};
