<script setup lang="ts">
import { dmzKeys, sortKeysByHaul } from '#shared/dmz-keys.mjs'

const route = useRoute()
const keys = dmzKeys
const ordered = sortKeysByHaul(keys)
// COD Central's sample groups all loose keys of a rarity together.
const sample = [
  ['Uncommon', 15, 'Dead drop, jacket, luggage'],
  ['Rare', 125, 'Jacket, safe, duffel'],
  ['Epic', 26, 'Luggage, vehicle turret, jacket'],
  ['Legendary', 17, 'LT crate, luggage, safe'],
  ['Ultra', 9, 'Vehicle engine, safe, luggage'],
]
</script>

<template>
  <DmzFieldBrowser v-if="route.query.view === 'items'" kind="item" />
  <DmzFieldBrowser v-else kind="key" :entries="ordered">
    <template #sortNote>Keys are ordered by what openings have shown. Loot can vary.</template>
    <template #tips>
      <details class="loose-keys">
        <summary>Where to look for loose keys</summary>
        <p>On Hajin, start with jackets, safes and duffels for Rare keys. For a specific key, check its entry for a boss drop, mission reward or fixed pickup.</p>
        <table>
          <thead><tr><th>Rarity</th><th>Finds</th><th>Top containers</th></tr></thead>
          <tbody><tr v-for="[rarity, count, containers] in sample" :key="rarity">
            <th scope="row">{{ rarity }}</th><td>{{ count }}</td><td>{{ containers }}</td>
          </tr></tbody>
        </table>
        <p><a href="https://codcentral.net/blog/mw4-dmz-loot-data/#item-key-rare" target="_blank" rel="noopener noreferrer">COD Central’s survey ↗</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>. Grouped by rarity from 16,682 Season 1 openings on Hajin. These counts cover all keys of a rarity.</p>
        <p>Compare <NuxtLink to="/dmz/loot?map=hajin&type=Keys">Hajin</NuxtLink> and <NuxtLink to="/dmz/loot?map=x01&type=Keys">X01</NuxtLink> by area or container.</p>
      </details>
    </template>
  </DmzFieldBrowser>
</template>

<style scoped>
summary { color: var(--dz-accent); cursor: pointer; padding-block: .28rem; }
.loose-keys[open] { flex-basis: 100%; padding: .5rem 1rem; background: var(--dz-glass); border: 1px solid var(--dz-line); border-radius: .45rem; }
.loose-keys p { max-width: 72ch; margin: .55rem 0; }
table { width: 100%; max-width: 36rem; color: var(--dz-ink-2); }
th, td { padding: .45rem .5rem .45rem 0; text-align: left; border-bottom: 1px solid var(--dz-line); }
</style>
