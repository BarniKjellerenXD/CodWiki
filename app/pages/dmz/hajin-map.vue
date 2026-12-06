<script setup lang="ts">
import { hajinMapLocation } from '#shared/dmz.mjs'

definePageMeta({ path: '/dmz/hajin/map', dmzMapWorkspace: true })
const route = useRoute()
const guide = computed(() => hajinMapLocation(route.query))
</script>

<template>
  <main class="hajin-workspace">
    <h1 class="sr-only">Hajin Tac-Map</h1>
    <ClientOnly>
      <DmzTacMap workspace />
      <template #fallback>
        <div class="hajin-workspace-wait">
          <p role="status">Loading the Hajin Tac-Map…</p>
          <NuxtLink :to="guide">Back to the Hajin guide</NuxtLink>
        </div>
      </template>
    </ClientOnly>
  </main>
</template>

<style scoped>
.hajin-workspace { height: 100%; min-height: 0; }
.hajin-workspace-wait { height: 100%; display: grid; place-content: center; gap: 0.5rem; text-align: center; color: var(--dz-muted); }
.hajin-workspace-wait a { text-underline-offset: 0.2em; }
</style>
