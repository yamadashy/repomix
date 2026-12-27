import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

const control = 'h-9 rounded-md border border-input bg-surface px-2.5 text-sm placeholder:text-muted-foreground';

export const Input = ({ className, ...props }: ComponentProps<'input'>) => (
  <input className={cn(control, 'min-w-0', className)} {...props} />
);

/** Native select: it gets the platform picker on phones and needs no extra code. */
export const Select = ({ className, ...props }: ComponentProps<'select'>) => (
  <select className={cn(control, 'max-w-full pr-1', className)} {...props} />
);
