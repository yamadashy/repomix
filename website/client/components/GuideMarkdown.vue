<script setup lang="ts">
import { ArrowUpRight, Check, ChevronDown, Clipboard, FileText } from 'lucide-vue-next';
import { useData, withBase } from 'vitepress';
import { computed, onUnmounted, ref } from 'vue';
import { guideMarkdownLabels } from '../.vitepress/config/guideMarkdownLabels';
import { resolvePageLocale } from '../.vitepress/config/pageUrl';
import { useGuideMenu } from '../composables/useGuideMenu';
import { fetchGuideMarkdown } from './utils/guideMarkdown';

const props = defineProps<{ href: string }>();
const href = withBase(props.href);
const { expanded, trigger, menu, openMenu, closeMenu, onMenuKey } = useGuideMenu();
const { page } = useData();
const labels = computed(() => guideMarkdownLabels[resolvePageLocale(page.value.relativePath).locale]);
const state = ref<keyof typeof labels.value.copy>('idle');
const controller = new AbortController();
let resetTimer: ReturnType<typeof setTimeout>;

onUnmounted(() => {
  controller.abort();
  clearTimeout(resetTimer);
});

const copyPage = async () => {
  if (state.value === 'copying') return;
  clearTimeout(resetTimer);
  state.value = 'copying';
  try {
    // Start the clipboard write during the click, before Safari loses user activation.
    if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
      const blob = fetchGuideMarkdown(href, controller.signal).then((text) => new Blob([text], { type: 'text/plain' }));
      await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })]);
    } else {
      await navigator.clipboard.writeText(await fetchGuideMarkdown(href, controller.signal));
    }
    state.value = 'copied';
    resetTimer = setTimeout(() => {
      state.value = 'idle';
    }, 2000);
  } catch {
    state.value = 'error';
  }
};
</script>

<template>
  <div class="guide-title">
    <slot />
    <div class="guide-markdown">
      <button
        type="button"
        class="copy"
        :aria-disabled="state === 'copying'"
        aria-live="polite"
        :title="labels.tooltip"
        @click="copyPage"
      >
        <span class="copy-label">
          <Check v-if="state === 'copied'" :size="16" aria-hidden="true" />
          <Clipboard v-else :size="16" aria-hidden="true" />
          {{ labels.copy[state] }}
        </span>
        <span v-for="(label, key) in labels.copy" :key="key" class="copy-size" aria-hidden="true">{{ label }}</span>
      </button>
      <button
        ref="trigger"
        type="button"
        class="toggle"
        :aria-label="labels.actions"
        aria-controls="guide-markdown-menu"
        aria-haspopup="menu"
        :aria-expanded="expanded"
        @click="expanded ? closeMenu() : openMenu()"
        @keydown.down.prevent="openMenu()"
        @keydown.up.prevent="openMenu(true)"
      >
        <ChevronDown :size="16" aria-hidden="true" />
      </button>
      <div
        v-show="expanded"
        id="guide-markdown-menu"
        ref="menu"
        role="menu"
        :aria-label="labels.actions"
        @mousedown.self.prevent
        @keydown="onMenuKey"
      >
        <button
          type="button"
          role="menuitem"
          tabindex="-1"
          :aria-disabled="state === 'copying'"
          :aria-label="labels.copy.idle"
          aria-describedby="guide-copy-description"
          @click="closeMenu(); copyPage()"
        >
          <Clipboard class="icon" aria-hidden="true" />
          <span>{{ labels.copy.idle }}<small id="guide-copy-description">{{ labels.copyDescription }}</small></span>
        </button>
        <a
          role="menuitem"
          tabindex="-1"
          :aria-label="labels.view"
          aria-describedby="guide-view-description"
          :href="href"
          target="_blank"
          rel="noopener nofollow"
          @click="closeMenu"
        >
          <FileText class="icon" aria-hidden="true" />
          <span>
            {{ labels.view }} <ArrowUpRight :size="14" aria-hidden="true" />
            <small id="guide-view-description">{{ labels.viewDescription }}</small>
          </span>
        </a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.guide-title {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px 20px;
}

.guide-title :slotted(h1) {
  overflow-wrap: anywhere;
}

@media (min-width: 640px) {
  .guide-title {
    flex-direction: row;
  }
}

.guide-markdown {
  flex: none;
  display: flex;
  font-size: 14px;
  font-weight: 500;
}

.copy,
.toggle {
  display: grid;
  place-items: center;
  font-weight: inherit;
  height: 40px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
}

.copy {
  min-width: 120px;
  padding: 0 10px;
  white-space: nowrap;
  border-radius: 8px 0 0 8px;
}

.copy-label {
  grid-area: 1 / 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

/* Reserve the widest state plus the icon and gap without moving the visible label. */
.copy-size {
  grid-area: 1 / 1;
  padding-inline-start: 22px;
  visibility: hidden;
}

.toggle {
  width: 40px;
  border-left: 0;
  border-radius: 0 8px 8px 0;
}

.toggle[aria-expanded="true"] svg {
  transform: rotate(180deg);
}

.copy:hover,
.toggle:hover,
.toggle[aria-expanded="true"],
[role="menuitem"]:hover,
[role="menuitem"]:focus-visible {
  background: var(--vp-c-default-soft);
}

[role="menu"] {
  position: fixed;
  z-index: calc(var(--vp-z-index-nav) + 1);
  width: min(308px, 100vw - 24px);
  max-height: calc(100dvh - 24px);
  overflow-y: auto;
  padding: 6px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-elv);
  box-shadow: var(--vp-shadow-3);
}

.guide-markdown [role="menuitem"] {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 10px;
  border-radius: 8px;
  color: var(--vp-c-text-1);
  font-weight: 600;
  text-decoration: none;
  text-align: left;
  line-height: 21px;
}

.icon {
  flex: none;
  width: 34px;
  height: 34px;
  padding: 7px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
}

span svg {
  display: inline-block;
  vertical-align: middle;
}

small {
  display: block;
  color: var(--vp-c-text-2);
  font-size: 13px;
  font-weight: 400;
}
</style>
