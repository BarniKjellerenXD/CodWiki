<script setup lang="ts">
import { symbolFor, symbolSvg } from '~/utils/zombieSymbols.mjs'
import type { MapLocation } from '~/types/map'

const props = defineProps<{ location?: MapLocation; symbol?: string }>()
const name = computed(() => props.location ? symbolFor(props.location) : props.symbol)
</script>

<template>
  <span class="zombie-icon" aria-hidden="true" :data-symbol="name" v-html="symbolSvg(name)" />
</template>

<style scoped>
.zombie-icon { display: inline-flex; width: var(--icon-size, 28px); aspect-ratio: 1; flex: none; }
.zombie-icon :deep(svg) { display: block; width: 100%; height: 100%; }
</style>
