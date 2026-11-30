<template>
  <section class="toy" :class="`toy--${kind}`" :aria-label="label">
    <header class="toy-head">
      <p v-if="what" class="toy-what">{{ what }}</p>
      <p class="toy-demo">{{ demo }}</p>
    </header>
    <div class="toy-stage">
      <slot />
    </div>
    <footer class="toy-foot">
      <p class="toy-feedback" :class="tone ? `is-${tone}` : ''" role="status" aria-live="polite">{{ feedback }}</p>
      <div class="toy-stats"><slot name="stats" /></div>
      <div class="toy-controls"><slot name="controls" /></div>
    </footer>
  </section>
</template>

<script setup lang="ts">
/** Shared frame for the P3 toys: what it demonstrates, the demo-values tag, a live feedback line, controls. */
defineProps<{
  kind: string
  label: string
  what: string
  demo: string
  feedback: string
  tone?: 'ok' | 'bad' | ''
}>()
</script>

<style scoped>
.toy {
  position: relative;
  margin-top: 18px;
  border: 2px solid var(--accent);
  border-radius: var(--radius);
  background: color-mix(in srgb, var(--surface) 92%, transparent);
}
.toy:focus-within { box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 35%, transparent); }
.toy-head { padding: 14px 16px 10px; display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 6px 16px; align-items: start; }
.toy-what { font-size: 0.98rem !important; line-height: 1.55 !important; }
.toy-demo {
  padding: 1px 6px;
  color: var(--muted);
  border: 1px dashed currentColor;
  font-size: 0.74rem !important;
  line-height: 1.5 !important;
  white-space: nowrap;
}
.toy-stage { position: relative; padding: 0 16px; }
.toy-foot { padding: 12px 16px 16px; display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 10px 16px; align-items: center; }
.toy-feedback { min-height: 1.6em; font-weight: 700; font-size: 1rem !important; line-height: 1.5 !important; }
.toy-feedback.is-ok { color: var(--accent); }
.toy-feedback.is-bad { color: var(--toy-bad, #ff8a73); }
.toy-stats { grid-column: 1; display: flex; flex-wrap: wrap; gap: 4px 16px; color: var(--muted); font-family: "Chakra Petch", "Noto Sans SC", sans-serif; font-size: 0.88rem; font-variant-numeric: tabular-nums; }
.toy-stats:empty { display: none; }
.toy-controls { grid-column: 2; grid-row: 1 / span 2; display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 10px; }

@media (max-width: 620px) {
  .toy-head { grid-template-columns: minmax(0, 1fr); }
  .toy-demo { justify-self: start; }
  .toy-foot { grid-template-columns: minmax(0, 1fr); }
  .toy-controls { grid-column: 1; grid-row: auto; justify-content: stretch; }
  .toy-controls > :deep(*) { flex: 1 1 auto; }
}
</style>

<style>
/* Unscoped so every toy's own markup shares it (the page's `p` reset is scoped to the page). */
.toy p { margin: 0; }
.toy { font-variant-numeric: lining-nums; }
.toy .toy-btn {
  min-height: 44px;
  padding: 0 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: var(--text);
  border: 1px solid var(--accent);
  border-radius: var(--radius);
  background: transparent;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
  touch-action: manipulation;
  user-select: none;
}
.toy .toy-btn:hover:not(:disabled) { color: var(--on-accent); background: var(--accent); }
.toy .toy-btn--primary { color: var(--on-accent); background: var(--accent); }
.toy .toy-btn:disabled { opacity: 0.45; cursor: not-allowed; }
.toy .toy-btn kbd { font-size: 0.7rem; }
.toy :focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
</style>
