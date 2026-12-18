<script setup lang="ts">
import { MapPin, ArrowUpRight } from '@lucide/vue'
import { lootEvidence, lootPage, lootPair, mapForLootArea, sampleRate } from '#shared/dmz-loot.mjs'

const props = defineProps<{
  uid: string
  legacy?: { finds: number, containers: string[], places?: string[], anchor: string }
}>()
const route = useRoute()
const samples = computed(() => lootEvidence(props.uid))
const selected = ref(route.query.map === 'x01' ? 'X01' : 'Hajin')
const sample = computed(() => samples.value.find(s => s.zone === selected.value) || samples.value[0])
const pair = computed(() => sample.value && lootPair(sample.value.zone, props.uid))
const format = (number: number) => number.toLocaleString('en-US')
</script>

<template>
  <section v-if="sample || legacy" class="fg-block loot-evidence">
    <template v-if="sample">
      <header>
        <h3 class="fg-code">Season 1 finds</h3>
        <div class="fg-categories" role="group" aria-label="View finds by map">
          <button type="button" v-for="source in samples" :key="source.zone" :aria-pressed="sample.zone === source.zone" @click="selected = source.zone">{{ source.zone }}</button>
        </div>
      </header>
      <p class="fg-quiet">Seen in {{ format(sample.count) }} of {{ format(sample.total) }} containers on {{ sample.zone }}. Each container counts once.</p>
      <div v-if="pair" class="loot-pair">
        <NuxtLink :to="pair.map"><MapPin :size="16" /> {{ pair.area }} <ArrowUpRight :size="14" /></NuxtLink>
        <p>{{ pair.container }} · {{ format(pair.count) }} finds in {{ format(pair.total) }} openings</p>
        <NuxtLink :to="pair.href">See other finds here <ArrowUpRight :size="14" /></NuxtLink>
      </div>
      <template v-for="group in ['containers', 'areas'] as const" :key="group">
        <div v-if="sample[group].length" class="loot-list">
          <h4 class="fg-code">{{ group === 'containers' ? 'Container' : 'Area' }} <span>Found / opened</span></h4>
          <div v-for="row in sample[group]" :key="row.name" class="loot-link">
            <NuxtLink :to="group === 'areas' ? lootPage(sample.zone, row.name) : lootPage(sample.zone, '', row.name)">
              <span>{{ row.name }} <ArrowUpRight :size="13" aria-hidden="true" /></span>
              <b>{{ format(row.count) }} / {{ format(row.total) }}</b>
              <strong>{{ sampleRate(row.count, row.total) }}</strong>
            </NuxtLink>
            <NuxtLink v-if="group === 'areas' && mapForLootArea(sample.zone, row.name)" class="map-shortcut" :to="mapForLootArea(sample.zone, row.name)!" :aria-label="'Show ' + row.name + ' on map'" title="Show area on map"><MapPin :size="16" /></NuxtLink>
          </div>
        </div>
      </template>
      <details class="old-sample">
        <summary>How these spots were chosen</summary>
        <p class="fg-quiet" v-if="pair">The map suggestion has the most finds for a single container type in a mapped area, with at least 2 finds and 10 openings.</p>
        <p class="fg-quiet">The lists rank observed shares with 30+ openings per container type or 40+ per area. Some drops went unidentified. Actual loot varies.</p>
      </details>
    </template>
    <details v-if="legacy" :open="!sample" class="old-sample">
      <summary>Pre-season Hajin sample</summary>
      <p v-if="legacy.containers.length">{{ legacy.containers.join(' · ') }}</p>
      <p v-if="legacy.places?.length">{{ legacy.places.join(' · ') }}</p>
      <p class="fg-quiet">{{ format(legacy.finds) }} {{ legacy.finds === 1 ? 'find' : 'finds' }} across 10,376 containers. <a :href="'https://codcentral.net/blog/mw4-dmz-loot-data/#' + legacy.anchor" target="_blank" rel="noopener noreferrer">Original table ↗</a></p>
    </details>
    <p class="fg-quiet">Adapted from <a href="https://codcentral.net/blog/mw4-dmz-loot-data/" target="_blank" rel="noopener noreferrer">COD Central</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a><span v-if="sample"> · Season 1, Nov 10–28</span></p>
  </section>
</template>

<style scoped>
.loot-evidence header, .loot-list h4, .loot-link, .loot-link a { display: flex; align-items: center; justify-content: space-between; gap: .5rem; }
.loot-evidence header { flex-wrap: wrap; }
.loot-evidence header h3 { margin: 0; }
.loot-evidence button { min-height: 2.25rem; padding: .36rem .7rem; }
.loot-pair { background: #101316; padding: .8rem 1rem; border-radius: .35rem; margin-top: .85rem; }
.loot-pair a { display: inline-flex; align-items: center; gap: .35rem; font-size: .83rem; min-height: 1.8rem; }
.loot-pair a:first-child { font-weight: 600; font-size: .92rem; }
.loot-pair p { font-size: .82rem; color: var(--dz-ink-2); margin: .1rem 0; }
.loot-list { margin-block: .9rem; }
.loot-list h4 { color: var(--dz-muted); margin-bottom: .15rem; font-size: .64rem; }
.loot-link { font-size: .84rem; }
.loot-link + .loot-link { border-top: 1px solid var(--dz-line); }
.loot-link a { min-height: 2.6rem; }
.loot-evidence .loot-list .loot-link a { color: var(--dz-ink-2); text-decoration: none; }
.loot-evidence .loot-list .loot-link a:hover span { color: var(--dz-accent); }
.loot-link a:first-child { flex: 1; }
.loot-link span { flex: 1; line-height: 1.25; }
.loot-link svg { display: inline; color: var(--dz-accent); }
.loot-link b, .loot-link strong { font: 500 .76rem var(--fg-mono); white-space: nowrap; }
.loot-link b { color: var(--dz-muted); }
.loot-link strong { min-width: 3.2rem; text-align: right; }
.loot-link .map-shortcut { justify-content: center; width: 2.35rem; }
.loot-link a:hover { color: var(--dz-accent); }
.old-sample { margin-top: .75rem; font-size: .83rem; }
.old-sample summary { padding: .32rem 0; cursor: pointer; }
@media (max-width: 360px) {
  .loot-link b { font-size: .65rem; }
  .loot-link strong { min-width: auto; }
}
</style>
