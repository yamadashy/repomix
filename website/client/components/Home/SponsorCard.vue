<script setup lang="ts">
import { useData, withBase } from 'vitepress';
import { computed, onUnmounted } from 'vue';
import { AnalyticsAction, AnalyticsCategory, trackEvent } from '../utils/analytics';
import { observeSponsorCard } from '../utils/observeSponsorCard';

const { localeIndex } = useData();
const sponsorUrl = computed(() => {
  const prefix = localeIndex.value === 'root' ? '' : `/${localeIndex.value}`;
  return withBase(`${prefix}/guide/sponsors#for-companies`);
});

let stopTracking: (() => void) | undefined;

// Start counting only after the CSS entrance delay has elapsed.
function observeCard(event: AnimationEvent) {
  stopTracking = observeSponsorCard(event.currentTarget as HTMLElement, () => {
    trackEvent({ category: AnalyticsCategory.SPONSOR, action: AnalyticsAction.SPONSOR_CARD_VIEW });
  });
}

onUnmounted(() => stopTracking?.());
</script>

<template>
  <a
    class="sponsor-card"
    :href="sponsorUrl"
    target="_blank"
    rel="noopener noreferrer"
    @animationstart.once="observeCard"
    @click="trackEvent({ category: AnalyticsCategory.SPONSOR, action: AnalyticsAction.SPONSOR_CARD_CLICK })"
  >
    <span class="card-content">
      <span class="eyebrow">This spot is open</span>
      <strong>Building a dev tool?<br />Show it here.</strong>
      <span class="description">Developers see this while their repo is being packed.</span>
      <span class="cta">See sponsor options <span aria-hidden="true">→</span></span>
    </span>
  </a>
</template>

<style scoped>
@property --sponsor-angle {
  syntax: '<angle>';
  initial-value: 0deg;
  inherits: false;
}

.sponsor-card {
  --ring: color-mix(in srgb, var(--vp-c-brand-1) 21%, var(--vp-c-bg));
  --glow: color-mix(in srgb, var(--vp-c-brand-1) 13%, transparent);
  --surface: var(--vp-c-bg);
  --eyebrow: var(--vp-c-brand-3);
  display: block;
  max-width: 400px;
  margin: 20px auto 0;
  padding: 2px;
  border-radius: 14px;
  color: var(--vp-c-text-1);
  text-decoration: none;
  line-height: 1.2;
  background: conic-gradient(from var(--sponsor-angle, 0deg), var(--ring) 58%, #fdba74 74%, var(--vp-c-brand-1) 86%, var(--ring));
  animation: appear 0.5s ease 0.4s both, turn 9s linear 0.4s infinite;
}

.dark .sponsor-card {
  --surface: var(--vp-c-bg-soft);
  --glow: color-mix(in srgb, var(--vp-c-brand-1) 20%, transparent);
  --eyebrow: #fb923c;
}

.sponsor-card:focus-visible {
  outline: 3px solid var(--vp-c-brand-1);
  outline-offset: 3px;
}

.card-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 221px;
  padding: 22px 18px;
  border-radius: 12px;
  background: radial-gradient(85% 75% at 50% 0%, var(--glow), transparent 75%), var(--surface);
}

.eyebrow {
  font-size: 12px;
  font-weight: 600;
  color: var(--eyebrow);
}

strong {
  margin-top: 8px;
  font-size: clamp(18px, 6.4vw, 25px);
  line-height: 1.22;
  font-weight: 750;
  letter-spacing: -0.015em;
}

.description {
  margin-top: 9px;
  font-size: 13.5px;
  line-height: 1.5;
  color: var(--vp-c-text-2);
  max-width: 300px;
  text-wrap: balance;
}

.cta {
  margin-top: 16px;
  padding: 8px 16px;
  border-radius: 99px;
  font-size: 14px;
  font-weight: 600;
  color: var(--vp-button-brand-text);
  background: var(--vp-button-brand-bg);
}

.sponsor-card:hover .cta {
  background: color-mix(in srgb, var(--vp-button-brand-bg) 80%, black);
}

@keyframes turn {
  to { --sponsor-angle: 360deg; }
}

@keyframes appear {
  from {
    visibility: hidden;
    opacity: 0;
    transform: translateY(6px);
  }
}

@keyframes reveal {
  from { visibility: hidden; }
}

@media (prefers-reduced-motion: reduce) {
  .sponsor-card {
    /* VitePress resets animation delays to -1ms in reduced motion mode. */
    animation: reveal 0s backwards;
    animation-delay: 0.4s !important;
  }
}
</style>
