<script setup lang="ts">
import { onUnmounted, ref } from 'vue';
import { fetchGuideMarkdown } from './utils/guideMarkdown';

const props = defineProps<{ href: string }>();
const labels = { idle: 'Copy page', copying: 'Copying…', copied: 'Copied!', error: 'Copy failed' };
const state = ref<keyof typeof labels>('idle');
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
      const blob = fetchGuideMarkdown(props.href, controller.signal).then(
        (text) => new Blob([text], { type: 'text/plain' }),
      );
      await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })]);
    } else {
      await navigator.clipboard.writeText(await fetchGuideMarkdown(props.href, controller.signal));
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
  <div class="guide-markdown">
    <button
      type="button"
      :aria-disabled="state === 'copying'"
      aria-live="polite"
      title="Copy page as Markdown"
      @click="copyPage"
    >
      <span class="vp-icon" :class="{ copied: state === 'copied' }" aria-hidden="true" />
      {{ labels[state] }}
    </button>
    <a :href="href" target="_blank" rel="noopener nofollow">View as Markdown</a>
  </div>
</template>

<style scoped>
.guide-markdown {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 16px;
  margin-bottom: 16px;
  font-size: 14px;
  font-weight: 500;
}

button {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  gap: 6px;
  min-width: 120px;
  padding: 0 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  line-height: 34px;
  background: var(--vp-c-bg-soft);
}

.vp-icon {
  --icon: var(--vp-icon-copy);
}

.copied {
  --icon: var(--vp-icon-copied);
}

button:hover {
  border-color: var(--vp-c-brand-1);
}

a {
  line-height: 36px;
  color: var(--vp-c-text-2);
}

a:hover {
  color: var(--vp-c-text-1);
  text-decoration: underline;
}
</style>
