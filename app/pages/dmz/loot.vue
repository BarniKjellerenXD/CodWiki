<script setup lang="ts">
import { ArrowRight, ArrowUpRight, ChevronDown, ChevronRight, Layers, MapPin, PackageOpen, SearchX } from '@lucide/vue'
import { byUid } from '#shared/dmz-field.mjs'
import { itemLookupAliases } from '#shared/dmz-item-lookup.mjs'
import { lootFilters, lootMaps, lootPage, lootSample, lootSelection, mapForLootArea, sampleRate } from '#shared/dmz-loot.mjs'
import { normalizeLookup } from '#shared/dmz-lookup-search.mjs'

const route = useRoute()
const router = useRouter()
const { record, open, close } = useDmzRecord()
const { required } = useDmzField()
const zone = computed(() => route.query.map === 'x01' ? 'X01' : 'Hajin')
const area = computed(() => typeof route.query.area === 'string' && lootSample(zone.value, route.query.area).total ? route.query.area : '')
const container = computed(() => typeof route.query.container === 'string' && lootSample(zone.value, area.value, route.query.container).total ? route.query.container : '')
const map = computed(() => mapForLootArea(zone.value, area.value))
const options = computed(() => lootFilters(zone.value, area.value, container.value))
const sample = computed(() => lootSample(zone.value, area.value, container.value))
const selection = computed(() => record.value && lootSelection(zone.value, record.value.uid, area.value, container.value))
const query = ref(typeof route.query.q === 'string' ? route.query.q : '')
const filter = ref(route.query.type === 'Keys' ? 'Keys' : '')
const order = ref('')
const max = ref(24)
const controls = ['', 'For upgrades', 'Keys', 'Recipes', 'Materials']
const format = (number: number) => number.toLocaleString('en-US')
function choose(zone: string, area = '', container = '') {
  return router.replace(lootPage(zone, area, container) + (filter.value === 'Keys' ? '&type=Keys' : ''))
}
function reset() {
  query.value = filter.value = order.value = ''
  choose(zone.value)
}
function makeRow(uid: string, count: number) {
  const entry = byUid(uid)
  const group = uid.split('-')
  const rarity = group[2] ? group[2][0]!.toUpperCase() + group[2].slice(1) : ''
  const isKey = entry?.kind === 'key' || group[1] === 'key'
  const name = entry?.name || (uid === 'group-cash' ? 'Cash' : rarity + (isKey ? ' key' : ' weapon'))
  const type = isKey ? 'Keys' : entry?.type || (uid === 'group-cash' ? 'Currency' : 'Weapons')
  const aliases = entry?.kind === 'item' ? itemLookupAliases(entry.data) : []
  return {
    uid, entry, isKey, type, name, count, sell: entry?.data.sell, needed: entry ? required.value.needs[entry.id] || 0 : 0,
    search: normalizeLookup([name, type, entry?.rarity, ...aliases].join(' ')),
    link: !entry && isKey ? '/dmz/stash?rarity=' + rarity + (zone.value === 'X01' ? '&area=x01' : '') : '',
  }
}
type Result = ReturnType<typeof makeRow>
const raw = computed(() => Object.entries(sample.value.counts as Record<string, number>).map(([uid, count]) => makeRow(uid, count)))
const rows = computed(() => {
  const words = normalizeLookup(query.value).split(' ')
  const matches = raw.value.filter(row => (!filter.value || (filter.value === 'For upgrades' ? row.needed : filter.value === row.type)) && words.every((word: string) => row.search.includes(word)))
  return matches.sort((a, b) => {
    const names = a.name.localeCompare(b.name, 'en')
    if (order.value === 'name') return names
    if (order.value === 'sell') return (b.sell ?? -1) - (a.sell ?? -1) || names
    if (order.value === 'need' && a.needed !== b.needed) return b.needed - a.needed
    return b.count - a.count || names
  })
})
function select(row?: Result) {
  if (row?.entry) open(row.entry)
  else if (row?.link) navigateTo(row.link)
}
watch([zone, area, container, query, filter, order], () => { max.value = 24 })
</script>

