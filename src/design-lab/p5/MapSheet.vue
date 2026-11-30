<template>
  <div class="ms-backdrop" @click.self="emit('close')">
    <section class="ms" role="dialog" aria-modal="true" :aria-labelledby="titleId" @keydown.esc="emit('close')">
      <header class="ms-head">
        <h2 :id="titleId">{{ kind === 'raid' ? L(ui.raidCard, locale) : quest ? L(ui.questDetail, locale) : L(boardName, locale) }}</h2>
        <button ref="closeEl" type="button" class="ms-close" @click="quest ? (quest = null) : emit('close')">{{ quest ? '←' : L(ui.close, locale) }}</button>
      </header>

      <!-- Raid briefing: résumé facts only, no media until Seven confirms what can be shown. -->
      <div v-if="kind === 'raid'" class="ms-raids">
        <article v-for="raid in raids" :key="raid.id" class="ms-card">
          <h3>{{ L(raid.name, locale) }}</h3>
          <p class="ms-tag">{{ L(raid.tag, locale) }} · {{ L(raid.date, locale) }}</p>
          <dl>
            <div><dt>{{ L(ui.party, locale) }}</dt><dd>{{ L(raid.party, locale) }}</dd></div>
            <div><dt>{{ L(ui.role, locale) }}</dt><dd>{{ L(raid.role, locale) }}</dd></div>
          </dl>
          <p>{{ L(raid.text, locale) }}</p>
        </article>
      </div>

      <!-- Side-quest board, then one quest's details. -->
      <div v-else-if="!quest" class="ms-board">
        <button v-for="q in quests" :key="q.id" type="button" class="ms-quest" @click="quest = q">
          <span class="ms-quest-mark" aria-hidden="true">!</span>
          <span class="ms-quest-name">{{ L(q.name, locale) }}</span>
          <span class="ms-quest-meta">{{ L(q.date, locale) }} · {{ q.tags.join(' / ') }}</span>
        </button>
      </div>
      <article v-else class="ms-detail">
        <h3>{{ L(quest.name, locale) }}</h3>
        <p class="ms-tag">{{ L(quest.date, locale) }} · {{ quest.tags.join(' / ') }}</p>
        <p>{{ L(quest.text, locale) }}</p>
        <h4>{{ L(ui.links, locale) }}</h4>
        <ul>
          <li v-for="link in quest.links" :key="link.url"><a :href="link.url" target="_blank" rel="noopener">{{ L(link.label, locale) }}</a></li>
        </ul>
      </article>
    </section>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { L } from '@/data/v3/caseStudies'
import { quests, raids, ui } from './data'

defineProps<{ kind: 'raid' | 'board'; locale: 'en' | 'zh' }>()
const emit = defineEmits<{ close: [] }>()
const quest = ref<(typeof quests)[number] | null>(null)
const closeEl = ref<HTMLElement | null>(null)
const titleId = `ms-${Math.random().toString(36).slice(2, 8)}`
const boardName = { en: 'Side-quest board', zh: '支线任务板' }
onMounted(() => closeEl.value?.focus())
</script>

<style scoped>
.ms-backdrop { position: absolute; inset: 0; z-index: 5; display: grid; place-items: center; padding: 16px; background: rgba(5, 8, 16, 0.6); }
.ms {
  width: min(640px, 100%);
  max-height: 100%;
  overflow: auto;
  padding: 18px 20px 20px;
  color: #efe8d8;
  border: 3px solid #e8d48a;
  background: #1a1f33;
  box-shadow: 6px 6px 0 rgba(0, 0, 0, 0.5);
  font-family: "Chakra Petch", "Noto Sans SC", sans-serif;
}
.ms p { margin: 0; }
.ms-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.ms-head h2 { margin: 0; font-size: 1.3rem; }
.ms-close { min-width: 44px; min-height: 40px; padding: 0 12px; color: #efe8d8; border: 1px solid #e8d48a; background: transparent; font: inherit; cursor: pointer; }
.ms-raids { margin-top: 14px; display: grid; gap: 12px; }
.ms-card { padding: 14px; border: 1px solid rgba(232, 212, 138, 0.4); background: #12172a; }
.ms-card h3, .ms-detail h3 { margin: 0; font-size: 1.15rem; }
.ms-tag { margin-top: 2px !important; color: #a9b0c9; font-size: 0.85rem; }
.ms-card dl { margin: 10px 0; display: flex; flex-wrap: wrap; gap: 4px 18px; }
.ms-card dt { color: #e8d48a; font-size: 0.78rem; }
.ms-card dd { margin: 0; }
.ms-card > p:last-child, .ms-detail > p { line-height: 1.6; }
.ms-note { color: #a9b0c9; font-size: 0.85rem; }
.ms-board { margin-top: 14px; display: grid; gap: 10px; padding: 14px; background: #5a3d22; box-shadow: inset 0 0 0 3px #3d2914; }
.ms-quest {
  display: grid;
  grid-template-columns: 28px minmax(0, 1fr);
  gap: 2px 10px;
  padding: 12px;
  color: #2b1d0e;
  text-align: left;
  border: 0;
  background: #e9dcb8;
  box-shadow: 3px 3px 0 rgba(0, 0, 0, 0.35);
  font: inherit;
  cursor: pointer;
}
.ms-quest:nth-child(2) { transform: rotate(-0.6deg); }
.ms-quest:nth-child(3) { transform: rotate(0.5deg); }
.ms-quest:hover, .ms-quest:focus-visible { background: #fff3cf; }
.ms-quest-mark { grid-row: span 2; display: grid; place-items: center; color: #2b1d0e; background: #e8b84a; font-weight: 900; font-size: 1.2rem; }
.ms-quest-name { font-weight: 700; }
.ms-quest-meta { color: #6b5233; font-size: 0.8rem; }
.ms-detail { margin-top: 14px; }
.ms-detail > p { margin-top: 10px !important; }
.ms-detail h4 { margin: 16px 0 4px; color: #e8d48a; font-size: 0.85rem; }
.ms-detail ul { margin: 0; padding-left: 1.2em; }
.ms-detail a { color: #9db6ff; }
</style>
