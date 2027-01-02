export const getGuideMenuPosition = (
  anchor: { top: number; bottom: number; left: number; right: number },
  menu: { width: number; height: number },
  viewport: { width: number; height: number },
) => {
  const gap = 6;
  const edge = 12;
  // The split button sits at the left edge on phones and at the right on desktop.
  const left = anchor.right - menu.width;
  const below = anchor.bottom + gap;
  const above = anchor.top - menu.height - gap;
  return {
    left: Math.max(edge, Math.min(left < edge ? anchor.left : left, viewport.width - menu.width - edge)),
    top: below + menu.height <= viewport.height - edge ? below : Math.max(edge, above),
  };
};

export const getGuideMenuItemIndex = (key: string, current: number, count: number) => {
  if (count === 0) return null;
  switch (key) {
    case 'ArrowDown':
      return (current + 1) % count;
    case 'ArrowUp':
      return current <= 0 ? count - 1 : current - 1;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return null;
  }
};
