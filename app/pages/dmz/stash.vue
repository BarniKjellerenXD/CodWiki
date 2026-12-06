<script setup lang="ts">
import { dmzStations } from '#shared/dmz.mjs'
import { dmzKeys, dmzKeyGuides, dmzKeyPlaces, filterKeys, keyPlaceIds, keyTally, rankKey, sortKeysByHaul, KEY_MARKS, KEY_MOVED, DMZ_KEYS_CHECKED } from '#shared/dmz-keys.mjs'
import { dmzLookupItems, searchLookupItems } from '#shared/dmz-item-lookup.mjs'

type Key = (typeof dmzKeys)[number]
type Item = (typeof dmzLookupItems)[number]
type Mark = (typeof KEY_MARKS)[number]
type Result = { kind: 'key', item: Key, score: number } | { kind: 'item', item: Item, score: number }

const route = useRoute()
const { state, saveError, reset } = useDmzKeys()
const icon = dmzStations.find(station => station.id === 'stash')!.icon
const query = ref(typeof route.query.q === 'string' ? route.query.q : '')
const scope = ref<'all' | 'keys' | 'items'>(route.query.view === 'items' ? 'items' : 'all')
const mark = ref<'all' | Mark | 'none'>('all')
const place = ref('all')
const target = ref('')
const confirmReset = ref(false)
const itemLimit = ref(24)
const scopes = [{ id: 'all', name: 'All' }, { id: 'keys', name: 'Keys' }, { id: 'items', name: 'Items' }] as const
const markFilters = [{ id: 'all', name: 'Any mark' }, { id: 'held', name: 'Held' }, { id: 'used', name: 'Used' }, { id: 'none', name: 'Unmarked' }] as const

const marks = computed(() => state.value.marks)
const tally = computed(() => keyTally(marks.value))
const searching = computed(() => Boolean(query.value.trim()))
const filteringKeys = computed(() => mark.value !== 'all' || place.value !== 'all')
const shownKeys = computed(() => scope.value === 'items' ? [] : filterKeys(dmzKeys, { query: query.value, mark: mark.value, place: place.value, marks: marks.value }))
const shownItems = computed(() => scope.value !== 'keys' && (searching.value || scope.value === 'items') ? searchLookupItems(query.value) : [])
const flatResults = computed(() => searching.value || scope.value === 'items')
const resultCount = computed(() => shownKeys.value.length + shownItems.value.length)
const results = computed<Result[]>(() => [
  ...shownKeys.value.map(item => ({ kind: 'key' as const, item, score: rankKey(item, query.value) })),
  ...shownItems.value.map(match => ({ kind: 'item' as const, ...match })),
].sort((a, b) => b.score - a.score).slice(0, itemLimit.value))
const filtered = computed(() => searching.value || scope.value !== 'all' || filteringKeys.value)
const placeNames = new Map(dmzKeyPlaces.map(item => [item.id, item.name]))
const groups = computed(() => {
  const buckets = new Map<string, Key[]>()
  for (const key of shownKeys.value) {
    const id = place.value === 'all' ? key.area || 'none' : place.value
    const keys = buckets.get(id) || []
    keys.push(key)
    buckets.set(id, keys)
  }
  return [...buckets].map(([id, keys]) => ({ id, name: placeNames.get(id) || 'Unmapped', keys: sortKeysByHaul(keys) }))
})

function clearFilters() {
  query.value = ''
  scope.value = 'all'
  mark.value = 'all'
  place.value = 'all'
}
function changeScope(value: typeof scope.value) {
  scope.value = value
  if (value !== 'keys') {
    mark.value = 'all'
    place.value = 'all'
  }
}
function resetAll() {
  if (!confirmReset.value) { confirmReset.value = true; return }
  reset()
  confirmReset.value = false
}
async function revealHash(hash: string) {
  const oldId = hash.startsWith('#key-') ? hash.slice(5) : ''
  const keyId = KEY_MOVED[oldId as keyof typeof KEY_MOVED] || oldId
  const key = keyId ? dmzKeys.find(item => item.id === keyId) : undefined
  const item = hash.startsWith('#item-') ? dmzLookupItems.find(item => item.id === hash.slice(6)) : undefined
  if (!key && !item) { target.value = ''; return }
  const id = key ? `key-${key.id}` : `item-${item!.id}`
  target.value = `#${id}`
  if (key && !shownKeys.value.includes(key)) clearFilters()
  if (item) {
    changeScope('items')
    query.value = item.name
  }
  await nextTick()
  if (target.value !== `#${id}`) return
  // A broad pre-filled search can match a bookmarked key beyond the first page.
  if (key && !document.getElementById(id)) {
    clearFilters()
    await nextTick()
  }
  if (target.value === `#${id}`) document.getElementById(id)?.scrollIntoView({ block: 'start' })
}
function focusFirstResult() {
  if (!searching.value || !results.value[0]) return
  const { kind, item } = results.value[0]
  document.getElementById(`${kind}-${item.id}`)?.focus()
}
watch([query, scope, mark, place], () => { itemLimit.value = 24; confirmReset.value = false })
watch([mark, place], () => { if (filteringKeys.value) scope.value = 'keys' })
onMounted(() => revealHash(route.hash))
watch(() => route.hash, revealHash)
</script>

