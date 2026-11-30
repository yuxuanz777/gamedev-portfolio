<template>
  <!-- Moved to src/components/v3/EnterFrame.vue (P8: the level page plays it); kept for the lab page. -->
  <EnterFrame :world="world" :code="code" :title="title" :ms="ms" />
</template>

<script setup lang="ts">
import type { WorldId } from '@/data/v3/caseStudies'
import EnterFrame from '@/components/v3/EnterFrame.vue'

defineProps<{ world: WorldId; code: string; title: string; ms: number }>()
</script>
