<script setup lang="ts">
import { dmzOrders, dmzStations } from '#shared/dmz.mjs'
import { dmzKeys, rankKey } from '#shared/dmz-keys.mjs'
import { vaultStops, x01Facilities, x01PointForSite, x01PointSources, rankX01Point } from '#shared/dmz-x01-points.mjs'
import { x01KeySources } from '#shared/dmz-x01-keys.mjs'
import { x01Areas, x01Floors, x01Matches, x01Sources, x01Approaches, x01FloorFor, x01FloorStairs, x01Square } from '#shared/dmz-x01.mjs'

import { X01_LAYER_PREF, encodeX01Layers, parseX01Layers, matchesX01Layers, x01Layers, x01MarkerLayers } from '#shared/dmz-x01-layers.mjs'

const icon = dmzStations.find(s => s.id === 'x01')!.icon
const route = useRoute()
const router = useRouter()
const search = ref('')
const section = ref<HTMLElement>()
const expanded = ref(false)
const savedLayers = ref<string[] | null>(null)
const layers = computed(() => route.query.layers === undefined ? savedLayers.value : parseX01Layers(route.query.layers))
const full = ref<HTMLDialogElement>()
watch(expanded, async open => {
  await nextTick()
  if (open) full.value?.showModal()
  else full.value?.close()
  section.value?.querySelector<HTMLButtonElement>('.expand')?.focus({ preventScroll: true })
  if (!open) section.value?.scrollIntoView({ block: 'start' })
})
onMounted(() => {
  try { savedLayers.value = parseX01Layers(localStorage.getItem(X01_LAYER_PREF)) } catch {}
})
// The shared router keeps scroll on query-only changes. A destination chosen
// from the floor index can be a full screen below the plan on a phone.
watch(() => [route.query.area, route.query.site, route.query.floor], () => {
  if (expanded.value && section.value) { section.value.scrollTop = 0; return }
  if (route.hash === '#areas' && section.value && (currentId.value || section.value.getBoundingClientRect().top < 60)) {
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
const picturedKey = computed(() => site.value || relatedKeys.value[0])
const alternativeSites = computed(() => sites.filter(s =>
  s.id !== site.value?.id && !point.value?.keySites?.includes(s.id) &&
  (s.key === site.value?.key || relatedKeys.value.some(k => k.key === s.key))))
const encodedRooms = computed(() => sites.filter(s => point.value?.makes?.includes(s.id)))
const encoder = computed(() => x01Facilities.find(p => site.value && p.makes?.includes(site.value.id)))
const relatedOrders = computed(() => dmzOrders.filter(order => point.value?.orders?.includes(order.id)))
const selected = computed(() => x01Areas.find(a => a.id === (point.value?.area || site.value?.area || route.query.area)))
const floor = computed(() => point.value?.floor || x01FloorFor(selected.value, route.query.floor))
const currentId = computed(() => point.value?.id || site.value?.id)
const areasOn = (f: string) => x01Areas.filter(a => a.floor === f || a.id === 'power-generators')
const visible = computed(() => areasOn(floor.value))
const nearby = computed(() => sites.filter(s => s.area === selected.value?.id))
const doors = sites.filter(s => Object.hasOwn(x01Approaches, s.id)).map(s => ({
  id: s.id, area: s.area, name: s.name, kind: 'door', precision: 'Approximate approach',
  at: x01Approaches[s.id as keyof typeof x01Approaches],
}))
const floorOf = (p: { area?: string, floor?: string }) => p.floor || x01Areas.find(a => a.id === p.area)?.floor
const onFloor = (f: string) => [...doors, ...x01Facilities.filter(p => !p.level)].filter(p => floorOf(p) === f)
const facilities = computed(() => x01Facilities.filter(p => floorOf(p) === floor.value))
const filtered = (f: string) => onFloor(f).filter(p => matchesX01Layers(p, layers.value))
const markers = computed(() => point.value?.level ? [point.value] : onFloor(floor.value)
  .filter(p => p.id === currentId.value || matchesX01Layers(p, layers.value)))
const enabled = (id: string) => layers.value === null || layers.value.includes(id)
const counts = Object.fromEntries(x01Floors.map(({ id }) => {
  const count: Record<string, number> = { area: areasOn(id).length, stairs: x01FloorStairs(id).length }
  for (const p of onFloor(id)) for (const layer of x01MarkerLayers(p)) count[layer] = (count[layer] || 0) + 1
  return [id, count]
}))
const total = (f: string) => filtered(f).length + (enabled('area') ? counts[f]!.area! : 0) + (enabled('stairs') ? counts[f]!.stairs! : 0)
const indexGroups = computed(() => x01Layers.filter(l => enabled(l.id)).map(layer => ({
  ...layer, items: filtered(floor.value).filter(p => x01MarkerLayers(p).find(enabled) === layer.id),
})).filter(group => group.items.length))
const approachGrid = computed(() => {
  const at = x01Approaches[site.value?.id as keyof typeof x01Approaches]
  return at && x01Square(at)
})
const quick = x01Layers.filter(l => ['keys', 'exit', 'ammo', 'encounter'].includes(l.id))
const isolated = (id: string) => layers.value?.length === 1 && layers.value[0] === id
function applyFilters(ids: string[] | null, nextFloor: string) {
  search.value = ''
  savedLayers.value = ids
  const encoded = encodeX01Layers(ids)
  try { localStorage.setItem(X01_LAYER_PREF, encoded) } catch {}
  router.replace({ path: '/dmz/x01', query: { floor: nextFloor, layers: encoded }, hash: '#areas' })
}
const matchedAreas = computed(() => x01Matches(search.value, keys))
const exactArea = computed(() => matchedAreas.value.find(a => a.name.toLowerCase() === search.value.trim().toLowerCase()))
const matches = computed(() => matchedAreas.value.filter(a => a !== exactArea.value))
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
  path: '/dmz/x01', query: { area, site, layers: route.query.layers, floor: x01PointForSite(site)?.floor || (!area || area === 'power-generators' ? level : undefined) }, hash: '#areas',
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
    <dialog id="x01-full" ref="full" aria-label="Expanded X01 map" @cancel.prevent="expanded = false" />
    <Teleport to="#x01-full" :disabled="!expanded">
    <section id="areas" ref="section" class="dmz-section" :class="{ expanded }">
      <div class="toolbar">
        <label class="lookup"><span class="sr-only">Search both X01 floors</span>
          <input v-model="search" type="search" placeholder="Search X01" title="Room, key, location or grid" autocomplete="off">
        </label>
        <DmzX01Filters :layers="layers" :floor="floor" :counts="counts" @apply="applyFilters" />
        <button type="button" class="expand" :aria-label="expanded ? 'Close expanded map' : 'Expand map'" :title="expanded ? 'Close expanded map' : 'Expand map'" :aria-pressed="expanded" @click="expanded = !expanded">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path :d="expanded ? 'M4 9h5V4m11 5h-5V4M4 15h5v5m11-5h-5v5' : 'M4 9V4h5m6 0h5v5M4 15v5h5m11-5v5h-5'" /></svg>
        </button>
      </div>
      <div v-if="search.trim()" class="matches">
        <NuxtLink v-if="exactArea" :to="target(exactArea.id)" @click="search = ''">{{ exactArea.name }} · {{ exactArea.grid }}</NuxtLink>
        <p v-if="!exactArea && !matches.length && !matchingSites.length" role="status">No matches on either floor.</p>
        <NuxtLink v-for="s in matchingSites" :key="s.id" :to="target(s.area, s.id)" @click="search = ''">{{ s.name }} · {{ x01Areas.find(a => a.id === s.area)?.name }} · {{ floorOf(s) === 'vault' ? 'Lower' : 'Upper' }}</NuxtLink>
        <NuxtLink v-for="a in matches" :key="a.id" :to="target(a.id)" @click="search = ''">{{ a.name }} · {{ a.grid }}</NuxtLink>
      </div>
      <nav aria-label="X01 floor" class="floors">
        <NuxtLink v-for="f in x01Floors" :key="f.id" :to="target(undefined, undefined, f.id)" :aria-current="floor === f.id ? 'true' : undefined">{{ f.name }}<span v-if="layers !== null && !selected" class="count"> {{ total(f.id) }}</span></NuxtLink>
      </nav>
      <nav v-if="!selected && !search.trim()" aria-label="Quick filters" class="quick">
        <button v-for="l in quick" :key="l.id" type="button" :aria-pressed="isolated(l.id)" @click="applyFilters(isolated(l.id) ? null : [l.id], floor)">
          <span aria-hidden="true" :style="{ color: l.color }">{{ l.symbol }}</span>{{ l.short }} <small>{{ counts[floor]?.[l.id] || 0 }}</small>
        </button>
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
          <p v-else-if="site" class="waypoint"><strong>{{ site.name }}</strong> · {{ approachGrid ? approachGrid + ' · Approximate approach' : selected?.name + ' area only' }}<br>{{ site.where }}</p>
          <p v-if="layers !== null && !selected && !total(floor)" class="empty">No markers selected on this floor. Switch floors or <button type="button" @click="applyFilters(null, floor)">reset filters</button>.</p>
          <DmzX01Map :floor="floor" :interior="!!point?.level" :area="selected?.id" :site="point?.id || site?.id" :markers="markers" :layers="layers" @select="select" @change="router.push(target(undefined, undefined, $event))" />
          <p v-if="point?.level" class="legend">The diamond marks the player in a room capture. The game uses one outline for these levels. Walls can differ.</p>
          <p v-else-if="layers !== null" class="legend">{{ total(floor) }} {{ total(floor) === 1 ? 'matching marker' : 'matching markers' }}. {{ selected ? 'Your selection stays visible.' : 'Search covers both floors.' }} <button type="button" @click="applyFilters(null, floor)">Reset filters</button></p>
          <p v-else class="legend">Zoom for detail. Tap a number for nearby locations or ⇅ to switch floors.</p>
        </div>
        <article class="readout" aria-live="polite">
          <template v-if="selected">
            <NuxtLink class="back" :to="site || point ? target(selected.id) : target()">{{ site || point ? 'Nearby locations' : 'Floor index' }}</NuxtLink>
            <p class="dmz-mono">{{ selected.name }} · {{ point?.grid || approachGrid || selected.grid }}</p>
            <DmzItemArt v-if="picturedKey" :item-id="picturedKey.key" :name="picturedKey.name" />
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
            <nav v-if="enabled('area')" class="index" aria-label="Floor areas">
              <NuxtLink v-for="a in visible" :key="a.id" :to="target(a.id)">{{ a.name }}</NuxtLink>
            </nav>
            <p v-if="enabled('stairs') && layers !== null">Select a ⇅ on the map to view the other floor at that position.</p>
            <template v-for="group in indexGroups" :key="group.id">
              <h3><span aria-hidden="true" :style="{ color: group.color }">{{ group.symbol }}</span> {{ group.name }}</h3>
              <NuxtLink v-for="p in group.items" :key="p.id" :to="target(p.area, p.id)">{{ p.name }} · {{ x01Square(p.at) }} →</NuxtLink>
            </template>
            <template v-if="floor === 'vault' && enabled('keys')">
              <h3>Inside Deep Vault</h3>
              <NuxtLink v-for="p in facilities.filter(p => p.level)" :key="p.id" :to="target(p.area, p.keySites?.[0] || p.id)">{{ p.name }} · {{ p.level }} →</NuxtLink>
            </template>
          </template>
        </article>
      </div>
      <NuxtLink :to="orders">Track X01 Orders →</NuxtLink>
    </section>
    </Teleport>
    <details class="dmz-section">
      <summary>Exits and transfers</summary>
      <p>Check the live Tac-Map for active lifts near Tech Lab, between Production Assembly and Data Center, or south of Motor Pool. Reports also place a lift east of the generators near I3, but disagree on the floor. Check in the match before heading there.</p>
      <p>A Staff Emergency Exfil Keycard can open a shaft near Medical Wing or Cargo Bay. The generator gate has separate requirements.</p>
    </details>
    <details class="dmz-section evidence">
      <summary>Sources and map accuracy</summary>
      <p>Checked 6 December 2026. CodWiki drew these plans using landmarks visible in both sets of Tac-Map captures. The brighter walls show the selected floor. Faint outlines show how the floors line up. Small partitions, openings and changes in elevation are simplified. The two floors share a scale and alignment.</p>
      <p>Gold diamonds mark approaches estimated from room footage and map pings. Stations, exits and search areas link to their own evidence. The question mark for Archive Closet marks the server rooms. Check upstairs for the door. Bosses roam and starts vary. Deep Vault room views use a common footprint. Only the selected level’s observation is shown. Exit lifts vary by match. Guides sometimes use adjacent grid squares. Check the room sign.</p>
      <ul><li v-for="[name, url] in x01Sources" :key="url"><a :href="url">{{ name }}</a></li>
        <li v-for="s in x01KeySources" :key="s.url"><a :href="s.url">{{ s.label }}</a></li>
      </ul>
    </details>
  </div>
</template>

<style scoped>
.x01 { font-family: system-ui, sans-serif; }
.x01 p { max-width: 68ch; line-height: 1.45; margin: .55rem 0; }
.x01 a { color: var(--dz-accent); text-decoration: underline; text-underline-offset: .2em; }
#areas { font-family: system-ui, sans-serif; scroll-margin-top: 4rem; }
.toolbar { display: grid; grid-template-columns: minmax(0,1fr) auto 44px; gap: .38rem; }
.expand { display: grid; place-items: center; min-height: 44px; border: 1px solid var(--dz-line-strong); border-radius: 7px; background: #101815; color: var(--dz-ink); cursor: pointer; }
.lookup { display: grid; min-width: 0; }
.count { margin-left: .25rem; font-size: .85em; color: var(--dz-teal); }
.legend button, .empty button { font: inherit; color: var(--dz-accent); text-decoration: underline; cursor: pointer; }
#x01-full { position: fixed; inset: 0; margin: 0; width: 100%; max-width: none; height: 100dvh; max-height: none; padding: 0; border: 0; background: #0a1212; color: inherit; }
#areas.expanded { height: 100%; margin: 0; padding: max(.55rem, env(safe-area-inset-top)) .6rem max(1rem, env(safe-area-inset-bottom)); overflow: auto; overscroll-behavior: contain; background: #0a1212; }
:global(body:has(#x01-full[open], #areas dialog[open])) { overflow: hidden; }
.expanded :deep(.canvas) { height: max(290px, calc(100dvh - 15rem)); }
.expanded .layout { grid-template-columns: minmax(0, 1fr) minmax(16rem, 21rem); }
.expanded .readout { max-height: calc(100dvh - 10rem); overflow: auto; }
@media (max-width: 760px) {
  .expanded .layout { grid-template-columns: minmax(0, 1fr); }
  .expanded .readout { max-height: none; }
}
.quick { display: flex; gap: .32rem; margin-bottom: .5rem; }
.quick button { display: inline-flex; gap: .35rem; align-items: center; justify-content: center; border: 1px solid var(--dz-line-strong); background: #101815; border-radius: 1.5rem; color: var(--dz-ink); padding: 0 .75rem; min-height: 44px; font: 600 .94rem/1.2 system-ui, sans-serif; cursor: pointer; }
.quick button:hover, .quick button[aria-pressed=true] { border-color: var(--dz-accent); background: #372d1b; }
.quick small { color: #a9c5bd; font-variant-numeric: tabular-nums; }
@media (max-width: 500px) {
  .quick button { flex: auto; padding: 0 .2rem; gap: .22rem; font-size: .87rem; }
  .quick span { display: none; }
}
.lookup input { background: #101615; border: 1px solid var(--dz-line-strong); color: var(--dz-ink); padding: .75rem; font: 1rem system-ui, sans-serif; min-width: 0; width: 100%; }
.matches { max-height: min(45dvh, 24rem); overflow: auto; overscroll-behavior: contain; }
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
.x01 .readout h2 { font-family: system-ui, sans-serif; font-size: 1.24rem; font-weight: 700; margin: .3rem 0; }
.readout h3 { margin-top: .8rem; font-weight: 650; }
.readout .back { font-size: .88rem; padding: 0 0 .45rem; }
.index { display: grid; grid-template-columns: 1fr 1fr; gap: .1rem .5rem; }
summary { cursor: pointer; min-height: 44px; font-weight: 650; }
.readout details { margin-top: .5rem; font-size: .9rem; }
@media (max-width: 760px) {
  .layout { grid-template-columns: minmax(0, 1fr); gap: .25rem; }
  #areas { scroll-margin-top: 4.5rem; }
  .floors { font-size: .88rem; }
  .readout { padding: .65rem .85rem; }
}
/* On phones keep the global shortcuts beside the page heading. Floating
   them over a selected destination blocks Filters and Expand. */
@media (max-width: 899px) {
  :global(.app-shell:has(.dmz-page.x01) :is(.sp-trigger.is-dmz, .settings-trigger)) { position: absolute; }
}
@media (max-width: 360px) {
  .floors a { font-size: .81rem; letter-spacing: -.01em; }
}
/* Leave the selected label above the raised phone dock on short screens. */
@media (max-width: 899px) and (max-height: 670px) {
  #areas:not(.expanded):has(.waypoint) { scroll-margin-top: 0; }
}
@media (max-width: 899px) and (max-height: 500px) {
  #areas:not(.expanded):has(.waypoint) { scroll-margin-top: -11rem; }
  .expanded:has(.waypoint) :deep(.canvas) { height: 62dvh; }
}
@media (min-width: 761px) and (max-height: 500px) {
  #areas { display: grid; grid-template-columns: 1fr 1fr; grid-auto-rows: max-content; gap: .25rem; scroll-margin-top: .3rem; align-content: start; }
  #areas > :not(.toolbar, .floors) { grid-column: 1/-1; }
  .floors { grid-area: 1/2; margin: 0; }
  .quick { margin: 0; }
  #areas:not(.expanded):has(.waypoint) { scroll-margin-top: -5rem; }
  #areas:not(.expanded) :deep(.canvas) { height: 51svh; min-height: 180px; }
  .expanded :deep(.canvas) { height: 68dvh; min-height: 200px; }
}
</style>
