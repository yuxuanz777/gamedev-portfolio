<template>
  <div class="dbg" role="region" :aria-label="t.debug">
    <div
      v-for="box in boxes"
      :key="box.key + box.index"
      class="dbg-box"
      :style="{ left: `${box.x}px`, top: `${box.y}px`, width: `${box.w}px`, height: `${box.h}px` }"
    >
      <p class="dbg-note" :class="{ 'is-below': box.y < 120, 'is-inside': box.h > viewportH * 0.6 }">{{ L(debugNotes[box.key], locale) }}</p>
    </div>
    <div class="dbg-panel">
      <p><kbd>`</kbd> {{ t.debug }}</p>
      <button type="button" @click="emit('clear-all')">{{ t.debugClearAll }}</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { debugNotes, L, lobbyText, type Loc } from './data'

const props = defineProps<{ locale: Loc }>()
const emit = defineEmits<{ 'clear-all': [] }>()
const t = computed(() => lobbyText[props.locale])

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
.dbg { position: fixed; inset: 0; z-index: 70; pointer-events: none; }
.dbg-box {
  position: fixed;
  border: 2px dashed #39ff88;
  background: rgba(57, 255, 136, 0.06);
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.4);
}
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
/* A box as tall as the screen (the stage) gets its note inside, by the left edge. */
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
.dbg-panel kbd { padding: 0 5px; border: 1px solid currentColor; }
.dbg-panel button {
  min-height: 40px;
  padding: 0 12px;
  color: #04140b;
  border: 0;
  background: #39ff88;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}
</style>
