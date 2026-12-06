<script setup lang="ts">
import { dmzOrders, dmzStations } from '#shared/dmz.mjs'
import { dmzKeys, rankKey } from '#shared/dmz-keys.mjs'
import { vaultStops, x01Facilities, x01PointForSite, x01PointSources, rankX01Point } from '#shared/dmz-x01-points.mjs'
import { x01KeySources } from '#shared/dmz-x01-keys.mjs'
import { x01Areas, x01Floors, x01Matches, x01Sources, x01Approaches, x01FloorFor } from '#shared/dmz-x01.mjs'

const icon = dmzStations.find(s => s.id === 'x01')!.icon
const route = useRoute()
const router = useRouter()
const search = ref('')
const section = ref<HTMLElement>()
// The shared router keeps scroll on query-only changes. A destination chosen
// from the floor index can be a full screen below the plan on a phone.
watch(() => [route.query.area, route.query.site, route.query.floor], () => {
  if (route.hash === '#areas' && section.value && section.value.getBoundingClientRect().top < 60) {
    section.value.scrollIntoView({ block: 'start' })
  }
}, { flush: 'post' })
const keys = dmzKeys.filter(key => key.area === 'x01')
const sites = keys.flatMap(key => key.rooms.map(room => ({
  lookup: { ...key, rooms: [room] }, id: room.report, area: room.x01Area, name: key.name, key: key.id, where: room.where, summary: key.summary,
})))
const site = computed(() => sites.find(s => s.id === route.query.site))
const point = computed(() => x01PointForSite(route.query.site))
const relatedKeys = computed(() => sites.filter(s => point.value?.keySites?.includes(s.id) && s.key !== site.value?.key))
const alternativeSites = computed(() => sites.filter(s =>
  s.id !== site.value?.id && !point.value?.keySites?.includes(s.id) &&
  (s.key === site.value?.key || relatedKeys.value.some(k => k.key === s.key))))
const encodedRooms = computed(() => sites.filter(s => point.value?.makes?.includes(s.id)))
const encoder = computed(() => x01Facilities.find(p => site.value && p.makes?.includes(site.value.id)))
const relatedOrders = computed(() => dmzOrders.filter(order => point.value?.orders?.includes(order.id)))
const selected = computed(() => x01Areas.find(a => a.id === (point.value?.area || site.value?.area || route.query.area)))
const floor = computed(() => x01FloorFor(selected.value, route.query.floor))
const visible = computed(() => x01Areas.filter(a => a.floor === floor.value || a.id === 'power-generators'))
const nearby = computed(() => sites.filter(s => s.area === selected.value?.id))
const doors = computed(() => sites.filter(s => visible.value.some(a => a.id === s.area) && Object.hasOwn(x01Approaches, s.id)))
const facilities = computed(() => x01Facilities.filter(p => visible.value.some(a => a.id === p.area)))
const markers = computed(() => point.value?.level ? [point.value] : [
  ...doors.value.map(s => ({ id: s.id, area: s.area, name: s.name, kind: 'door', precision: 'Approximate approach', at: x01Approaches[s.id as keyof typeof x01Approaches] })),
  ...facilities.value.filter(p => !p.level),
])
const matches = computed(() => x01Matches(search.value, keys))
// A key and its mapped approach can match different words in the same query.
// Show that destination once, under the best matching name. Keep distinct
// destinations for cards used at more than one shaft or encoder.
const matchingSites = computed(() => {
  const query = search.value.trim()
  if (!query) return []
  const ranked = [
    ...sites.map(site => ({ site, score: rankKey(site.lookup, query) })),
    ...x01Facilities.map(site => ({ site, score: rankX01Point(site, query) })),
  ].filter(hit => hit.score > 0).sort((a, b) => b.score - a.score)
  const seen = new Set<string>()
  return ranked.map(hit => hit.site).filter(site => {
    const id = x01PointForSite(site.id)?.id || site.id
    if (seen.has(id)) return false
    seen.add(id)
    return true
  })
})
const target = (area?: string, site?: string, level = floor.value) => ({
  path: '/dmz/x01', query: { area, site, floor: !area || area === 'power-generators' ? level : undefined }, hash: '#areas',
})
function select(area: string, site?: string) {
  search.value = ''
  router.push(target(area, site))
}
function track(key: string) {
  const multi = (keys.find(k => k.id === key)?.rooms.length || 0) > 1
  return { path: '/dmz/stash', query: multi ? { q: point.value?.name } : {}, hash: '#key-' + key }
}
const entrance = '/dmz/hajin?pin=x01-elevator-entrance#map'
const orders = '/dmz/orders#page-x01-1-5'
</script>

