<script setup lang="ts">
import { ArrowDown, ArrowLeft, ArrowUpRight, ChevronRight, Link2, MapPin, Search, X } from '@lucide/vue'
import { dmzOrders } from '#shared/dmz.mjs'
import { dmzKeys, rankKey } from '#shared/dmz-keys.mjs'
import { vaultStops, x01Facilities, x01PointForSite, x01PointSources, rankX01Point } from '#shared/dmz-x01-points.mjs'
import { x01KeySources } from '#shared/dmz-x01-keys.mjs'
import { x01Areas, x01Floors, x01Matches, x01Sources, x01Approaches, x01FloorFor, x01FloorStairs, x01Square } from '#shared/dmz-x01.mjs'

import { X01_LAYER_PREF, encodeX01Layers, parseX01Layers, matchesX01Layers, x01Layers, x01MarkerLayers, x01MarkerRole } from '#shared/dmz-x01-layers.mjs'

const route = useRoute()
const router = useRouter()
const search = ref('')
const input = ref<HTMLInputElement>()
const results = ref<HTMLElement>()
const readout = ref<HTMLElement>()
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
function onSearchKey(event: KeyboardEvent) {
  if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || event.isComposing || event.defaultPrevented) return
  if (document.querySelector('dialog[open]:not(#x01-full), [aria-modal="true"]') || (event.target as HTMLElement)?.closest?.('input, textarea, select, [contenteditable]')) return
  event.preventDefault()
  input.value?.focus()
}
onMounted(() => {
  try { savedLayers.value = parseX01Layers(localStorage.getItem(X01_LAYER_PREF)) } catch {}
  window.addEventListener('keydown', onSearchKey, true)
})
onBeforeUnmount(() => window.removeEventListener('keydown', onSearchKey, true))
// The shared router keeps scroll on query-only changes. A destination chosen
// from the floor index can be a full screen below the plan on a phone.
watch([() => route.query.area, () => route.query.site, () => route.query.floor, () => route.query.layers], () => {
  if (readout.value) readout.value.scrollTop = 0
  if (expanded.value && section.value) { section.value.scrollTop = 0; return }
  if (route.hash === '#areas' && section.value) {
    const box = section.value.getBoundingClientRect()
    const clearance = parseFloat(getComputedStyle(section.value).scrollMarginTop)
    const plan = section.value.querySelector('.frame')?.getBoundingClientRect()
    if (box.top < clearance - 1 || box.top > window.innerHeight * .4 || (plan && plan.bottom > window.innerHeight)) {
      section.value.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
  }
}, { flush: 'post' })
const keys = dmzKeys.filter(key => key.area === 'x01')
type X01Room = { report: string, x01Area: string, where: string }
const sites = keys.flatMap(key => key.rooms.map((room: X01Room) => ({
  lookup: { ...key, rooms: [room] }, id: room.report, area: room.x01Area, name: key.name, key: key.id, where: room.where, summary: 'summary' in key ? key.summary : '',
})))
const site = computed(() => sites.find(s => s.id === route.query.site))
const point = computed(() => x01PointForSite(route.query.site))
const waypointLink = computed(() => x01PointForSite(point.value?.next))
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
const hasNearby = computed(() => (site.value || point.value) && x01FloorFor(selected.value, floor.value) === floor.value)
const currentId = computed(() => point.value?.id || site.value?.id)
const areasOn = (f: string) => x01Areas.filter(a => a.floor === f || a.id === 'power-generators')
const visible = computed(() => areasOn(floor.value))
const nearby = computed(() => sites.filter(s => s.area === selected.value?.id))
const doors = sites.flatMap(s => {
  const at = x01Approaches[s.id]
  return at ? [{ id: s.id, area: s.area, name: s.name, kind: 'door', precision: 'Approximate approach', at }] : []
})
const evidence = computed(() => point.value?.sources.map(id => x01PointSources[id]).filter(source => source != null))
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
const quick = ['keys', 'exit', 'encounter', 'ammo', 'spawn'].map(id => x01Layers.find(l => l.id === id)!)
const legend = computed(() => x01Layers.filter(l => l.id !== 'area' && counts[floor.value]?.[l.id] && !quick.some(q => q.id === l.id)))
const activeNames = computed(() => x01Layers.filter(l => layers.value?.includes(l.id)).map(l => l.short))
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
function showDetails() {
  readout.value?.focus({ preventScroll: true })
  readout.value?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
}
function track(key: string) {
  const multi = (keys.find(k => k.id === key)?.rooms.length || 0) > 1
  return { path: '/dmz/stash', query: multi ? { q: point.value?.name } : {}, hash: '#key-' + key }
}
const copyStatus = ref('')
const linkFallback = ref('')
let copyTimer: ReturnType<typeof setTimeout> | undefined
watch(() => route.fullPath, () => { copyStatus.value = linkFallback.value = '' })
onBeforeUnmount(() => clearTimeout(copyTimer))
async function copyLocation() {
  const link = new URL(router.resolve(target(selected.value?.id, site.value?.id || point.value?.id)).href, location.origin).href
  try {
    await navigator.clipboard.writeText(link)
    copyStatus.value = 'Copied'
    clearTimeout(copyTimer)
    copyTimer = setTimeout(() => { copyStatus.value = '' }, 2000)
  } catch { linkFallback.value = link }
}
const entrance = '/dmz/hajin?pin=x01-elevator-entrance#map'
const orders = '/dmz/orders#page-x01-1-5'
</script>

<template>
  <main class="map-guide fg-wrap x01">
    <DmzMapHead zone="x01" status="Extreme threat · Free Roam · Always Contested" />
    <dialog id="x01-full" ref="full" aria-label="Expanded X01 map" @cancel.prevent="expanded = false" />
    <Teleport to="#x01-full" :disabled="!expanded">
    <section id="areas" ref="section" class="map-explorer" :class="{ expanded }" aria-label="X01 floor plan">
      <div class="x-tools">
      <div class="toolbar">
        <div class="lookup" role="search">
          <Search :size="19" aria-hidden="true" />
          <input ref="input" v-model="search" type="search" placeholder="Room, key or grid" aria-label="Search both X01 floors" autocomplete="off"
            spellcheck="false" aria-keyshortcuts="/" :aria-controls="search.trim() ? 'x01-matches' : undefined" @keydown.esc.prevent="search = ''"
            @keydown.down.prevent="results?.querySelector('a')?.focus()" @keydown.enter.prevent="results?.querySelector('a')?.click()">
          <kbd v-if="!search" aria-hidden="true">/</kbd>
          <button v-else type="button" aria-label="Clear map search" @click="search = ''; input?.focus()"><X :size="17" /></button>
        </div>
        <DmzX01Filters :layers="layers" :floor="floor" :counts="counts" @apply="applyFilters" />
        <button type="button" class="expand" :aria-label="expanded ? 'Close expanded map' : 'Expand map'" :title="expanded ? 'Close expanded map' : 'Expand map'" :aria-pressed="expanded" @click="expanded = !expanded">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path :d="expanded ? 'M4 9h5V4m11 5h-5V4M4 15h5v5m11-5h-5v5' : 'M4 9V4h5m6 0h5v5M4 15v5h5m11-5v5h-5'" /></svg>
        </button>
      </div>
      <div v-if="search.trim()" id="x01-matches" ref="results" class="matches" @keydown.esc.prevent="search = ''; input?.focus()">
        <NuxtLink v-if="exactArea" :to="target(exactArea.id)" @click="search = ''"><DmzMapSymbol layer="area" />{{ exactArea.name }} · {{ exactArea.grid }}</NuxtLink>
        <p v-if="!exactArea && !matches.length && !matchingSites.length" role="status">No matches on either floor.</p>
        <NuxtLink v-for="s in matchingSites" :key="s.id" :to="target(s.area, s.id)" @click="search = ''">
          <DmzMapSymbol :layer="'kind' in s ? x01MarkerRole(s, layers) : 'keys'" />
          <span>{{ s.name }} · {{ x01Areas.find(a => a.id === s.area)?.name }} · {{ floorOf(s) === 'vault' ? 'Lower' : 'Upper' }}</span>
        </NuxtLink>
        <NuxtLink v-for="a in matches" :key="a.id" :to="target(a.id)" @click="search = ''"><DmzMapSymbol layer="area" />{{ a.name }} · {{ a.grid }}</NuxtLink>
      </div>
      <nav aria-label="X01 floor" class="floors">
        <NuxtLink v-for="f in x01Floors" :key="f.id" :to="target(undefined, undefined, f.id)" :aria-current="floor === f.id ? 'true' : undefined">{{ f.name }}<span v-if="layers !== null && !selected" class="count"> {{ total(f.id) }}</span></NuxtLink>
      </nav>
      <nav v-if="selected?.id !== 'deep-vault'" aria-label="Quick filters" class="quick map-picks">
        <button type="button" class="overview" aria-label="Overview · reset filters" :aria-pressed="layers === null" @click="applyFilters(null, floor)">
          <DmzMapSymbol layer="overview" /><span>Overview</span>
        </button>
        <button v-for="l in quick" :key="l.id" type="button" :aria-pressed="isolated(l.id)" :title="isolated(l.id) ? 'Return to overview' : 'Show only ' + l.name.toLowerCase()" @click="applyFilters(isolated(l.id) ? null : [l.id], floor)">
          <DmzMapSymbol :layer="l.id" /><span>{{ l.short }}</span><small>{{ counts[floor]?.[l.id] || 0 }}</small>
        </button>
      </nav>
      <nav v-if="selected?.id === 'deep-vault'" class="vault-nav" aria-label="Deep Vault entrance and stacked rooms">
        <NuxtLink v-for="stop in vaultStops" :key="stop.id" :to="target(stop.area, stop.keySites?.[0] || stop.id)"
          :aria-label="stop.level ? stop.name + ' · ' + stop.level : stop.name" :aria-current="point?.id === stop.id ? 'location' : undefined">
          {{ stop.tab || 'Gate' }}
        </NuxtLink>
      </nav>
      </div>
      <div class="layout">
        <div class="map">
          <p v-if="layers !== null && !selected && !total(floor)" class="empty">No markers selected on this floor. Switch floors or <button type="button" @click="applyFilters(null, floor)">reset filters</button>.</p>
          <DmzX01Map :floor="floor" :interior="!!point?.level" :area="selected?.id" :site="point?.id || site?.id" :markers="markers" :layers="layers" @select="select" @change="router.push(target(undefined, undefined, $event))" />
          <button v-if="selected" type="button" class="map-to-details" aria-controls="x01-details" @click="showDetails">
            <span>{{ point?.name || site?.name || selected.name }}</span> Details <ArrowDown :size="16" />
          </button>
          <p v-if="point?.level" class="legend">The marker shows the approximate approach. The game uses one outline for these levels. Walls can differ.</p>
          <p v-else-if="layers !== null" class="legend">
            <span>{{ activeNames.length > 4 ? activeNames.length + ' filters' : activeNames.join(' + ') || 'All hidden' }} · {{ total(floor) }} {{ total(floor) === 1 ? 'matching marker' : 'matching markers' }}</span>
            <span v-if="selected">Your selection stays visible.</span>
            <button type="button" @click="applyFilters(null, floor)">Reset filters</button>
          </p>
          <template v-else>
            <nav v-if="!selected" class="map-key" aria-label="More filters on this floor">
              <button v-for="layer in legend" :key="layer.id" type="button" :title="'Show only ' + layer.name.toLowerCase()" @click="applyFilters([layer.id], floor)">
                <DmzMapSymbol :layer="layer.id" /> {{ layer.id === 'lift' ? 'Floor lifts' : layer.short }}
              </button>
            </nav>
            <p class="legend legend--default"><span><b class="count-example">3</b> Tap a group to choose a location.</span>
              <span>Zoom for stairs and reported starts.</span></p>
          </template>
        </div>
        <article id="x01-details" ref="readout" tabindex="-1" class="readout" :class="{ 'has-selection': selected }" aria-live="polite">
          <template v-if="selected">
            <div class="readout-tools">
              <NuxtLink class="back" :to="hasNearby ? target(selected.id) : target()"><ArrowLeft :size="15" />{{ hasNearby ? 'Nearby locations' : 'Floor index' }}</NuxtLink>
              <button type="button" @click="copyLocation"><Link2 :size="15" /> {{ copyStatus || 'Copy link' }}</button>
            </div>
            <input v-if="linkFallback" :value="linkFallback" aria-label="Map link" readonly @focus="($event.target as HTMLInputElement).select()">
            <p class="dmz-mono location">
              <DmzMapSymbol v-if="point || site" :layer="point ? x01MarkerRole(point, layers) : 'keys'" />
              <MapPin v-else :size="14" />
              <template v-if="site || point">{{ selected.name }} · </template>
              {{ floor === 'warehouse' ? 'Upper' : 'Lower' }} floor<template v-if="point?.level || (!point && !site)"> · {{ point?.grid || selected.grid }}</template>
            </p>
            <DmzItemArt v-if="picturedKey" :item-id="picturedKey.key" :name="picturedKey.name" />
            <template v-if="point">
              <div class="waypoint">
                <h2>{{ point.name }}</h2>
                <p><strong>{{ point.level ? point.level + ' · Approx. approach' : point.grid + ' · ' + point.precision }}</strong>{{ point.where }}</p>
              </div>
              <NuxtLink v-if="waypointLink" class="next-stop" :to="target(waypointLink.area, waypointLink.id)">
                <DmzMapSymbol :layer="x01MarkerRole(waypointLink, layers)" />
                <span>{{ point.kind === 'lift' ? 'Other floor' : 'Nearby' }} · {{ waypointLink.name }} ({{ waypointLink.grid }})</span><ChevronRight :size="16" />
              </NuxtLink>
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
                <a v-for="[name,url] in evidence" :key="url" :href="url">{{ name }} <ArrowUpRight :size="14" /></a>
              </details>
            </template>
            <template v-else-if="site">
              <div class="waypoint">
                <h2>{{ site.name }}</h2>
                <p><strong>{{ approachGrid ? approachGrid + ' · Approximate approach' : 'Area only' }}</strong>{{ site.where }}</p>
              </div>
              <p>{{ site.summary }}</p>
              <NuxtLink v-if="encoder" :to="target(encoder.area, encoder.id)">Make this card at the {{ encoder.name }} →</NuxtLink>
              <NuxtLink :to="track(site.key)">Track this key →</NuxtLink>
            </template>
            <template v-else>
              <h2>{{ selected.name }}</h2>
              <p><strong>{{ selected.hint }}.</strong> {{ selected.detail }}</p>
              <DmzMapLoot zone="X01" :locations="[selected.id]" />
              <NuxtLink v-for="p in facilities.filter(p => p.area === selected?.id && !p.keySites?.length && !p.level)" :key="p.id" :to="target(p.area, p.id)">{{ p.name }} →</NuxtLink>
              <NuxtLink v-for="s in nearby" :key="s.id" :to="target(s.area, s.id)">{{ s.name }} · {{ x01PointForSite(s.id)?.name || (Object.hasOwn(x01Approaches, s.id) ? 'show approach' : 'directions') }} →</NuxtLink>
            </template>
            <DmzMapLoot v-if="site || point" zone="X01" :locations="[selected.id]" />
          </template>
          <template v-else>
            <h2 class="floor-heading">On this floor <span class="fg-code">{{ floor === 'warehouse' ? 'Upper' : 'Lower' }}</span></h2>
            <nav v-if="enabled('area')" class="index" aria-label="Floor areas">
              <NuxtLink v-for="a in visible" :key="a.id" :to="target(a.id)"><span>{{ a.name }}</span><span class="square">{{ a.grid }}</span></NuxtLink>
            </nav>
            <p v-if="enabled('stairs') && layers !== null">Select the stair icon to switch floors at the same position.</p>
            <template v-for="group in indexGroups" :key="group.id">
              <h3><DmzMapSymbol :layer="group.id" /> {{ group.name }}</h3>
              <NuxtLink v-for="p in group.items" :key="p.id" :to="target(p.area, p.id)" class="floor-item"><span>{{ p.name }}</span><span class="square">{{ x01Square(p.at) }}</span><ChevronRight :size="14" /></NuxtLink>
            </template>
            <template v-if="floor === 'vault' && enabled('keys')">
              <h3>Inside Deep Vault</h3>
              <NuxtLink v-for="p in facilities.filter(p => p.level)" :key="p.id" :to="target(p.area, p.keySites?.[0] || p.id)">{{ p.name }} · {{ p.level }} →</NuxtLink>
            </template>
          </template>
        </article>
      </div>
      <div class="map-help">
        <NuxtLink :to="entrance">Hajin freight elevator near B0 <ArrowUpRight :size="15" /></NuxtLink>
        <NuxtLink :to="orders">Track X01 Orders <ArrowUpRight :size="15" /></NuxtLink>
      </div>
    </section>
    </Teleport>
    <details class="dmz-section">
      <summary>Entry, exits and transfers</summary>
      <p>Deploy from the FOB or gather at the <NuxtLink :to="entrance">Hajin freight elevator near B0</NuxtLink>. X01 allows PvP even after a Neutral deployment.</p>
      <p>Check the live Tac-Map for active lifts near Tech Lab, between Production Assembly and Data Center, or south of Motor Pool. Reports also place a lift east of the generators near I3, but disagree on the floor. Check in the match before heading there.</p>
      <p>A Staff Emergency Exfil Keycard can open a shaft near Medical Wing or Cargo Bay. The generator gate has separate requirements.</p>
    </details>
    <details class="dmz-section evidence">
      <summary>Sources and map accuracy</summary>
      <p>Updated 18 December 2026. CodWiki drew these plans using landmarks visible in both sets of Tac-Map captures. The brighter walls show the selected floor. Faint outlines show how the floors line up. Small partitions, openings and changes in elevation are simplified. The two floors share a scale and alignment.</p>
      <p>Keys mark estimated approaches. For Archive Closet, look upstairs between the server rooms and storage shelves. Flags mark 16 possible starting areas and double arrows connect three lifts between floors. Green exit arrows show possible extraction points. Check which are active in your match. Bosses roam. Deep Vault room views use a common footprint. Only the selected level’s observation is shown. Exit lifts vary by match. Guides sometimes use adjacent grid squares. Check the room sign.</p>
      <ul><li v-for="[name, url] in x01Sources" :key="url"><a :href="url">{{ name }}</a></li>
        <li v-for="s in x01KeySources" :key="s.url"><a :href="s.url">{{ s.label }}</a></li>
      </ul>
    </details>
  </main>
</template>

<style scoped>
.x-tools { display: grid; align-items: stretch; grid-template-columns: minmax(12.5rem, 1fr) auto auto auto auto; gap: .65rem; position: relative; margin-bottom: .85rem; }
.toolbar { display: contents; }
.lookup { grid-column: 1; grid-row: 1; }
.lookup button { display: grid; place-items: center; height: 2.75rem; width: 2rem; flex-shrink: 0; }
.lookup input::-webkit-search-cancel-button { display: none; }
.toolbar :deep(.trigger) { grid-column: 4; grid-row: 1; }
.x01 .toolbar .expand { width: 2.85rem; padding: 0; grid-column: 5; grid-row: 1; }
.floors { grid-column: 2; grid-row: 1; display: flex; gap: .25rem; }
.floors a { flex: 1; display: flex; gap: .35rem; align-items: center; justify-content: center; min-height: 2.75rem; padding: .4rem .85rem; border: 1px solid var(--map-line); border-radius: .32rem; background: var(--fg-card); color: var(--dz-ink-2); font: 590 .825rem/1.15 var(--fg-body); white-space: nowrap; }
.floors a:hover, .vault-nav a:hover { border-color: var(--dz-accent); }
.floors a[aria-current], .vault-nav a[aria-current] { background: var(--dz-accent); border-color: var(--dz-accent); color: #19130b; font-weight: 700; }
.count { font: 500 .72rem var(--fg-mono); }
.quick, .vault-nav { display: flex; gap: .35rem; grid-column: 3; grid-row: 1; }
.vault-nav a { display: grid; place-items: center; padding: .5rem .68rem; min-width: 2.75rem; min-height: 2.75rem; border: 1px solid var(--map-line); background: var(--fg-card); font: 550 .8rem/1.2 var(--fg-body); border-radius: .3rem; }
.matches { grid-column: 1/-1; grid-row: 2; max-height: min(45dvh, 23rem); overflow-y: auto; overscroll-behavior: contain; display: grid; align-items: start; grid-template-columns: repeat(auto-fill, minmax(min(22rem,100%),1fr)); padding: .42rem; background: var(--fg-card); border: 1px solid var(--map-line); border-radius: .38rem; }
.matches a, .matches p { padding: .68rem .78rem; color: var(--dz-ink-2); font: 540 .885rem/1.5 var(--fg-body); }
.matches a { display: flex; gap: .5rem; align-items: center; }
.matches a:hover, .matches a:focus-visible, .matches a:first-child { color: var(--dz-accent); background: #ffad320e; }
.matches a:focus-visible { outline-offset: -2px; }

.map { min-width: 0; }
.map .empty { font-size: .88rem; color: var(--dz-ink-2); padding: .55rem; text-align: center; margin: 0 0 .6rem; background: var(--fg-card); }
.legend { display: flex; flex-wrap: wrap; gap: .25rem .6rem; color: var(--dz-muted); font-size: .82rem; margin-top: .6rem; }
.legend button, .empty button { color: var(--dz-accent); text-decoration: underline; text-underline-offset: .18em; }
.map-key { display: flex; flex-wrap: wrap; align-items: center; column-gap: 1.05rem; margin-top: .25rem; --symbol-size: 1.34rem; }
.map-key button { display: inline-flex; align-items: center; gap: .32rem; min-height: 2.65rem; color: var(--dz-ink-2); font: 550 .82rem/1.25 var(--fg-body); }
.map-key button:hover { color: var(--dz-accent); }
.map-key + .legend { margin-top: .1rem; }
.readout { padding: .95rem 1rem; }
.readout h2 { margin: 0; color: var(--dz-ink); font: 700 1.65rem/1.1 var(--fg-display); letter-spacing: .01em; text-transform: uppercase; overflow-wrap: anywhere; }
.readout .floor-heading { display: flex; align-items: center; justify-content: space-between; gap: .5rem; font-size: 1.48rem; }
.floor-heading span { color: var(--dz-accent); }
.readout h3 { color: var(--dz-ink-2); font: 500 .735rem/1.45 var(--fg-mono); text-transform: uppercase; letter-spacing: .06em; margin: 1.1rem 0 .35rem; }
.readout h3 span { margin-right: .28rem; }
.readout .index { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: .36rem; margin-top: .85rem; }
.readout .index a, .readout > a, .readout details a, .readout-tools a, .readout-tools button, .map-help a { display: flex; align-items: center; gap: .42rem; padding-block: .62rem; min-height: 2.75rem; font: 550 .86rem/1.4 var(--fg-body); color: var(--dz-ink); }
.readout .index a { justify-content: space-between; background: #111418; padding: .58rem .55rem; border: 1px solid #30353b; border-radius: .3rem; font-size: .8rem; }
.readout .square { color: var(--dz-muted); font: 500 .745rem/1.35 var(--fg-mono); white-space: nowrap; }
.readout > .floor-item { border-bottom: 1px solid var(--dz-line); }
.floor-item .square { margin-left: auto; }
.floor-item svg { color: #868f99; }
.readout :is(.index a,a):hover, .readout-tools :is(a,button):hover { color: var(--dz-accent); border-color: #6d5228; }
.readout-tools { display: flex; justify-content: space-between; align-items: center; gap: .3rem; padding-bottom: .28rem; border-bottom: 1px solid var(--map-line); margin: -.54rem 0 .9rem; }
.readout-tools :is(a,button) { font-size: .8rem; color: var(--dz-ink-2); }
.readout input { width: 100%; border: 1px solid var(--map-line); color: var(--dz-ink-2); padding: .5rem; background: var(--map-bg); }
.readout p { color: var(--dz-ink-2); margin: .68rem 0; font: 440 .9rem/1.56 var(--fg-body); }
.readout .location { display: flex; align-items: center; gap: .46rem; margin: 0 0 .6rem; color: var(--dz-accent); font: 500 .75rem/1.4 var(--fg-mono); letter-spacing: .05em; }
.waypoint strong { display: block; margin-bottom: .38rem; color: var(--dz-ink); font-weight: 600; }
.readout.has-selection > a:not(.map-loot), .readout details a { color: var(--dz-accent); }
.readout.has-selection > a:not(.map-loot) { padding: .65rem 0; border-top: 1px solid var(--dz-line); }
.map-help a { color: var(--dz-accent); }
.readout details { margin-top: .5rem; font-size: .88rem; color: var(--dz-muted); }
.x01 summary { min-height: 44px; padding-block: .65rem; font-weight: 600; }
.x01 details.dmz-section { border-bottom: 1px solid var(--dz-line); margin-top: .85rem; padding-bottom: .5rem; }
.x01 details.dmz-section p { max-width: 78ch; }
.evidence a { padding-block: .62rem; display: inline-block; }

#x01-full { position: fixed; inset: 0; margin: 0; width: 100%; max-width: none; height: 100dvh; max-height: none; padding: 0; border: 0; background: var(--dz-bg); color: inherit; }
#areas.expanded { height: 100%; margin: 0; padding: max(.7rem, env(safe-area-inset-top)) .75rem max(.8rem, env(safe-area-inset-bottom)); overflow: auto; overscroll-behavior: contain; background: var(--dz-bg); --map-height: max(285px, calc(100dvh - 7.6rem)); }
:global(body:has(#x01-full[open], #areas dialog[open])) { overflow: hidden; }
.readout a.next-stop { display: flex; align-items: center; gap: .45rem; padding: .65rem; color: var(--dz-ink); border: 1px solid var(--map-line); background: var(--map-bg); border-radius: .34rem; }
.readout a.next-stop:hover { border-color: var(--dz-accent); }
.readout .next-stop span:nth-child(2) { flex: 1; }
.readout h3, .legend--default span { display: flex; align-items: center; gap: .4rem; }
@media (min-width: 1381px) and (max-width: 1580px) {
  .x-tools { gap: .45rem; }
  .floors a { padding-inline: .54rem; }
  .lookup kbd { display: none; }
}
@media (min-width: 1381px) and (max-width: 1480px) {
  .x-tools:has(.floors .count) .quick small { display: none; }
}
@media (max-width: 1380px) {
  .x-tools { grid-template-columns: minmax(0,1fr) auto auto auto; gap: .55rem; }
  .toolbar :deep(.trigger) { grid-column: 2; }
  .x01 .toolbar .expand { grid-column: 3; }
  .floors { grid-column: 4; }
  .quick, .vault-nav { grid-column: 1/-1; grid-row: 2; }
  .matches { grid-row: 3; }
  #areas.expanded { --map-height: max(260px, calc(100dvh - 10.9rem)); }
}
@media (max-width: 920px) {
  .readout .index { grid-template-columns: 1fr; }
}
@media (max-width: 820px) {
  .x01 .lookup input { font-size: 1rem; }
  .readout .index { grid-template-columns: repeat(2,minmax(0,1fr)); }
  .x01 .legend { margin: .5rem 0 .2rem; }
  .x01 .map-explorer .map-help { gap: 0 1rem; }
  #areas.expanded { --map-height: max(265px, calc(100dvh - 10.5rem)); }
}
@media (max-width: 730px) {
  .map-key { display: grid; grid-template-columns: repeat(3, 1fr); column-gap: .4rem; }
  .map-key button { min-height: 2.75rem; }
  .x-tools { grid-template-columns: minmax(0, 1fr) auto auto; gap: .5rem; margin-bottom: .58rem; }
  .floors { grid-column: 1/-1; grid-row: 2; }
  .floors a { padding-inline: .3rem; font-size: .78rem; }
  .quick, .vault-nav { grid-row: 3; gap: .28rem; }
  .x01 .map-explorer .quick button, .vault-nav a { flex: 1; font-size: .8rem; padding-inline: .24rem; gap: .26rem; }
  .vault-nav a { min-width: 0; }
  .matches { grid-row: 2; max-height: min(20rem, 38svh); }
  .matches ~ .floors { grid-row: 3; }
  .matches ~ :is(.quick,.vault-nav) { grid-row: 4; }
  .x01 .map-explorer .toolbar :deep(.trigger) { gap: .35rem; padding-inline: .64rem; }
  .x01 .lookup { gap: .5rem; padding-inline: .6rem; }
  .x01 .lookup button { width: 1.5rem; }
  #areas.expanded { --map-height: max(260px, calc(100dvh - 13.6rem)); }
}
@media (max-width: 475px) {
  .readout .index { grid-template-columns: 1fr; }
  .x01 .map-explorer .quick button { font-size: .765rem; }
}
@media (max-width: 410px) {
  .x01 .map-explorer .toolbar :deep(.trigger) { padding-inline: .42rem; font-size: .78rem; }
  .x01 .map-explorer .toolbar :deep(.trigger svg) { display: none; }
}
@media (max-width: 360px) {
  .x01 .map-explorer .quick button { font-size: .735rem; padding-inline: .12rem; }
  .x01 .lookup > svg { display: none; }
  .x01 .lookup { padding-inline: .4rem; }
  .floors a { font-size: .74rem; }
}
@media (max-height: 520px) and (min-width: 731px) {
  .x-tools { margin-bottom: .45rem; gap: .38rem; }
  .x01 .quick { flex-wrap: nowrap; }
  #areas.expanded { --map-height: max(203px, calc(100dvh - 8.9rem)); }
}
</style>
