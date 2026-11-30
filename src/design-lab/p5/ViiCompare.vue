<template>
  <div class="vc">
    <section class="vc-row">
      <h3>{{ t.whole }}</h3>
      <p class="vc-note">{{ t.wholeNote }}</p>
      <ul class="vc-grid">
        <li v-for="id in ids" :key="id">
          <div class="vc-glyph">
            <span class="vc-line" :style="{ top: `${capPct}%` }"></span>
            <span class="vc-line" :style="{ top: `${basePct}%` }"></span>
            <div class="vc-art" :style="place(id)"><img :src="themes[id].vii!.src" alt="" /></div>
          </div>
          <p>{{ names[id] }}</p>
        </li>
      </ul>
    </section>

    <section class="vc-row">
      <h3>{{ t.layered }}</h3>
      <p class="vc-note">{{ t.layeredNote }}</p>
      <ul class="vc-grid">
        <li v-for="id in ids" :key="id">
          <div class="vc-glyph">
            <span class="vc-line" :style="{ top: `${capPct}%` }"></span>
            <span class="vc-line" :style="{ top: `${basePct}%` }"></span>
            <div class="vc-art" :style="place(id)"><ViiIcon :art="themes[id].vii!" /></div>
          </div>
          <p>{{ names[id] }}</p>
        </li>
      </ul>
    </section>

    <!-- Character stand-in check: the original image and the layered one, overlaid at the character's spot. -->
    <section class="vc-row">
      <h3>{{ t.overlay }}</h3>
      <p class="vc-note">{{ t.overlayNote }}</p>
      <ul class="vc-grid">
        <li v-for="id in ids" :key="id">
          <div class="vc-zoom" :style="zoomStyle(id)">
            <img class="vc-zoom-full" :src="themes[id].vii!.src" alt="" />
            <div class="vc-zoom-layer"><ViiIcon :art="themes[id].vii!" still /></div>
          </div>
          <p>{{ names[id] }}</p>
        </li>
      </ul>
    </section>

    <section class="vc-row">
      <h3>{{ t.field }}</h3>
      <p class="vc-note">{{ t.fieldNote }}</p>
      <div class="vc-field">
        <div class="vc-field-big"><ViiIcon :art="themes.magnetwin.vii!" /></div>
        <div class="vc-field-small">
          <div v-for="w in [160, 96, 56]" :key="w" :style="{ width: `${w}px` }"><ViiIcon :art="themes.magnetwin.vii!" /><p>{{ w }} px</p></div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { themes } from '@/data/v3/themes'
import { CANVAS, LETTERS, placeArt } from '@/v3/viiPlace'
import ViiIcon from '@/components/v3/ViiIcon.vue'

const props = defineProps<{ locale: 'en' | 'zh' }>()
const T = {
  en: {
    whole: 'Original: the whole image', wholeNote: 'Character baked into the building.',
    layered: 'Layered: building + character', layeredNote: 'Codex’s empty buildings and cut-out characters; the characters breathe, blink every 4–7 s, and hop on hover. Nishuihan’s dog is its own layer, out of step with the archer.',
    overlay: 'Stand-in check', overlayNote: 'The original image, with the layered version laid over it at 50%: the feet should land on the original spot.',
    field: 'Magnetwin field lines', fieldNote: 'Drawn in SVG, red to blue, solid through the middle, with a light running along each line (about 4 s). They stay whole at any size.'
  },
  zh: {
    whole: '原整图', wholeNote: '小人画在楼里。',
    layered: '拆层版：楼 + 小人', layeredNote: 'Codex 交的空楼和单独的小人；小人呼吸、每 4–7 秒眨一次眼、悬停时轻跳。逆水寒的小狗单独一层，和弓手错开呼吸。',
    overlay: '站位核对', overlayNote: '原整图上叠一层 50% 透明的拆层版：脚底应该落在原来的站位。',
    field: 'Magnetwin 磁感线', fieldNote: '用 SVG 画，红渐变到蓝，中段不透明，每条线上有一点亮光流过（约 4 秒一趟）。缩到多小都不会断。'
  }
}
const t = computed(() => T[props.locale])
const ids = ['rta', 'shimmer', 'steam', 'magnetwin', 'nsh'] as const
const names = { rta: 'Stormwind', shimmer: 'Shimmer', steam: 'Collector', magnetwin: 'Magnetwin', nsh: 'Nishuihan' } as const
const capPct = ((LETTERS.top - CANVAS.y) / CANVAS.h) * 100
const basePct = ((LETTERS.bottom - CANVAS.y) / CANVAS.h) * 100
function place(id: (typeof ids)[number]) {
  const p = placeArt(themes[id].vii!)
  return { left: `${p.left}%`, top: `${p.top}%`, width: `${p.width}%` }
}
/** Zoom on the (first) character's feet: show a 300 px square of the image around it. */
function zoomStyle(id: (typeof ids)[number]) {
  const art = themes[id].vii!
  const c = art.layers!.chars[0]
  const span = 300
  const scale = art.size / span
  const x = (c.x - span / 2) / art.size
  const y = (c.y - span * 0.75) / art.size
  return { '--z': String(scale), '--zx': `${-x * 100 * scale}%`, '--zy': `${-y * 100 * scale}%` }
}
</script>

<style scoped>
.vc { color: #f1eee4; font-family: "Chakra Petch", "Noto Sans SC", sans-serif; }
.vc p { margin: 0; }
.vc-row + .vc-row { margin-top: 32px; }
.vc h3 { margin: 0; font-size: 1.15rem; }
.vc-note { max-width: 56rem; margin-top: 4px !important; color: #9ca2c2; font-size: 0.88rem; }
.vc-grid { margin: 12px 0 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 10px; }
.vc-grid p { margin-top: 4px !important; text-align: center; font-size: 0.85rem; }
.vc-glyph { position: relative; aspect-ratio: 1134 / 830; overflow: visible; background: #1a1f33; border: 1px solid #2f3448; }
.vc-line { position: absolute; left: 0; right: 0; height: 0; border-top: 1px dashed rgba(244, 203, 82, 0.7); z-index: 2; }
.vc-art { position: absolute; }
.vc-art img { display: block; width: 100%; image-rendering: pixelated; }
.vc-zoom { position: relative; aspect-ratio: 1; overflow: hidden; background: #1a1f33; border: 1px solid #2f3448; }
.vc-zoom-full,
.vc-zoom-layer { position: absolute; left: var(--zx); top: var(--zy); width: calc(var(--z) * 100%); image-rendering: pixelated; }
.vc-zoom-layer { opacity: 0.5; }
.vc-field { margin-top: 12px; display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); gap: 16px; align-items: end; }
.vc-field-big { background: #121212; border: 1px solid #2f3448; }
.vc-field-small { display: flex; align-items: flex-end; gap: 14px; }
.vc-field-small > div { background: #121212; }
.vc-field-small p { text-align: center; color: #9ca2c2; font-size: 0.75rem; }
@media (max-width: 700px) {
  .vc-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .vc-field { grid-template-columns: minmax(0, 1fr); }
}
</style>
