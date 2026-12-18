<script setup lang="ts">
import { svg } from './tacmap/glyphs'

defineProps<{ layer: string, place?: string }>()
</script>

<template>
  <span class="map-symbol" aria-hidden="true" v-html="svg(layer, place)" />
</template>

<style scoped>
.map-symbol { display: inline-grid; place-items: center; flex: none; width: var(--symbol-size, 1.6rem); height: var(--symbol-size, 1.6rem); }
.map-symbol :deep(svg.map-badge) { display: block; width: 100%; height: 100%; }
</style>
