import { ArrowDown, ArrowUp, Minus } from 'lucide-react';
import { useMetric } from '@/hooks/useMetric';
import { formatChange } from '@/lib/format';
import type { Change } from '@/lib/summary';
import { cn } from '@/lib/utils';

/** Signed change. Only a clear change gets a colour and an arrow. */
export const Delta = ({ change, className }: { change: Change | null; className?: string }) => {
  const { decrease, increase } = useMetric();
  if (!change) return <span className={cn('text-muted-foreground', className)}>Too few commits</span>;
  const Icon = !change.clear ? Minus : change.ratio < 1 ? ArrowDown : ArrowUp;
  const tone = !change.clear ? 'text-muted-foreground' : change.ratio < 1 ? 'text-faster' : 'text-slower';
  return (
    <span className={cn('inline-flex items-center gap-1 whitespace-nowrap font-medium tabular-nums', tone, className)}>
      <Icon className="size-3.5" aria-hidden="true" />
      {formatChange(change.ratio)}
      <span className="sr-only">{!change.clear ? 'no clear change' : change.ratio < 1 ? decrease : increase}</span>
    </span>
  );
};