<template>
  <div class="dmz-page x01">
    <DmzPageHead title="X01 Black Site" :icon="icon" status="Extreme threat · Free Roam · Always Contested">
      <p>Deploy from the FOB or gather in the <NuxtLink :to="entrance">Hajin freight elevator near B0</NuxtLink>. X01 allows PvP even after a Neutral deployment.</p>
    </DmzPageHead>
    <section id="areas" ref="section" class="dmz-section">
      <label class="lookup"><span class="sr-only">Search both X01 floors</span>
        <input v-model="search" type="search" placeholder="Room, key, station or grid" autocomplete="off">
      </label>
      <div v-if="search.trim()" class="matches">
        <p v-if="!matches.length && !matchingSites.length" role="status">No matches on either floor.</p>
        <NuxtLink v-for="s in matchingSites" :key="s.id" :to="target(s.area, s.id)" @click="search = ''">{{ s.name }} · {{ x01Areas.find(a => a.id === s.area)?.name }}</NuxtLink>
        <NuxtLink v-for="a in matches" :key="a.id" :to="target(a.id)" @click="search = ''">{{ a.name }} · {{ a.grid }}</NuxtLink>
      </div>
      <nav aria-label="X01 floor" class="floors">
        <NuxtLink v-for="f in x01Floors" :key="f.id" :to="target(undefined, undefined, f.id)" :aria-current="floor === f.id ? 'true' : undefined">{{ f.name }}</NuxtLink>
      </nav>
      <nav v-if="selected?.id === 'deep-vault'" class="vault-nav" aria-label="Deep Vault entrance and stacked rooms">
        <NuxtLink v-for="stop in vaultStops" :key="stop.id" :to="target(stop.area, stop.keySites?.[0] || stop.id)"
          :aria-label="stop.level ? stop.name + ' · ' + stop.level : stop.name" :aria-current="point?.id === stop.id ? 'location' : undefined">
          {{ stop.tab || 'Gate' }}
        </NuxtLink>
      </nav>
      <div class="layout">
        <div class="map">
          <p v-if="point" class="waypoint"><strong>{{ point.name }}</strong> · {{ point.level ? point.level + ' · Approx. approach' : point.grid + ' · ' + point.precision }}<br>
            {{ point.where }}
          </p>
          <p v-else-if="site" class="waypoint"><strong>{{ site.name }}</strong> · {{ Object.hasOwn(x01Approaches, site.id) ? 'Approximate approach' : selected?.name + ' area only' }}<br>{{ site.where }}</p>
          <DmzX01Map :floor="floor" :interior="!!point?.level" :area="selected?.id" :site="point?.id || site?.id" :markers="markers" @select="select" @change="router.push(target(undefined, undefined, $event))" />
          <p v-if="point?.level" class="legend">The diamond marks the player in a room capture. The game uses one outline for these levels. Walls can differ.</p>
          <p v-else class="legend">Zoom for <b>◆</b> approaches, <b>■</b> stations, <b>↗</b> possible lifts, <b>◎</b> search areas and ⇅ stairs. Check the game for exact doors.</p>
        </div>
        <article class="readout" aria-live="polite">
          <template v-if="selected">
            <NuxtLink class="back" :to="site || point ? target(selected.id) : target()">{{ site || point ? 'Nearby locations' : 'Floor index' }}</NuxtLink>
            <p class="dmz-mono">{{ selected.name }} · {{ point?.grid || selected.grid }}</p>
            <template v-if="point">
              <h2>{{ point.name }}</h2>
              <NuxtLink v-if="site" :to="track(site.key)">Track {{ site.name }} →</NuxtLink>
              <template v-for="s in relatedKeys" :key="s.id">
                <NuxtLink :to="track(s.key)">Track {{ s.name }} →</NuxtLink>
              </template>
              <NuxtLink v-for="s in alternativeSites" :key="s.id" :to="target(s.area, s.id)">Also at {{ x01PointForSite(s.id)?.name || s.name }} →</NuxtLink>
              <NuxtLink v-for="s in encodedRooms" :key="s.id" :to="target(s.area, s.id)">Find {{ s.name }} →</NuxtLink>
              <NuxtLink v-if="point.id === 'field-printer'" to="/dmz/printer?station=x01">X01 recipes →</NuxtLink>
              <NuxtLink v-for="order in relatedOrders" :key="order.id" :to="'/dmz/orders#order-' + order.id">Order · {{ order.name }} →</NuxtLink>
              <details>
                <summary>Location evidence</summary>
                <a v-for="source in point.sources" :key="source" :href="x01PointSources[source][1]">{{ x01PointSources[source][0] }}</a>
              </details>
            </template>
            <template v-else-if="site">
              <h2>{{ site.name }}</h2>

              <p>{{ site.summary }}</p>
              <NuxtLink v-if="encoder" :to="target(encoder.area, encoder.id)">Make this card at the {{ encoder.name }} →</NuxtLink>
              <NuxtLink :to="track(site.key)">Track this key →</NuxtLink>
            </template>
            <template v-else>
              <h2>{{ selected.hint }}</h2>
              <p>{{ selected.detail }}</p>
              <NuxtLink v-for="p in facilities.filter(p => p.area === selected?.id && !p.keySites?.length && !p.level)" :key="p.id" :to="target(p.area, p.id)">{{ p.name }} →</NuxtLink>
              <NuxtLink v-for="s in nearby" :key="s.id" :to="target(s.area, s.id)">{{ s.name }} · {{ x01PointForSite(s.id)?.name || (Object.hasOwn(x01Approaches, s.id) ? 'show approach' : 'directions') }} →</NuxtLink>
            </template>
          </template>
          <template v-else>
            <h2>On this floor</h2>
            <nav class="index" aria-label="Floor areas">
              <NuxtLink v-for="a in visible" :key="a.id" :to="target(a.id)">{{ a.name }}</NuxtLink>
            </nav>
            <h3>Stations, exits and objectives</h3>
            <NuxtLink v-for="p in facilities.filter(p => !p.level)" :key="p.id" :to="target(p.area, p.id)">{{ p.name }} · {{ p.grid }} →</NuxtLink>
            <template v-if="floor === 'vault'">
              <h3>Inside Deep Vault</h3>
              <NuxtLink v-for="p in facilities.filter(p => p.level)" :key="p.id" :to="target(p.area, p.keySites?.[0] || p.id)">{{ p.name }} · {{ p.level }} →</NuxtLink>
            </template>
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
      <p>Gold diamonds mark approaches estimated from room footage and map pings. Stations, exits and search areas link to their own evidence. Archive Closet opens its surrounding area. Deep Vault room views use a common footprint. Only the selected level’s observation is shown. Exit lifts vary by match. Guides sometimes use adjacent grid squares. Check the room sign.</p>
      <ul><li v-for="[name, url] in x01Sources" :key="url"><a :href="url">{{ name }}</a></li>
        <li v-for="s in x01KeySources" :key="s.url"><a :href="s.url">{{ s.label }}</a></li>
      </ul>
    </details>
  </div>
