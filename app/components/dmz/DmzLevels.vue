<script setup lang="ts">
import { findLevels } from '#shared/dmz-levels.mjs'
import { dmzIntel } from '#shared/dmz-intel.mjs'

const track = dmzIntel.find(entry => entry.id === 'level-unlocks-1-to-70')!
const query = ref('')
const matches = computed(() => findLevels(query.value))
const route = useRoute()
const expanded = ref(false)
function reveal() {
  if (route.hash === '#levels') expanded.value = true
}
onMounted(reveal)
watch(() => route.hash, reveal)
</script>

<template>
  <details id="levels" :open="expanded" @toggle="expanded = ($event.currentTarget as HTMLDetailsElement).open">
    <summary>Find a DMZ level reward · 1–70</summary>
    <label>Level or reward
      <input v-model="query" type="search" placeholder="Try 37, backpack or Stash">
    </label>
    <p role="status">{{ matches.length ? matches.length + ' levels shown' : 'No matching rewards. Try a level from 1 to 70.' }}</p>
    <p>{{ track.note }}</p>
    <DmzGuideSources :ids="track.sources" />
    <dl><div v-for="item in matches" :key="item.level"><dt>{{ item.level }}</dt><dd>{{ item.reward }}</dd></div></dl>
  </details>
</template>

<style scoped>
#levels { max-width: 46rem; border-block: 1px solid var(--dz-line); margin: .5rem 0; }
summary { padding: .85rem 0; font-weight: 650; color: var(--dz-accent); cursor: pointer; }
label, input { display: block; }
input { width: 100%; background: #101615; color: var(--dz-ink); border: 1px solid var(--dz-line-strong); padding: .75rem; margin: .4rem 0; font-size: 1rem; }
p { color: var(--dz-muted); margin: .5rem 0; }
dl > div { display: grid; grid-template-columns: 2.5rem 1fr; padding: .7rem 0; border-top: 1px solid var(--dz-line); }
dt { color: var(--dz-accent); font-weight: 700; }
dd { margin: 0; }
</style>
