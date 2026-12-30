import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export const Table = ({ className, ...props }: ComponentProps<'table'>) => (
  <div className="relative -mx-4 overflow-x-auto px-4 sm:-mx-6 sm:px-6">
    <table className={cn('w-full border-collapse text-sm tabular-nums', className)} {...props} />
  </div>
);

export const Th = ({ className, ...props }: ComponentProps<'th'>) => (
  <th
    scope="col"
    className={cn(
      'h-9 whitespace-nowrap border-b px-3 text-left text-[13px] font-medium text-muted-foreground first:pl-0 last:pr-0',
      className,
    )}
    {...props}
  />
);

export const Td = ({ className, ...props }: ComponentProps<'td'>) => (
  <td className={cn('border-b px-3 py-2.5 align-top first:pl-0 last:pr-0', className)} {...props} />
);
