<script setup lang="ts">
import { dmzStations } from '#shared/dmz.mjs'
import { dmzKeys, rankKey } from '#shared/dmz-keys.mjs'
import { x01KeySources } from '#shared/dmz-x01-keys.mjs'
import { x01Areas, x01Floors, x01Matches, x01Sources, x01Approaches, x01FloorFor } from '#shared/dmz-x01.mjs'

const icon = dmzStations.find(s => s.id === 'x01')!.icon
const route = useRoute()
const router = useRouter()
const search = ref('')
const keys = dmzKeys.filter(key => key.area === 'x01')
const sites = keys.flatMap(key => key.rooms.map(room => ({
  lookup: { ...key, rooms: [room] }, id: room.report, area: room.x01Area, name: key.name, key: key.id, where: room.where, summary: key.summary,
})))
const site = computed(() => sites.find(s => s.id === route.query.site))
const selected = computed(() => x01Areas.find(a => a.id === (site.value?.area || route.query.area)))
const floor = computed(() => x01FloorFor(selected.value, route.query.floor))
const visible = computed(() => x01Areas.filter(a => a.floor === floor.value || a.id === 'power-generators'))
const nearby = computed(() => sites.filter(s => s.area === selected.value?.id))
const doors = computed(() => sites.filter(s => visible.value.some(a => a.id === s.area) && Object.hasOwn(x01Approaches, s.id)))
const matches = computed(() => x01Matches(search.value, keys))
const matchingSites = computed(() => search.value.trim()
  ? sites.map(site => ({ site, score: rankKey(site.lookup, search.value) }))
    .filter(hit => hit.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(hit => hit.site)
  : [])
const target = (area?: string, site?: string, level = floor.value) => ({
  path: '/dmz/x01', query: { area, site, floor: !area || area === 'power-generators' ? level : undefined }, hash: '#areas',
})
function select(area: string, site?: string) {
  search.value = ''
  router.push(target(area, site))
}
const entrance = '/dmz/hajin?pin=x01-elevator-entrance#map'
const orders = '/dmz/orders#page-x01-1-5'
</script>

<template>
  <div class="dmz-page x01">
    <DmzPageHead title="X01 Black Site" :icon="icon" status="Extreme threat · Free Roam · Always Contested">
      <p>Deploy from the FOB or gather in the <NuxtLink :to="entrance">Hajin freight elevator near B0</NuxtLink>. X01 allows PvP even after a Neutral deployment.</p>
    </DmzPageHead>
    <section id="areas" class="dmz-section">
      <label class="lookup"><span class="sr-only">Search both X01 floors</span>
        <input v-model="search" type="search" placeholder="Room, key, boss or grid" autocomplete="off">
      </label>
      <div v-if="search.trim()" class="matches">
        <p v-if="!matches.length && !matchingSites.length" role="status">No matches on either floor.</p>
        <NuxtLink v-for="s in matchingSites" :key="s.id" :to="target(s.area, s.id)" @click="search = ''">{{ s.name }} · {{ x01Areas.find(a => a.id === s.area)?.name }}</NuxtLink>
        <NuxtLink v-for="a in matches" :key="a.id" :to="target(a.id)" @click="search = ''">{{ a.name }} · {{ a.grid }}</NuxtLink>
      </div>
      <nav aria-label="X01 floor" class="floors">
        <NuxtLink v-for="f in x01Floors" :key="f.id" :to="target(undefined, undefined, f.id)" :aria-current="floor === f.id ? 'true' : undefined">{{ f.name }}</NuxtLink>
      </nav>
      <div class="layout">
        <div class="map">
          <p v-if="site" class="waypoint"><strong>{{ site.name }}</strong> · {{ Object.hasOwn(x01Approaches, site.id) ? 'Approximate approach' : selected?.name + ' area only' }}<br>{{ site.where }}</p>
          <DmzX01Map :floor="floor" :area="selected?.id" :site="site?.id" :doors="doors" @select="select" @change="router.push(target(undefined, undefined, $event))" />
          <p class="legend">Zoom in for <b>◆</b> door approaches and ⇅ stairs. Simplified plan. Check the game for exact doors and open routes.</p>
        </div>
        <article class="readout" aria-live="polite">
          <template v-if="selected">
            <NuxtLink class="back" :to="site ? target(selected.id) : target()">{{ site ? 'All area keys' : 'Floor index' }}</NuxtLink>
            <p class="dmz-mono">{{ selected.name }} · {{ selected.grid }}</p>
            <template v-if="site">
              <h2>{{ site.name }}</h2>

              <p>{{ site.summary }}</p>
              <NuxtLink :to="'/dmz/stash#key-' + site.key">Track this key →</NuxtLink>
            </template>
            <template v-else>
              <h2>{{ selected.hint }}</h2>
              <p>{{ selected.detail }}</p>
              <NuxtLink v-for="s in nearby" :key="s.id" :to="target(s.area, s.id)">{{ s.name }} · {{ Object.hasOwn(x01Approaches, s.id) ? 'show approach' : 'directions' }} →</NuxtLink>
            </template>
          </template>
          <template v-else>
            <h2>On this floor</h2>
            <nav class="index" aria-label="Floor areas">
              <NuxtLink v-for="a in visible" :key="a.id" :to="target(a.id)">{{ a.name }}</NuxtLink>
            </nav>
            <h3>Door approaches</h3>
            <NuxtLink v-for="d in doors" :key="d.id" :to="target(d.area, d.id)">{{ d.name }} →</NuxtLink>
          </template>
        </article>
      </div>
      <NuxtLink :to="orders">Track X01 Orders →</NuxtLink>
    </section>
    <details class="dmz-section">
      <summary>Exits and transfers</summary>
      <p>Check the live Tac-Map for active lifts near Tech Lab, between Production Assembly and Data Center, south of Motor Pool or east of the generators. Call the lift and stay inside.</p>
      <p>A Staff Emergency Exfil Keycard can open a shaft near Medical Wing or Cargo Bay. The generator gate has separate requirements.</p>
    </details>
    <details class="dmz-section evidence">
      <summary>Sources and map accuracy</summary>
      <p>Checked 6 December 2026. CodWiki drew these plans using landmarks visible in both sets of Tac-Map captures. The striped spaces and interior blocks help orient you. Small partitions, openings and changes in elevation are simplified. The two floors share a scale and alignment.</p>
      <p>Gold diamonds estimate where players stood in six COD Central door screenshots. Other keys point to a named area. Deep Vault has additional lab levels beyond the mapped approach. Guides sometimes use adjacent grid squares. Check the room sign.</p>
      <ul><li v-for="[name, url] in x01Sources" :key="url"><a :href="url">{{ name }}</a></li>
        <li v-for="s in x01KeySources" :key="s.url"><a :href="s.url">{{ s.label }}</a></li>
      </ul>
    </details>
  </div>
</template>

<style scoped>
.x01 p { max-width: 68ch; line-height: 1.45; margin: .55rem 0; }
.x01 a { color: var(--dz-accent); text-decoration: underline; text-underline-offset: .2em; }
#areas { scroll-margin-top: 4rem; }
.lookup { display: grid; }
.lookup input { background: #101615; border: 1px solid var(--dz-line-strong); color: var(--dz-ink); padding: .75rem; font-size: 1rem; min-width: 0; }
.matches a, .readout a, .evidence a { display: block; padding: .65rem 0; }
.floors { display: flex; gap: .35rem; margin: .5rem 0; }
.floors a { flex: 1; text-align: center; border: 1px solid var(--dz-line-strong); background: #141c1b; color: var(--dz-ink); text-decoration: none; padding: .7rem .2rem; }
.floors a[aria-current] { border-color: var(--dz-accent); background: #362e1f; box-shadow: inset 0 -3px var(--dz-accent); }
.layout { display: grid; grid-template-columns: minmax(0, 2fr) minmax(16rem, 1fr); align-items: start; gap: 1rem; margin-bottom: .8rem; }
.waypoint { padding: .5rem .7rem; background: #182525; font-size: .93rem; }
.legend { font-size: .88rem; color: var(--dz-muted); }
.legend b, .readout .dmz-mono { color: var(--dz-accent); }
.readout { padding: .85rem; background: #141c1b; border-left: 3px solid var(--dz-accent); }
.readout h2 { font-size: 1.24rem; font-weight: 700; margin: .3rem 0; }
.readout h3 { margin-top: .8rem; font-weight: 650; }
.readout .back { font-size: .88rem; padding: 0 0 .45rem; }
.index { display: grid; grid-template-columns: 1fr 1fr; gap: .1rem .5rem; }
summary { cursor: pointer; min-height: 44px; font-weight: 650; }
@media (max-width: 760px) {
  .layout { grid-template-columns: minmax(0, 1fr); gap: .25rem; }
  .floors { font-size: .88rem; }
  .readout { padding: .65rem .85rem; }
}
</style>
