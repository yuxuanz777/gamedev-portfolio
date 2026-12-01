<template>
  <section class="mrb" :aria-labelledby="`mrb-${id}`" :lang="locale === 'zh' ? 'zh-CN' : 'en'">
    <!--
      P14 §3: the first thing under every project title. Facts on the left (role, team, duration, tools), what I did on
      the right, and on team projects one small line on where the team's work ends and mine begins. It wears the page's
      own skin (--surface, --accent…) but always reads as plain portfolio text.
    -->
    <h2 :id="`mrb-${id}`" class="mrb-title">{{ L(roleLabels.title, locale) }}</h2>
    <dl class="mrb-facts">
      <div><dt>{{ L(roleLabels.role, locale) }}</dt><dd class="mrb-role">{{ L(box.role, locale) }}</dd></div>
      <div><dt>{{ L(roleLabels.team, locale) }}</dt><dd>{{ L(box.team, locale) }}</dd></div>
      <div><dt>{{ L(roleLabels.duration, locale) }}</dt><dd>{{ L(box.duration, locale) }}</dd></div>
      <div><dt>{{ L(roleLabels.tools, locale) }}</dt><dd>{{ L(box.tools, locale) }}</dd></div>
    </dl>
    <div class="mrb-did">
      <h3>{{ L(roleLabels.did, locale) }}</h3>
      <ul>
        <li v-for="(line, i) in box.did" :key="i">{{ L(line, locale) }}</li>
      </ul>
      <p v-if="box.split" class="mrb-split">{{ L(box.split, locale) }}</p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { L } from '@/data/v3/caseStudies'
import { projects, roleLabels, type ProjectId } from '@/data/v3/roles'

const props = defineProps<{ id: ProjectId; locale: 'en' | 'zh' }>()
const box = computed(() => projects[props.id].box)
</script>

<style scoped>
.mrb {
  --mrb-ink: var(--text, #f1eee4);
  --mrb-muted: var(--muted, #9ca2c2);
  --mrb-accent: var(--accent, #f4cb52);
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: minmax(15rem, 0.9fr) minmax(0, 1.6fr);
  gap: 0.8rem 2.4rem;
  margin: 1rem 0 0.4rem;
  padding: 1.1rem 1.6rem 1.2rem;
  color: var(--mrb-ink);
  background: color-mix(in srgb, var(--surface, #232946) 92%, transparent);
  border: 1px solid var(--line, rgba(156, 162, 194, 0.25));
  border-left: 4px solid var(--mrb-accent);
  border-radius: var(--radius, 0);
  font-family: Barlow, "Noto Sans SC", sans-serif;
  font-size: 1rem;
  line-height: 1.5;
}
.mrb .mrb-title {
  grid-column: 1 / -1;
  margin: 0;
  color: var(--mrb-accent);
  font: 700 1.05rem/1.2 Barlow, "Noto Sans SC", sans-serif;
  letter-spacing: 0.02em;
}
.mrb-facts { margin: 0; display: grid; gap: 0.55rem; align-content: start; }
.mrb-facts > div { display: grid; grid-template-columns: 7.2em minmax(0, 1fr); gap: 0.8rem; }
.mrb-facts dt { color: var(--mrb-muted); font-size: 0.88rem; line-height: 1.6; }
.mrb-facts dd { margin: 0; font-weight: 500; }
.mrb-facts .mrb-role { font-weight: 700; }
.mrb .mrb-did h3 { margin: 0 0 0.35rem; color: var(--mrb-muted); font: 500 0.88rem/1.6 Barlow, "Noto Sans SC", sans-serif; }
.mrb-did ul { margin: 0; padding: 0; list-style: none; display: grid; gap: 0.45rem; }
.mrb-did li { position: relative; padding-left: 1.1em; max-width: 46em; }
.mrb-did li::before { content: ""; position: absolute; left: 0; top: 0.62em; width: 0.42em; height: 0.42em; background: var(--mrb-accent); }
.mrb-split { margin: 0.8rem 0 0; padding-top: 0.6rem; border-top: 1px dashed var(--line, rgba(156, 162, 194, 0.25)); color: var(--mrb-muted); font-size: 0.85rem; }
.mrb:lang(zh-CN) .mrb-facts > div { grid-template-columns: 5.5em minmax(0, 1fr); }

@media (max-width: 760px) {
  .mrb { grid-template-columns: minmax(0, 1fr); padding: 1rem 1rem 1.1rem; gap: 0.9rem; }
  .mrb-facts > div { grid-template-columns: 6.4em minmax(0, 1fr); gap: 0.6rem; }
}
</style>
