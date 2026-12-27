import { X } from 'lucide-react';
import { Dialog as Primitive } from 'radix-ui';
import { type ComponentProps, useRef } from 'react';
import { cn } from '@/lib/utils';

export const Sheet = Primitive.Root;
export const SheetTitle = Primitive.Title;
export const SheetDescription = Primitive.Description;

export const SheetContent = ({ className, children, ...props }: ComponentProps<typeof Primitive.Content>) => {
  // The sheet opens from the URL state and has no trigger, so Radix does not know where focus came from.
  const opener = useRef<Element | null>(null);
  return (
    <Primitive.Portal>
      <Primitive.Overlay className="fixed inset-0 z-40 bg-black/35 dark:bg-black/60" />
      <Primitive.Content
        className={cn(
          'fixed inset-y-0 right-0 z-50 flex w-full max-w-xl flex-col overflow-y-auto border-l bg-surface shadow-xl outline-none transition-transform duration-200 starting:translate-x-8',
          className,
        )}
        onOpenAutoFocus={() => {
          opener.current = document.activeElement;
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          // Comparing from the sheet switches the tab, which removes the opener.
          const target = opener.current?.isConnected
            ? opener.current
            : document.querySelector('[role="tab"][aria-selected="true"]');
          if (target instanceof HTMLElement || target instanceof SVGElement) target.focus();
        }}
        {...props}
      >
        {children}
        <Primitive.Close
          aria-label="Close"
          className="absolute top-4 right-4 inline-flex size-9 items-center justify-center rounded-md hover:bg-muted"
        >
          <X className="size-4" />
        </Primitive.Close>
      </Primitive.Content>
    </Primitive.Portal>
  );
};
