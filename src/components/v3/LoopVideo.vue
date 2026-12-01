<template>
  <figure ref="rootEl" class="lv-loop" :style="ratio ? { '--lv-ratio': ratio } : undefined">
    <!-- Reduced motion: the poster only, never the moving clip. -->
    <img v-if="reducedMotion" class="lv-media" :src="poster" :alt="title" loading="lazy" />
    <video
      v-else
      ref="videoEl"
      class="lv-media"
      :poster="poster"
      muted
      loop
      playsinline
      preload="none"
      :aria-label="title"
    >
      <template v-if="loaded">
        <source v-if="!mp4Only" :src="`${src}.webm`" type="video/webm" />
        <source :src="`${src}.mp4`" type="video/mp4" />
      </template>
    </video>
    <button v-if="sound && !reducedMotion" type="button" class="lv-sound" :aria-pressed="!muted" @click="toggleSound">{{ muted ? soundLabel : muteLabel }}</button>
    <figcaption v-if="caption" class="lv-caption">{{ caption }}</figcaption>
  </figure>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

/** Short loop: loads only once it scrolls into view, pauses off-screen, poster first. Muted unless `sound` and toggled on. */
withDefaults(defineProps<{ src: string; poster: string; title: string; caption?: string; sound?: boolean; soundLabel?: string; muteLabel?: string; ratio?: string; mp4Only?: boolean }>(), {
  caption: '',
  ratio: '',
  mp4Only: false,
  sound: false,
  soundLabel: 'Sound on',
  muteLabel: 'Mute'
})

const rootEl = ref<HTMLElement | null>(null)
const videoEl = ref<HTMLVideoElement | null>(null)
const loaded = ref(false)
const muted = ref(true)
function toggleSound() {
  const video = videoEl.value
  if (!video) return
  muted.value = !muted.value
  video.muted = muted.value
  if (!muted.value) video.play().catch(() => undefined)
}
const reducedMotion = ref(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)
let observer: IntersectionObserver | null = null

onMounted(() => {
  if (reducedMotion.value || !rootEl.value) return
  observer = new IntersectionObserver(async ([entry]) => {
    const video = videoEl.value
    if (!video) return
    if (entry.isIntersecting) {
      if (!loaded.value) {
        loaded.value = true
        await nextTick()
        video.load()
      }
      // Autoplay of a muted inline video is allowed; ignore the rare rejection and keep the poster.
      video.play().catch(() => undefined)
    } else {
      video.pause()
    }
  }, { rootMargin: '200px 0px' })
  observer.observe(rootEl.value)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<style scoped>
.lv-loop { position: relative; margin: 0; }
.lv-sound { position: absolute; right: 8px; top: 8px; min-height: 32px; padding: 0 10px; color: #fff; border: 1px solid rgba(255, 255, 255, 0.5); background: rgba(0, 0, 0, 0.6); font: inherit; font-size: 0.8rem; cursor: pointer; }
.lv-media { display: block; width: 100%; aspect-ratio: var(--lv-ratio, 16 / 9); object-fit: cover; background: #000; border: var(--loop-border, 2px solid rgba(255, 255, 255, 0.15)); border-radius: var(--loop-radius, 0); }
.lv-caption { margin-top: 6px; color: var(--loop-caption, inherit); font-size: 0.85rem; opacity: 0.8; }
</style>
