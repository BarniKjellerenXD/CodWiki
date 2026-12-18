<script setup lang="ts">
import { findLevels } from '#shared/dmz-levels.mjs'

import { dmzLookupItems } from '#shared/dmz-item-lookup.mjs'
import { dmzIntel } from '#shared/dmz-intel.mjs'

const track = dmzIntel.find(entry => entry.id === 'level-unlocks-1-to-70')!
const route = useRoute()
const level = computed(() => typeof route.query.level === 'string' && /^(?:[1-9]|[1-6]\d|70)$/.test(route.query.level) ? route.query.level : '')
const query = ref(level.value)
const levelItems = new Map<number, { name: string, id: string }[]>()
for (const item of dmzLookupItems) {
  for (const grant of item.unlocks) {
    if (!levelItems.has(grant.level)) levelItems.set(grant.level, [])
    levelItems.get(grant.level)!.push({ id: item.id, name: item.name })
  }
}
const matches = computed(() => findLevels(query.value))

const expanded = ref(!!level.value)
function reveal() {
  if (route.hash === '#levels' || level.value) expanded.value = true
  if (level.value) query.value = level.value
}
onMounted(reveal)
watch([() => route.hash, level], reveal)
</script>

<template>
  <details id="levels" :open="expanded" @toggle="expanded = ($event.currentTarget as HTMLDetailsElement).open">
    <summary>Find a DMZ level reward · 1–70</summary>
    <label>Level or reward
      <input v-model="query" type="search" placeholder="Try 37, backpack or Stash">
    </label>
    <p role="status">{{ matches.length ? matches.length + (matches.length === 1 ? ' level shown' : ' levels shown') : 'No matching rewards. Try a level from 1 to 70.' }}</p>
    <p v-if="matches.some(item => [34, 40, 54].includes(item.level))">{{ track.note }}</p>
    <p v-if="matches.some(item => item.level === 2)">The <a href="https://codmunity.gg/dmz/progression" target="_blank" rel="noopener noreferrer">CODMunity track</a> puts four starter recipes at 1. The launch table and individual recipe pages put them at 2.</p>
    <DmzGuideSources :ids="track.sources" />
    <dl><div v-for="item in matches" :key="item.level">
      <dt>{{ item.level }}</dt><dd>{{ item.reward }}
        <div v-if="levelItems.has(item.level)" class="level-links">
          <NuxtLink v-for="entry in levelItems.get(item.level)" :key="entry.id" :to="'/dmz/items#item-' + entry.id">{{ entry.name }} ↗</NuxtLink>
        </div>
      </dd>
    </div></dl>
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
p a { color: var(--dz-accent); text-decoration: underline; }
.level-links { display: flex; flex-wrap: wrap; gap: .2rem 1rem; }
.level-links a { display: inline-block; color: var(--dz-accent); font-size: .88rem; padding-block: .4rem; }
</style>
