<template>
  <!-- Editor mode only (vite --mode editor): the "edit text" switch in the debug view. Never part of a build. -->
  <button type="button" role="switch" class="et" :aria-checked="on" :disabled="!ready" @click="toggle">
    编辑文字 <span class="et-switch" aria-hidden="true"></span>
  </button>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

interface TextEditorApi { enabled: boolean; setEnabled: (on: boolean) => void }
const api = () => (window as Window & { __textEditor?: TextEditorApi }).__textEditor
const emit = defineEmits<{ change: [on: boolean] }>()

const ready = ref(Boolean(api()))
const on = ref(api()?.enabled ?? false)
function sync(event: Event) {
  on.value = Boolean((event as CustomEvent<boolean>).detail)
  emit('change', on.value)
}
function toggle() {
  api()?.setEnabled(!on.value)
}
let poll = 0
onMounted(() => {
  window.addEventListener('text-editor-change', sync)
  emit('change', on.value)
  // The editor script loads with the page; in the rare case it is late, pick it up.
  if (!ready.value) poll = window.setInterval(() => {
    if (!api()) return
    ready.value = true
    on.value = api()!.enabled
    emit('change', on.value)
    window.clearInterval(poll)
  }, 300)
})
onBeforeUnmount(() => {
  window.removeEventListener('text-editor-change', sync)
  window.clearInterval(poll)
})
</script>

<style scoped>
.et { display: inline-flex; align-items: center; justify-content: space-between; gap: 10px; }
.et-switch { width: 30px; height: 16px; padding: 2px; display: inline-flex; border: 2px solid #04140b; }
.et-switch::after { content: ""; width: 8px; height: 8px; background: #04140b; }
.et[aria-checked="true"] .et-switch { justify-content: flex-end; }
.et[aria-checked="true"] { background: #ffd166 !important; }
</style>