</template>

<style scoped>
.x01 p { max-width: 68ch; line-height: 1.45; margin: .55rem 0; }
.x01 a { color: var(--dz-accent); text-decoration: underline; text-underline-offset: .2em; }
#areas { font-family: system-ui, sans-serif; scroll-margin-top: 4rem; }
.lookup { display: grid; }
.lookup input { background: #101615; border: 1px solid var(--dz-line-strong); color: var(--dz-ink); padding: .75rem; font-size: 1rem; min-width: 0; }
.matches a, .readout a, .evidence a { display: block; padding: .65rem 0; }
.floors { display: flex; gap: .35rem; margin: .5rem 0; }
.floors a { flex: 1; text-align: center; border: 1px solid var(--dz-line-strong); background: #141c1b; color: var(--dz-ink); text-decoration: none; padding: .7rem .2rem; }
.floors a[aria-current] { border-color: var(--dz-accent); background: #362e1f; box-shadow: inset 0 -3px var(--dz-accent); }
.vault-nav { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: .2rem; margin-bottom: .45rem; }
.vault-nav a { display: grid; place-items: center; min-height: 44px; border: 1px solid var(--dz-line-strong); background: #141c1b; text-decoration: none; font-size: .92rem; }
.vault-nav a[aria-current] { background: #ffd17d; color: #151a19; font-weight: 750; }
.layout { display: grid; grid-template-columns: minmax(0, 2fr) minmax(16rem, 1fr); align-items: start; gap: 1rem; margin-bottom: .8rem; }
.x01 .waypoint { max-width: none; padding: .5rem .7rem; background: #182525; font-size: .93rem; }
.legend { font-size: .88rem; color: var(--dz-muted); }
.legend b, .readout .dmz-mono { color: var(--dz-accent); }
.readout { padding: .85rem; background: #141c1b; border-left: 3px solid var(--dz-accent); }
.readout h2 { font-size: 1.24rem; font-weight: 700; margin: .3rem 0; }
.readout h3 { margin-top: .8rem; font-weight: 650; }
.readout .back { font-size: .88rem; padding: 0 0 .45rem; }
.index { display: grid; grid-template-columns: 1fr 1fr; gap: .1rem .5rem; }
summary { cursor: pointer; min-height: 44px; font-weight: 650; }
.readout details { margin-top: .5rem; font-size: .9rem; }
@media (max-width: 760px) {
  .layout { grid-template-columns: minmax(0, 1fr); gap: .25rem; }
  .floors { font-size: .88rem; }
  .readout { padding: .65rem .85rem; }
}
</style>
