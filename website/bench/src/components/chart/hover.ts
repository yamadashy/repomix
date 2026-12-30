import { useSyncExternalStore } from 'react';

export interface Hover {
  /** Entry index under the cursor. */
  index: number;
  /** The panel that shows the tooltip. The others only draw the crosshair. */
  panel: string;
}

let current: Hover | null = null;
const listeners = new Set<() => void>();

/**
 * Lives outside React state, so moving the pointer re-renders the crosshair
 * and the tooltip but never the lines, and panels share one cursor.
 */
export const setHover = (next: Hover | null) => {
  if (current?.index === next?.index && current?.panel === next?.panel) return;
  current = next;
  for (const listener of listeners) listener();
};

export const getHover = () => current;

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useHover = () => useSyncExternalStore(subscribe, getHover);