<template>
  <main class="fg-wrap fg-browser loot-browser">
    <header class="fg-subhead">
      <div><h1 class="fg-title">Loot finder</h1><p>See what players found by map, area and container. Pick an item to compare its best spots.</p></div>
      <NuxtLink class="fg-btn" to="/dmz/items"><PackageOpen :size="17" />All items <ArrowRight :size="16" /></NuxtLink>
    </header>
    <section class="fg-panel loot-where" aria-label="Where to loot">
      <div class="fg-tabs" role="group" aria-label="Map">
        <button v-for="name in lootMaps" :key="name" :aria-pressed="zone === name" @click="choose(name)">{{ name }}</button>
      </div>
      <div class="fg-pickers">
        <label><select :value="area" aria-label="Area" @change="choose(zone, ($event.target as HTMLSelectElement).value, container)">
          <option value="">All areas</option>
          <option v-for="option in options.areas" :key="option.name" :value="option.name" :disabled="!option.total">{{ option.name }} ({{ format(option.total) }})</option>
        </select><ChevronDown /></label>
        <label><select :value="container" aria-label="Container" @change="choose(zone, area, ($event.target as HTMLSelectElement).value)">
          <option value="">All containers</option>
          <option v-for="option in options.containers" :key="option.name" :value="option.name" :disabled="!option.total">{{ option.name }} ({{ format(option.total) }})</option>
        </select><ChevronDown /></label>
      </div>
      <NuxtLink v-if="map" :to="map" class="fg-link"><MapPin :size="16" /> Show area on map <ArrowUpRight :size="16" /></NuxtLink>
      <div class="loot-metric"><b>{{ format(sample.total) }}</b><span>containers opened</span></div>
    </section>
    <div class="fg-filterbar">
      <DmzFieldSearch v-model="query" label="Find loot" placeholder="Search for loot…" @submit="select(rows[0])" />
      <div class="fg-categories" role="group" aria-label="Loot type">
        <button type="button" v-for="name in controls" :key="name" :aria-pressed="filter === name" @click="filter = name">{{ name || 'All' }}</button>
      </div>
    </div>
    <div class="fg-browser-tools">
      <span aria-live="polite">{{ rows.length }} {{ rows.length === 1 ? 'result' : 'results' }} · {{ zone }}<template v-if="area"> · {{ area }}</template><template v-if="container"> · {{ container }}</template></span>
      <div class="fg-order">
        <button v-if="area || container || filter || query || order" class="fg-link" @click="reset">Reset filters</button>
        <label><Layers :size="15" /><select v-model="order" aria-label="Sort by">
          <option value="">Most found</option><option value="need">Most needed</option><option value="sell">Sell price</option><option value="name">Name A–Z</option>
        </select><ChevronDown /></label>
      </div>
    </div>
    <p v-if="sample.total < 30" class="fg-quiet loot-warning">Small sample. A few openings can change the result substantially.</p>
    <details class="loot-method">
      <summary>Season 1 · How to read these numbers</summary>
      <p>COD Central reviewed gameplay from November 10–28, 2026. Each container counts once per item, even if it held a stack. A percentage is the share of these openings with that item. Some drops went unidentified, and loot can change with updates.</p>
      <p>All areas includes openings with no area recorded. Generic key and weapon rows group finds by rarity. An entry absent from this sample can still drop.</p>
      <p>Aggregated and linked to this guide from <a href="https://codcentral.net/blog/mw4-dmz-loot-data/" target="_blank" rel="noopener noreferrer">COD Central’s loot data ↗</a> under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0 ↗</a>.</p>
    </details>
    <div class="fg-panel">
      <template v-if="rows.length">
        <div class="loot-row loot-head fg-code"><span>Item</span><span>FOB sell</span><span>Found / opened</span><span>Share</span></div>
        <component v-for="row in rows.slice(0, max)" :key="row.uid" :is="row.entry || row.link ? 'button' : 'div'"
          class="loot-row" :aria-haspopup="row.entry ? 'dialog' : undefined" @click="select(row)">
          <span class="loot-name">
            <strong>{{ row.name }}</strong>
            <small>{{ row.type }}<span v-if="row.needed"> · {{ row.needed }} for upgrades</span></small>
          </span>
          <span class="fg-cash">{{ row.sell == null ? '—' : '$' + format(row.sell) }}</span>
          <span class="loot-amount">{{ format(row.count) }} / {{ format(sample.total) }}</span>
          <span class="loot-share"><span><i :style="{ width: (row.count * 100 / sample.total) + '%' }"></i></span>{{ sampleRate(row.count, sample.total) }}</span>
          <ChevronRight v-if="row.entry || row.link" :size="17" aria-hidden="true" />
        </component>
        <button v-if="rows.length > max" class="fg-more" @click="max += 24">Show more · {{ rows.length - max }} left</button>
      </template>
      <div v-else class="fg-empty"><SearchX /><strong>No matches in these openings</strong><button class="fg-link" @click="reset">Clear filters</button>
        <NuxtLink class="fg-link" :to="{ path: '/dmz/items', query: { q: query } }">Check all item sources <ArrowRight :size="15" /></NuxtLink></div>
    </div>
    <p class="fg-quiet loot-credit">Based on <a href="https://codcentral.net/blog/mw4-dmz-loot-data/" target="_blank" rel="noopener noreferrer">COD Central</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a> · 25,197 Season 1 openings, grouped by CodWiki.</p>
    <LazyDmzFieldDetail v-if="record" :row="record" :selection="selection" @close="close" @show="open" />
  </main>
