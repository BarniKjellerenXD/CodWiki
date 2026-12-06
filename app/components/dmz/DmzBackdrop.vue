<script setup lang="ts">
defineProps<{ grid?: boolean }>()
</script>

<template>
  <div class="dmz-bg" aria-hidden="true">
    <span class="dmz-blob dmz-blob--teal" />
    <span class="dmz-blob dmz-blob--olive" />
    <span class="dmz-blob dmz-blob--deep" />
    <span class="dmz-blob dmz-blob--sand" />
    <span v-if="grid" class="dmz-grid" />
    <svg class="dmz-grain" width="100%" height="100%"><filter id="dmz-grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter><rect width="100%" height="100%" filter="url(#dmz-grain)" /></svg>
  </div>
</template>
