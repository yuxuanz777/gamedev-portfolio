<template>
  <!-- The character panel now lives in src/components/v3 (P8: it opens from the lobby); this wrapper keeps the lab page. -->
  <CharacterPanel :locale="locale" :start-tab="startTab" :still="still" />
</template>

<script setup lang="ts">
import CharacterPanel from '@/components/v3/CharacterPanel.vue'

withDefaults(defineProps<{ locale: 'en' | 'zh'; startTab?: string; still?: boolean }>(), { startTab: 'char', still: false })
</script>
