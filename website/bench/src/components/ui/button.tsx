import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/85',
        outline: 'border border-input bg-surface hover:bg-muted',
        ghost: 'hover:bg-muted',
        link: 'h-auto p-0 underline decoration-input underline-offset-4 hover:decoration-current',
      },
      size: { default: 'h-9 px-3', sm: 'h-8 px-2.5 text-[13px]', icon: 'size-9', inline: '' },
    },
    defaultVariants: { variant: 'outline', size: 'default' },
  },
);

export const Button = ({
  className,
  variant,
  size,
  ...props
}: ComponentProps<'button'> & VariantProps<typeof buttonVariants>) => (
  <button type="button" className={cn(buttonVariants({ variant, size }), className)} {...props} />
);
