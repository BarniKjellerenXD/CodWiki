<script setup lang="ts">
import { Crosshair, Grid2X2, Maximize2, Minimize2, Minus, Plus, Scan, Tag } from '@lucide/vue'
defineProps<{
  ready: boolean; atMin: boolean; atMax: boolean; selection: boolean; expanded: boolean
  grid: boolean; showGrid: boolean; labels: boolean
}>()
const emit = defineEmits<{
  zoom: [step: number]; fit: []; locate: []; expand: []; grid: []; labels: []
}>()
</script>

<template>
  <div class="z-map-tools" role="group" aria-label="Map controls">
    <div>
      <button type="button" aria-label="Zoom in" title="Zoom in" :disabled="!ready || atMax" @click="emit('zoom', 1)"><Plus /></button>
      <button type="button" aria-label="Zoom out" title="Zoom out" :disabled="!ready || atMin" @click="emit('zoom', -1)"><Minus /></button>
      <button type="button" aria-label="Fit map" title="Fit map" :disabled="!ready" @click="emit('fit')"><Scan /></button>
      <button v-if="selection" type="button" aria-label="Fit selected" title="Fit selected" :disabled="!ready" @click="emit('locate')"><Crosshair /></button>
    </div>
    <div>
      <button type="button" aria-label="Location labels" title="Location labels" :aria-pressed="labels" @click="emit('labels')"><Tag /></button>
      <button v-if="grid" type="button" aria-label="Grid" title="Grid" :aria-pressed="showGrid" @click="emit('grid')"><Grid2X2 /></button>
      <button type="button" :aria-label="expanded ? 'Reduce map' : 'Expand map'" :title="expanded ? 'Reduce map' : 'Expand map'" :aria-pressed="expanded" @click="emit('expand')">
        <Minimize2 v-if="expanded" /><Maximize2 v-else />
      </button>
    </div>
  </div>
</template>