</template>

<style scoped>
.loot-where { display: flex; align-items: center; gap: 1.05rem; flex-wrap: wrap; padding: 1.05rem 1.3rem; margin-bottom: 1.3rem; }
.loot-where .fg-tabs { display: flex; align-self: stretch; border-bottom: none; }
.loot-where .fg-tabs button { min-height: 2.75rem; padding-inline: 1.25rem; border: 1px solid var(--dz-line-strong); border-radius: .36rem; }
.loot-where .fg-tabs [aria-pressed="true"] { border-color: #bc832a; background: #ffad3215; }
.loot-where .fg-pickers { flex: 1 1 24rem; }
.loot-where .fg-pickers label { flex: 1 1 11rem; max-width: none; }
.loot-where .fg-pickers select { text-transform: none; background: var(--dz-bg); }
.loot-metric { display: flex; align-items: center; gap: .65rem; margin-left: auto; }
.loot-metric b { color: var(--dz-accent); font: 700 2rem var(--fg-display); }
.loot-metric span { color: var(--dz-muted); max-width: 7rem; font-size: .78rem; line-height: 1.3; }
.loot-browser .fg-browser-tools { color: var(--dz-ink-2); font-size: .84rem; margin: .8rem 0 .25rem; }
.loot-method { font-size: .81rem; color: var(--dz-muted); margin: 0 0 1rem; }
.loot-method summary { width: fit-content; cursor: pointer; padding-block: .27rem; }
.loot-method p { max-width: 80ch; margin: .5rem 0; }
.loot-method a, .loot-credit a { color: var(--dz-accent); text-decoration: underline; text-underline-offset: .2rem; }
.loot-credit { margin-top: 1rem; }
.loot-browser .loot-warning { color: #efbe70; }
.loot-row { display: grid; align-items: center; grid-template-columns: minmax(0, 3fr) 7rem 9rem minmax(8rem, 1.2fr) 1rem; gap: 1.5rem; width: 100%; min-height: 4.35rem; color: var(--dz-ink-2); text-align: right; padding: .7rem 1.25rem; border-bottom: 1px solid var(--dz-line); font: 500 .82rem var(--fg-mono); }
.loot-head { background: #1d2025; min-height: 2.7rem; color: var(--dz-muted); }
.loot-row > span:first-child { text-align: left; }
.loot-row:last-child { border: none; }
button.loot-row:hover { background: var(--fg-hover); }
.loot-row svg { color: var(--dz-muted); }
.loot-name { font-family: var(--fg-body); }
.loot-name strong { display: block; font-size: .97rem; color: var(--dz-ink); font-weight: 620; }
.loot-name small { display: block; font-size: .8rem; color: var(--dz-muted); margin-top: .21rem; }
.loot-name small span { color: #e4bf83; }
.loot-share { display: grid; grid-template-columns: 1fr 3.85rem; align-items: center; gap: .45rem; }
.loot-share > span { height: .32rem; border-radius: .3rem; background: var(--dz-line-strong); overflow: hidden; }
.loot-share i { display: block; height: 100%; background: var(--dz-accent); }
@media (max-width: 850px) {
  .loot-row { grid-template-columns: minmax(0, 1fr) 6rem 8rem 4rem 1rem; gap: .75rem; }
  .loot-share { display: block; }
  .loot-share > span { display: none; }
  .loot-where .fg-pickers { order: 3; flex-basis: 100%; }
}
@media (max-width: 660px) {
  .loot-where { padding: .85rem; gap: .65rem; }
  .loot-where .fg-tabs button { padding-inline: .8rem; }
  .loot-where .fg-link { order: 4; }
  .loot-where .fg-pickers { grid-template-columns: minmax(0, 1fr); }
  .loot-where .fg-pickers label { flex-basis: 100%; }
  .loot-metric { gap: .4rem; }
  .loot-metric span { max-width: 4.2rem; font-size: .68rem; }
  .loot-metric b { font-size: 1.55rem; }
  .loot-browser .fg-categories { gap: .35rem; }
  .loot-browser .fg-categories button { padding: .48rem .65rem; font-size: .76rem; }
  .loot-row { grid-template-columns: minmax(0, 1fr) auto 3.4rem .75rem; gap: .48rem; padding: .75rem; font-size: .69rem; }
  .loot-row > span:nth-child(2) { display: none; }
  .loot-head { font-size: .61rem; letter-spacing: .04em; }
  .loot-name strong { font-size: .88rem; }
  .loot-name small { font-size: .73rem; }
  .loot-amount { font-size: .65rem; }
}
</style>
