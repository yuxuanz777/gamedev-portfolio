<template>
  <div class="p5" :lang="locale === 'zh' ? 'zh-CN' : 'en'">
    <header class="p5-bar">
      <p class="p5-title"><b>P5b</b> <span>{{ locale === 'zh' ? '设计实验室：给用户挑的原型' : 'Design lab: prototypes to choose from' }}</span></p>
      <nav class="p5-tabs" :aria-label="'P5b'">
        <router-link v-for="p in protos" :key="p.id" :to="`/design-lab/p5/${p.id}`" :aria-current="id === p.id ? 'page' : undefined">{{ p.label[locale] }}</router-link>
      </nav>
      <button type="button" class="p5-lang" @click="toggleLocale">{{ locale === 'zh' ? 'EN' : '中文' }}</button>
    </header>
    <main class="p5-main">
      <h1>{{ current.label[locale] }}</h1>
      <p class="p5-note">{{ current.note[locale] }}</p>
      <div class="p5-stage">
        <ViiCompare v-if="id === 'vii'" :locale="locale" />
        <MapTopDown v-else-if="id === 'map-a'" :locale="locale" :still="still" />
        <MapSide v-else-if="id === 'map-b'" :locale="locale" :still="still" />
        <EnterDemo v-else-if="id === 'enter'" :locale="locale" />
        <CharacterPanel v-else-if="id === 'panel'" :key="String(route.query.tab ?? 'char')" :locale="locale" :start-tab="String(route.query.tab ?? 'char')" :still="still" />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from '@/i18n'
import { useV3Fonts } from '@/v3/input'
import { useProgress } from '@/v3/progress'
import ViiCompare from '@/design-lab/p5/ViiCompare.vue'
import MapTopDown from '@/design-lab/p5/MapTopDown.vue'
import MapSide from '@/design-lab/p5/MapSide.vue'
import EnterDemo from '@/design-lab/p5/EnterDemo.vue'
import CharacterPanel from '@/design-lab/p5/CharacterPanel.vue'

/** P5b prototypes for Seven to choose from (dev / design-lab builds only, like /design-lab). */
const route = useRoute()
const { locale: siteLocale, toggleLocale } = useI18n()
useV3Fonts()
const locale = computed(() => (siteLocale.value === 'zh' ? 'zh' : 'en') as 'en' | 'zh')
const { fast } = useProgress()
const still = computed(() => fast.value)

const protos = [
  { id: 'vii', label: { en: 'VII layers', zh: 'VII 拆层' }, note: { en: 'P6: the five VII icons, whole image vs building + character layers, a stand-in check, and Magnetwin’s field lines.', zh: 'P6：五个 VII，原整图 vs 楼 + 小人拆层、站位核对、Magnetwin 磁感线。' } },
  { id: 'map-a', label: { en: 'World map (A)', zh: '世界地图（A）' }, note: { en: 'The chosen top-down map. Arrow keys or click to walk, Enter or a second click to go in; hover the gold arrows (or focus “?”) for why two projects connect.', zh: '选定的俯视地图。方向键或点击走过去，Enter 或再点一次进入；鼠标放在金色箭头上（或聚焦“?”）看两个项目为什么连在一起。' } },
  { id: 'map-b', label: { en: 'Map B (archived)', zh: '地图 B（存档）' }, note: { en: 'Not chosen; kept for reference.', zh: '没选上，留作存档。' } },
  { id: 'enter', label: { en: 'Enter transition', zh: '进关过场' }, note: { en: '≤ 1.4 s, skippable; reversed when going back; a fade with skip cinematics or reduced motion.', zh: '≤ 1.4 秒、可跳过；回大厅倒放；跳过过场或减少动效时直接淡入。' } },
  { id: 'panel', label: { en: 'Character panel', zh: '角色面板' }, note: { en: 'P5b-3: About / Résumé / Contact as a character sheet. Open with the player card or C.', zh: 'P5b-3：关于 / 简历 / 联系做成角色面板。点玩家卡片或按 C 打开。' } }
]
const id = computed(() => String(route.params.id || 'vii'))
const current = computed(() => protos.find((p) => p.id === id.value) ?? protos[0])
</script>

<style scoped>
.p5 { min-height: 100vh; color: #f1eee4; background: #10131f; font-family: "Chakra Petch", "Noto Sans SC", sans-serif; }
.p5 p { margin: 0; }
.p5-bar { position: sticky; top: 0; z-index: 10; padding: 8px 16px; display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; background: rgba(16, 19, 31, 0.95); border-bottom: 1px solid #2f3448; }
.p5-title b { color: #f4cb52; }
.p5-title span { color: #9ca2c2; font-size: 0.85rem; }
.p5-tabs { display: flex; flex-wrap: wrap; gap: 4px; }
.p5-tabs a { min-height: 36px; padding: 0 10px; display: inline-flex; align-items: center; color: #c9cde0; text-decoration: none; border: 1px solid #2f3448; font-size: 0.85rem; }
.p5-tabs a[aria-current="page"] { color: #10131f; background: #f4cb52; border-color: #f4cb52; font-weight: 700; }
.p5-lang { margin-left: auto; min-height: 36px; padding: 0 12px; color: #f1eee4; border: 1px solid #2f3448; background: transparent; font: inherit; cursor: pointer; }
.p5-main { max-width: 1240px; margin: 0 auto; padding: 24px 16px 64px; }
.p5-main h1 { margin: 0; font-size: 1.6rem; }
.p5-note { max-width: 52rem; margin-top: 6px !important; color: #9ca2c2; }
.p5-stage { margin-top: 18px; }
</style>
