<template>
  <div class="dbg" role="region" :aria-label="ui[locale].debug">
    <div
      v-for="box in editing ? [] : boxes"
      :key="box.key + box.index"
      class="dbg-box"
      :style="{ left: `${box.x}px`, top: `${box.y}px`, width: `${box.w}px`, height: `${box.h}px` }"
    >
      <p class="dbg-note" :class="{ 'is-below': box.y < 120, 'is-inside': box.h > viewportH * 0.6 }">{{ debugNotes[box.key][locale] }}</p>
    </div>
    <div class="dbg-panel">
      <p><kbd>`</kbd> {{ ui[locale].debug }}</p>
      <div v-if="checklist && checklist.items.length" class="dbg-list">
        <p class="dbg-list-title"><span>{{ checklist.title }}</span> <span>{{ checklist.items.length }}</span></p>
        <ol>
          <li v-for="(item, index) in checklist.items" :key="index">{{ item }}</li>
        </ol>
      </div>
      <!-- Test buttons only in development (P12): the published debug view just shows the notes. -->
      <button v-if="showClearAll && DEV" type="button" @click="emit('clear-all')">{{ ui[locale].debugClearAll }}</button>
      <!-- Editor mode only: the text editor's switch (the boxes step aside while editing). -->
      <EditorToggle v-if="EditorToggle" @change="(v: boolean) => (editing = v)" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineAsyncComponent, onBeforeUnmount, onMounted, ref } from 'vue'
import { debugNotes, ui } from '@/data/v3/copy'

/** `checklist`: copy still waiting on Seven (listed in the panel so it can't be forgotten). */
withDefaults(defineProps<{ locale: 'en' | 'zh'; showClearAll?: boolean; checklist?: { title: string; items: string[] } | null }>(), { showClearAll: true, checklist: null })
const emit = defineEmits<{ 'clear-all': [] }>()

/**
 * The text editor's switch exists only under `vite --mode editor`. MODE is replaced at build time, so in a production
 * build this is `null` and the component (and its import) is dropped from the bundle.
 */
const EditorToggle = import.meta.env.MODE === 'editor' ? defineAsyncComponent(() => import('@/components/v3/EditorToggle.vue')) : null
const editing = ref(false)
const DEV = import.meta.env.DEV

interface Box { key: string; index: number; x: number; y: number; w: number; h: number }
const boxes = ref<Box[]>([])
const viewportH = ref(window.innerHeight)
let frame = 0
let last = 0

/** Re-measures annotated elements a few times a second, so the overlay follows layout and scrolling. */
function measure(now: number) {
  if (now - last > 120) {
    last = now
    const next: Box[] = []
    document.querySelectorAll<HTMLElement>('[data-debug]').forEach((el, index) => {
      const key = el.dataset.debug ?? ''
      if (!debugNotes[key]) return
      const rect = el.getBoundingClientRect()
      if (rect.width === 0 || rect.bottom < 0 || rect.top > window.innerHeight) return
      next.push({ key, index, x: rect.left, y: rect.top, w: rect.width, h: rect.height })
    })
    boxes.value = next
    viewportH.value = window.innerHeight
  }
  frame = requestAnimationFrame(measure)
}

onMounted(() => { frame = requestAnimationFrame(measure) })
onBeforeUnmount(() => cancelAnimationFrame(frame))
</script>

<style scoped>
.dbg { position: fixed; inset: 0; z-index: 250; pointer-events: none; }
.dbg-box { position: fixed; border: 2px dashed #39ff88; background: rgba(57, 255, 136, 0.06); box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.4); }
.dbg-note {
  position: absolute;
  left: -2px;
  bottom: 100%;
  max-width: min(320px, 80vw);
  margin: 0 0 4px;
  padding: 5px 8px;
  color: #04140b;
  background: #39ff88;
  font-family: "Chakra Petch", "Noto Sans SC", sans-serif;
  font-size: 0.78rem;
  line-height: 1.35;
}
.dbg-note.is-below { bottom: auto; top: 100%; margin: 4px 0 0; }
/* A box as tall as the screen (the stage, the level skin) gets its note inside, by the left edge. */
.dbg-note.is-inside { top: 42%; bottom: auto; left: 8px; max-width: 200px; margin: 0; }
.dbg-panel {
  position: fixed;
  left: 16px;
  bottom: 16px;
  padding: 10px 12px;
  display: grid;
  gap: 8px;
  color: #39ff88;
  border: 2px solid #39ff88;
  background: rgba(4, 20, 11, 0.92);
  font-family: "Chakra Petch", "Noto Sans SC", sans-serif;
  font-size: 0.85rem;
  pointer-events: auto;
}
.dbg-panel p { margin: 0; }
.dbg-list { max-width: min(440px, calc(100vw - 56px)); max-height: 46vh; overflow: auto; }
.dbg-list-title { font-weight: 700; }
.dbg-list ol { margin: 6px 0 0; padding-left: 1.4em; display: grid; gap: 4px; color: #c9ffe0; font-size: 0.78rem; line-height: 1.4; }
.dbg-panel kbd { padding: 0 5px; border: 1px solid currentColor; }
.dbg-panel button { min-height: 40px; padding: 0 12px; color: #04140b; border: 0; background: #39ff88; font: inherit; font-weight: 700; cursor: pointer; }
</style>
