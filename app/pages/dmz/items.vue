<script setup lang="ts">
import { resupplyPath } from '#shared/dmz-resupply.mjs'

const route = useRoute()
</script>

<template>
  <DmzResupply v-if="route.query.view === 'resupply'" />
  <DmzFieldBrowser v-else kind="item">
    <template #tips><NuxtLink :to="resupplyPath">X01 Resupply trades ↗</NuxtLink></template>
  </DmzFieldBrowser>
</template>
