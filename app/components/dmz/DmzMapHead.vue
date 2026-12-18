<script setup lang="ts">
import { ArrowLeftRight, Boxes, KeyRound, LayoutGrid } from '@lucide/vue'

const props = defineProps<{ zone: 'hajin' | 'x01', status: string }>()
const openMenu = inject<() => void>('openDmzMenu')!
const hajin = computed(() => props.zone === 'hajin')
const other = computed(() => hajin.value ? 'X01' : 'Hajin')
</script>

<template>
  <header class="map-head">
    <div class="map-identity">
      <h1 class="fg-title">
        <span>{{ hajin ? 'Hajin' : 'X01' }}</span>
        {{ hajin ? 'Exclusion Zone' : 'Black Site' }}
      </h1>
      <p class="map-status">{{ status }}</p>
    </div>
    <nav class="map-actions" aria-label="Map shortcuts">
      <NuxtLink class="fg-btn map-tool" :to="'/dmz/stash?map=' + zone"><KeyRound :size="17" /> Keys</NuxtLink>
      <NuxtLink class="fg-btn map-tool" :to="'/dmz/loot?map=' + zone"><Boxes :size="17" /> Loot finder</NuxtLink>
      <NuxtLink class="fg-btn map-switch" :to="hajin ? '/dmz/x01' : '/dmz/hajin'" :aria-label="'Switch to ' + other" :title="'Switch to ' + other">
        <ArrowLeftRight :size="17" /> {{ other }}
      </NuxtLink>
      <button type="button" class="fg-btn map-menu" aria-label="Open DMZ menu" aria-haspopup="dialog" aria-keyshortcuts="Escape" title="DMZ menu (Esc)" @click="openMenu"><LayoutGrid :size="18" /></button>
    </nav>
  </header>
</template>
