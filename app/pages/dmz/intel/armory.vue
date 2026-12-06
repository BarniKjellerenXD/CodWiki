<script setup lang="ts">
import { DMZ_INTEL_CHECKED } from '#shared/dmz-intel.mjs'
import { intelStation, stationEntries } from '#shared/dmz-stations.mjs'

const station = intelStation('armory')!
</script>

<template>
  <div class="dmz-page">
    <DmzPageHead title="Armory" :icon="station.icon" :checked="DMZ_INTEL_CHECKED" :status="`Intel · ${stationEntries(station).length} entries`">
      <NuxtLink class="dmz-pill dmz-pill--ghost armory-lookup" :to="{ path: '/dmz/stash', query: { view: 'items' } }">Find item drops and uses</NuxtLink>
    </DmzPageHead>
    <DmzIntelNav />
    <DmzIntelShelf station="armory" />
  </div>
</template>

<style scoped>
.armory-lookup { display: inline-flex; margin-top: 0.7rem; }
</style>
