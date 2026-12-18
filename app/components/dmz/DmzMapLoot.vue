<script setup lang="ts">
import { ArrowUpRight, Boxes } from '@lucide/vue'
import { lootForLocation } from '#shared/dmz-loot.mjs'

const props = defineProps<{ zone: 'Hajin' | 'X01', locations: (string | undefined)[] }>()
const areas = computed<{ name: string, total: number, href: string }[]>(() => lootForLocation(props.zone, props.locations))
</script>

<template>
  <NuxtLink v-for="area in areas" :key="area.href" :to="area.href" class="map-loot">
    <Boxes :size="19" aria-hidden="true" />
    <span>Loot in {{ area.name }}<small>{{ area.total.toLocaleString('en-US') }} {{ area.total === 1 ? 'container opened' : 'containers opened' }}</small></span>
    <ArrowUpRight :size="16" aria-hidden="true" />
  </NuxtLink>
</template>
