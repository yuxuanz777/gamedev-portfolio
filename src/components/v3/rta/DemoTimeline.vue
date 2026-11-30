<template>
  <section class="dt" aria-labelledby="dt-title">
    <h2 id="dt-title">{{ L(demos.title, locale) }}</h2>
    <ol class="dt-list">
      <li v-for="item in demos.items" :key="item.id" class="dt-item">
        <p class="dt-date">{{ L(item.date, locale) }}</p>
        <div class="dt-body">
          <h3>{{ L(item.title, locale) }}</h3>
          <!-- Poster first: the player only loads (and plays) after a click, so the box is never a black block. -->
          <div class="dt-player">
            <iframe v-if="playing.has(item.id)" :src="player(item).embed" :title="L(item.title, locale)" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen"></iframe>
            <button v-else type="button" class="dt-poster" @click="play(item.id)">
              <img :src="item.poster" alt="" loading="lazy" />
              <span class="dt-play"><span aria-hidden="true">▶</span> {{ L(demos.playHere, locale) }} · {{ player(item).site }}</span>
            </button>
          </div>
          <p class="dt-links">
            <a v-if="item.bilibili" :href="`https://www.bilibili.com/video/${item.bilibili}/`" target="_blank" rel="noopener">▶ {{ L(demos.watchOn, locale) }} bilibili</a>
            <a v-if="item.youtube" :href="`https://www.youtube.com/watch?v=${item.youtube}`" target="_blank" rel="noopener">▶ {{ L(demos.watchOn, locale) }} YouTube</a>
          </p>
        </div>
      </li>
    </ol>
  </section>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { L } from '@/data/v3/caseStudies'
import { demos } from '@/data/v3/rta'

const props = defineProps<{ locale: 'en' | 'zh' }>()
type Item = (typeof demos.items)[number]
function player(item: Item) {
  const useBili = item.bilibili && (props.locale === 'zh' || !item.youtube)
  return useBili
    ? { site: 'bilibili', embed: `https://player.bilibili.com/player.html?bvid=${item.bilibili}&autoplay=1` }
    : { site: 'YouTube', embed: `https://www.youtube-nocookie.com/embed/${item.youtube}?autoplay=1` }
}
const playing = reactive(new Set<string>())
const play = (id: string) => playing.add(id)
</script>

<style scoped>
.dt { margin-top: 56px; }
.dt h2 { margin: 0; font-size: 1.9rem; line-height: 1.2; }
.dt p { margin: 0; }
.dt-list { position: relative; margin: 20px 0 0; padding: 0 0 0 22px; list-style: none; display: grid; gap: 26px; border-left: 2px solid var(--line); }
.dt-item { position: relative; display: grid; grid-template-columns: 6.5rem minmax(0, 1fr); gap: 14px; }
.dt-item::before { content: ""; position: absolute; left: -29px; top: 6px; width: 12px; height: 12px; background: var(--accent); }
.dt-date { color: var(--accent); font-family: "Chakra Petch", sans-serif; font-weight: 700; }
.dt-body h3 { margin: 0; font-size: 1.1rem; line-height: 1.4; }
.dt-player { margin-top: 12px; aspect-ratio: 16 / 9; border: 1px solid var(--line); background: #000; }
.dt-player iframe { display: block; width: 100%; height: 100%; border: 0; }
.dt-poster { position: relative; display: block; width: 100%; height: 100%; padding: 0; border: 0; background: #000; cursor: pointer; }
.dt-poster img { display: block; width: 100%; height: 100%; object-fit: cover; opacity: 0.85; }
.dt-play { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); min-height: 48px; padding: 0 20px; display: inline-flex; align-items: center; gap: 8px; color: var(--on-accent); background: var(--accent); font-weight: 800; white-space: nowrap; box-shadow: 0 4px 0 rgba(0, 0, 0, 0.5); }
.dt-poster:hover .dt-play, .dt-poster:focus-visible .dt-play { filter: brightness(1.1); }
.dt-links { margin-top: 8px !important; display: flex; gap: 14px; }
.dt-links a { color: var(--accent); }
@media (max-width: 560px) {
  .dt-item { grid-template-columns: minmax(0, 1fr); gap: 4px; }
}
</style>