<template>
  <div class="dmz-page">
    <DmzPageHead title="Keys &amp; loot" :icon="icon" :checked="DMZ_KEYS_CHECKED" />

    <div class="ks-controls">
      <label class="ks-search">
        <span class="sr-only">Search keys and items</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 18a7.5 7.5 0 1 0 0-15a7.5 7.5 0 0 0 0 15z M16 16l5 5" /></svg>
        <input v-model="query" type="search" placeholder="Key, room, location or item" autocomplete="off" spellcheck="false" @keydown.enter.prevent="focusFirstResult">
      </label>
      <div class="ks-options">
        <div class="ks-scopes" role="group" aria-label="Search scope">
          <button v-for="option in scopes" :key="option.id" type="button" :aria-pressed="option.id === scope" @click="changeScope(option.id)">{{ option.name }}</button>
        </div>
        <details v-if="scope !== 'items'" class="ks-filter-fold">
          <summary>Key filters<span v-if="filteringKeys" class="ks-active-filter"> · active</span></summary>
          <div class="ks-filters">
            <label>Saved mark
              <select v-model="mark">
                <option v-for="option in markFilters" :key="option.id" :value="option.id">{{ option.name }}</option>
              </select>
            </label>
            <label>Map location
              <select v-model="place">
                <option value="all">All places</option>
                <option v-for="location in dmzKeyPlaces" :key="location.id" :value="location.id">{{ location.name }}</option>
                <option value="none">Unmapped</option>
              </select>
            </label>
          </div>
        </details>
      </div>
    </div>

    <div class="ks-result-bar">
      <p role="status">{{ flatResults ? `${resultCount} ${resultCount === 1 ? 'result' : 'results'}` : `${shownKeys.length} keys · ${tally.held} held · ${tally.used} used` }}</p>
      <button v-if="filtered" type="button" @click="clearFilters">Clear filters</button>
    </div>
    <p v-if="saveError" class="dmz-note" role="alert">This browser could not save your marks.</p>
    <p v-if="!resultCount" class="ks-empty">No matching {{ scope === 'all' ? 'keys or items' : scope }}.</p>

    <template v-else-if="flatResults">
      <div class="ks-grid" aria-label="Lookup results">
        <template v-for="result in results" :key="`${result.kind}-${result.item.id}`">
          <DmzKeyLookupCard v-if="result.kind === 'key'" :item="result.item" :query="query" :place="place" :target="target" />
          <DmzItemLookupCard v-else :item="result.item" :query="query" :class="{ 'is-target': target === `#item-${result.item.id}` }" />
        </template>
      </div>
      <button v-if="resultCount > itemLimit" type="button" class="ks-more dmz-pill dmz-pill--ghost" @click="itemLimit += 24">Show more results</button>
    </template>
    <section v-for="group in flatResults ? [] : groups" :key="group.id" class="ks-group" :aria-labelledby="`ks-${group.id}`">
      <h2 :id="`ks-${group.id}`">{{ group.name }}</h2>
      <div class="ks-grid">
        <DmzKeyLookupCard v-for="key in group.keys" :key="key.id" :item="key" :query="query" :place="place" :target="target" />
      </div>
    </section>

    <div class="ks-help">
      <details>
        <summary>Sources and location notes</summary>
        <p>Open a result’s details for its sources. Loot can vary by run. Some map links show the nearest documented building or area.</p>
        <p>Select an illustration to enlarge it and see the game reference. Items without a matching illustration use their names.</p>
        <p>When browsing, keys are ordered by what openings have shown.</p>
        <ul>
          <li v-for="entry in dmzKeyGuides" :key="entry.id"><DmzIntelLink :id="entry.id" anchor>{{ entry.name }}</DmzIntelLink></li>
        </ul>
      </details>
      <details>
        <summary>Saved marks</summary>
        <p>Held and Used marks are saved in this browser.</p>
        <button type="button" class="dmz-pill dmz-pill--ghost" @click="resetAll">{{ confirmReset ? 'Confirm clear all marks' : 'Clear all marks' }}</button>
        <button v-if="confirmReset" type="button" class="dmz-pill dmz-pill--ghost" @click="confirmReset = false">Keep them</button>
      </details>
    </div>
  </div>
