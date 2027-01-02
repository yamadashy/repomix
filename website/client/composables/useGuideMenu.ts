import { nextTick, ref, watch } from 'vue';
import { getGuideMenuItemIndex, getGuideMenuPosition } from '../components/utils/guideMenu';

export function useGuideMenu() {
  const expanded = ref(false);
  const trigger = ref<HTMLButtonElement>();
  const menu = ref<HTMLElement>();
  const items = () => Array.from(menu.value?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);

  function position() {
    const anchor = trigger.value?.parentElement?.getBoundingClientRect();
    if (!anchor || !menu.value) return;
    if (anchor.bottom <= 0 || anchor.top >= window.innerHeight) {
      closeMenu();
      return;
    }
    const { top, left } = getGuideMenuPosition(anchor, menu.value.getBoundingClientRect(), {
      width: document.documentElement.clientWidth,
      height: window.innerHeight,
    });
    menu.value.style.top = `${top}px`;
    menu.value.style.left = `${left}px`;
  }

  async function openMenu(last = false) {
    expanded.value = true;
    await nextTick();
    position();
    items()
      .at(last ? -1 : 0)
      ?.focus();
  }

  function closeMenu() {
    expanded.value = false;
    trigger.value?.focus({ preventScroll: true });
  }

  function onOutsideClick(event: MouseEvent) {
    const path = event.composedPath();
    if (!trigger.value || !menu.value || path.includes(trigger.value) || path.includes(menu.value)) return;
    // Safari does not focus buttons on click, so check the click path itself.
    const clickedControl = path.some(
      (target) => target instanceof HTMLElement && (target.tabIndex >= 0 || target.isContentEditable),
    );
    if (clickedControl) {
      expanded.value = false;
    } else {
      closeMenu();
    }
  }

  function onMenuKey(event: KeyboardEvent) {
    const entries = items();
    const current = entries.indexOf(document.activeElement as HTMLElement);
    const next = getGuideMenuItemIndex(event.key, current, entries.length);
    if (next !== null) {
      entries[next]?.focus();
    } else if (event.key === ' ') {
      entries[current]?.click();
    } else if (event.key === 'Escape' || event.key === 'Tab') {
      closeMenu();
      if (event.key === 'Tab') return;
    } else {
      return;
    }
    event.preventDefault();
  }

  watch(expanded, (open, _, onCleanup) => {
    if (!open) return;
    const controller = new AbortController();
    const { signal } = controller;
    document.addEventListener('click', onOutsideClick, { capture: true, signal });
    window.addEventListener('resize', position, { signal });
    window.addEventListener('scroll', position, { signal, passive: true });
    onCleanup(() => controller.abort());
  });

  return { expanded, trigger, menu, openMenu, closeMenu, onMenuKey };
}
