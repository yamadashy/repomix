// Count one continuous second in the viewport while the tab is visible.
export function observeSponsorCard(card: HTMLElement, onView: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let inView = false;
  let stopped = false;

  function stop() {
    stopped = true;
    clearTimeout(timer);
    observer.disconnect();
    document.removeEventListener('visibilitychange', updateTimer);
  }

  function updateTimer() {
    clearTimeout(timer);
    if (!stopped && inView && !document.hidden) {
      timer = setTimeout(() => {
        stop();
        onView();
      }, 1000);
    }
  }

  // Touching the viewport edge counts as intersecting even with no visible area.
  const threshold = Number.EPSILON;
  const observer = new IntersectionObserver(
    (entries) => {
      inView = entries[entries.length - 1].intersectionRatio >= threshold;
      updateTimer();
    },
    { threshold },
  );
  observer.observe(card);
  document.addEventListener('visibilitychange', updateTimer);
  return stop;
}