</template>

<style scoped>
.ks-controls { font-family: system-ui, sans-serif; display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: start; gap: 0.55rem; margin-top: 1rem; }
.ks-search { min-width: 0; display: flex; align-items: center; gap: 0.55rem; min-height: 2.85rem; padding: 0 0.75rem; border: 1px solid var(--dz-line-strong); border-radius: 8px; background: #101412; }
.ks-search:focus-within { border-color: var(--dz-accent); }
.ks-search svg { flex: none; width: 1.05rem; height: 1.05rem; fill: none; stroke: var(--dz-muted); stroke-width: 2; stroke-linecap: round; }
.ks-search input { flex: 1; min-width: 0; width: 100%; height: 2.85rem; border: 0; background: transparent; color: var(--dz-ink); font: inherit; outline: none; }
.ks-search input::placeholder { color: var(--dz-muted); }
.ks-options, .ks-scopes { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 0.25rem; }
.ks-scopes button, .ks-filter-fold summary { min-height: 2.85rem; padding: 0 0.68rem; border: 1px solid var(--dz-line); border-radius: 7px; background: #161c18; color: var(--dz-ink); font: inherit; font-size: 0.85rem; font-weight: 650; cursor: pointer; }
.ks-scopes button[aria-pressed='true'] { border-color: var(--dz-accent); color: var(--dz-accent); }
.ks-filter-fold { position: relative; margin-left: 0.25rem; }
.ks-filter-fold summary { padding-top: 0.73rem; }
.ks-active-filter { color: var(--dz-accent); }
.ks-filters { position: absolute; z-index: 2; right: 0; display: grid; gap: 0.65rem; width: min(17.5rem, 78vw); max-width: calc(100vw - 2rem); padding: 0.75rem; margin-top: 0.3rem; background: #161c18; border: 1px solid var(--dz-line-strong); border-radius: 7px; }
.ks-filters label { display: grid; gap: 0.18rem; font-size: 0.8rem; color: var(--dz-muted); }
.ks-filters select { min-width: 0; min-height: 2.75rem; padding: 0 0.45rem; border: 1px solid var(--dz-line-strong); border-radius: 6px; color-scheme: dark; background: #101412; color: var(--dz-ink); font: inherit; }
.ks-result-bar { display: flex; justify-content: space-between; align-items: center; min-height: 2.65rem; gap: 0.5rem; color: var(--dz-muted); font-size: 0.84rem; }
.ks-result-bar p { margin: 0; }
.ks-result-bar button { min-height: 2.75rem; border: 0; background: transparent; color: var(--dz-ink); text-decoration: underline; text-underline-offset: 0.18em; cursor: pointer; }
.ks-group + .ks-group { margin-top: 1.25rem; }
.ks-group h2 { margin: 0 0 0.5rem; color: var(--dz-ink); font-size: 1.07rem; font-weight: 710; }
.ks-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 17.75rem), 1fr)); align-items: start; gap: 0.65rem; }
.ks-more { margin-top: 0.75rem; }
.ks-empty { color: var(--dz-ink-2); }
.ks-help { display: grid; gap: 0.35rem; margin-top: 1rem; padding: 0.3rem 0.8rem; border: 1px solid var(--dz-line); border-radius: 8px; color: var(--dz-muted); font-size: 0.85rem; }
.ks-help summary { min-height: 2.75rem; width: fit-content; padding-block: 0.65rem; cursor: pointer; }
.ks-help p { margin: 0 0 0.45rem; }
.ks-help ul { margin: 0.6rem 0; padding-left: 1.15rem; }
.ks-help button { margin: 0.3rem 0.3rem 0.45rem 0; }
.ks-options :is(button, summary, select):focus-visible, .ks-help :is(button, summary, a):focus-visible, .ks-result-bar button:focus-visible { outline: 2px solid var(--dz-accent); outline-offset: 2px; }
@media (max-width: 680px) {
  .ks-controls { grid-template-columns: minmax(0, 1fr); }
  .ks-options { justify-content: space-between; }
  .ks-filters { right: 0; }
}
</style>
