<script setup lang="ts">
import { ArrowRight, Bookmark, ChevronDown, Layers, Map, Network, SearchX, Boxes } from '@lucide/vue'
import { fieldGroups, fieldRecord, searchField } from '#shared/dmz-field.mjs'
import { dmzKeyPlaces, keyPlaceIds, keyTally, haulLabel } from '#shared/dmz-keys.mjs'
import { traitTrees } from '#shared/dmz-traits.mjs'
import { upgradesFor } from '#shared/dmz-upgrades.mjs'

const props = defineProps<{ kind: 'item' | 'key' | 'trait', entries?: (typeof fieldGroups.key) }>()
const settings = {
  key: {
    name: 'Keys & locked rooms', label: 'keys', description: 'Find the pickup, check the door and open the right part of the map.',
    placeholder: 'Search a key, room, grid or area…', icon: Map, link: '/dmz/hajin', action: 'Hajin map',
  },
  item: {
    name: 'Items & loot', label: 'items', description: 'Look up loot and recipes. Check where to search, what to keep and the FOB sell price.',
    placeholder: 'Search an item, container or use…', icon: Boxes, link: '/dmz/loot', action: 'Loot finder',
  },
  trait: {
    name: 'Operator traits', label: 'traits', description: 'Compare 66 base traits and 12 Prestige bonuses. Minor traits can vary by Operator.',
    placeholder: 'Search a trait or effect…', icon: Network, link: '/dmz/operators#traits', action: 'Plan 18 points',
  },
}
const config = computed(() => settings[props.kind])
const route = useRoute()
const { record, open, close } = useDmzRecord()
const { saved, required } = useDmzField()
const { state, reset, saveError } = useDmzKeys()
const query = ref(typeof route.query.q === 'string' ? route.query.q : '')
watch(() => route.query.q, q => { query.value = typeof q === 'string' ? q : '' })
const term = computed(() => query.value.trim())
const mapCategory = () => props.kind !== 'key' ? '' : route.query.map === 'x01' ? 'X01' : route.query.map === 'hajin' ? 'Hajin' : ''
const category = ref<string>(mapCategory())
const place = ref('all')
const x01Keys = computed(() => props.kind === 'key' && category.value === 'X01')
watch(() => route.query.map, () => {
  if (props.kind === 'key') selectCategory(mapCategory())
})
// Hand-offs from the map and links shared from the previous area list.
function syncArea() {
  if (props.kind !== 'key') return
  const id = route.hash.startsWith('#ks-h-') ? route.hash.slice(6) : route.query.area
  if (typeof id === 'string' && dmzKeyPlaces.some(row => row.id === id)) {
    place.value = id
    changePlace()
  }
}
onMounted(syncArea)
watch([() => route.query.area, () => route.hash.startsWith('#ks-h-') ? route.hash : ''], syncArea)
const group = ref('')
const rarity = ref(typeof route.query.rarity === 'string' && ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Ultra'].includes(route.query.rarity) ? route.query.rarity : '')
const mark = ref('')
const sort = ref('')
const limit = ref(30)
const onlySaved = ref(false)
const confirmReset = ref(false)
const tally = computed(() => keyTally(state.value.marks))
const keyMarks = [
  { id: 'held', name: 'Held' }, { id: 'used', name: 'Used' }, { id: 'none', name: 'Unmarked' },
]
const rows = computed(() => {
  const results = (props.entries || fieldGroups[props.kind]).map(entry => fieldRecord(props.kind, entry))
  if (props.kind === 'item') {
    const order = ['Materials', 'Resources', 'Valuables', 'Consumables', 'Plate carriers', 'Backpacks', 'Gear', 'Tacticals', 'Lethals', 'Field upgrades', 'Fire support', 'Repair parts', 'Kits', 'Event items', 'Dog tags', 'Weapon manuals', 'Other', 'Recipes']
    results.sort((a,b) => order.indexOf(a.type) - order.indexOf(b.type))
  }
  if (props.kind === 'trait') {
    const rank = (row: ReturnType<typeof fieldRecord>) => traitTrees.findIndex(tree => tree.name === row.tree) * 3 + ['major', 'minor', 'prestige'].indexOf(row.type)
    results.sort((a,b) => rank(a) - rank(b))
  }
  return results
})
const rarities = computed(() => ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Ultra'].filter(value => rows.value.some(row => row.rarity === value)))
const types = computed(() => [...new Set(rows.value.map(row => row.type))].sort())
const categories = computed(() => {
  if (props.kind === 'key') return ['Hajin', 'X01']
  if (props.kind === 'trait') return traitTrees.map(t => t.name)
  return ['FOB upgrades', 'Materials', 'Valuables', 'Recipes']
})
function matches(row: ReturnType<typeof fieldRecord>, value: string) {
  if (!value) return true
  if (props.kind === 'key') return row.zone === value
  if (props.kind === 'trait') return row.tree === value
  return value === 'FOB upgrades' ? upgradesFor(row.id).length > 0 : row.type === value
}
const base = computed(() => {
  const from = term.value ? searchField(term.value, props.kind) : rows.value
  return from.filter(row => (!onlySaved.value || saved.value.includes(row.uid)) &&
    (!rarity.value || row.rarity === rarity.value) && (!group.value || row.type === group.value) &&
    (place.value === 'all' || keyPlaceIds(row.data).includes(place.value)) &&
    (!mark.value || (state.value.marks[row.id] || 'none') === mark.value))
})
const tabs = computed(() => ['', ...categories.value].map(value => ({ value, count: base.value.filter(row => matches(row, value)).length })))
const filtered = computed(() => {
  const results = base.value.filter(row => matches(row, category.value))
  if (sort.value === 'name') results.sort((a,b) => a.name.localeCompare(b.name, 'en'))
  if (sort.value === 'price') results.sort((a,b) => (b.data.sell || 0) - (a.data.sell || 0))
  if (sort.value === 'rarity') results.sort((a,b) => rarities.value.indexOf(b.rarity) - rarities.value.indexOf(a.rarity))
  if (sort.value === 'row') results.sort((a,b) => (a.data.row || 99) - (b.data.row || 99))
  if (sort.value === 'grid') results.sort((a,b) => (a.grid || 'Z').localeCompare(b.grid || 'Z','en',{ numeric: true }))
  if (sort.value === 'need') results.sort((a,b) => (required.value.needs[b.id] || 0) - (required.value.needs[a.id] || 0))
  return results
})
const visible = computed(() => filtered.value.slice(0, limit.value).map(row => {
  if (props.kind === 'key') {
    const r = fieldRecord('key', row.data, term.value, place.value)
    return { ...r, note: haulLabel(r.data) }
  }
  if (props.kind === 'trait') return { ...row, hint: row.tree + (row.data.row ? ' · Row ' + row.data.row : row.type === 'prestige' ? ' · Permanent' : ' · Random roll') }
  return { ...row, note: required.value.needs[row.id] ? required.value.needs[row.id] + ' for upgrades' : '' }
}))
const changed = computed(() => !!(term.value || category.value || group.value || mark.value || sort.value || rarity.value || onlySaved.value || place.value !== 'all'))
watch([term, category, place, group, rarity, mark, sort, onlySaved], () => {
  limit.value = 30
  confirmReset.value = false
})
function clear() {
  category.value = group.value = rarity.value = mark.value = sort.value = query.value = ''
  place.value = 'all'
  onlySaved.value = false
}
function selectCategory(value: string) {
  category.value = value
  if (props.kind === 'item') group.value = ''
  if (props.kind === 'key') place.value = 'all'
}
function selectCategoryForType() {
  category.value = ''
}
function changePlace() {
  category.value = place.value === 'all' ? '' : place.value === 'x01' ? 'X01' : 'Hajin'
}
function clearMarks() {
  reset()
  mark.value = ''
  confirmReset.value = false
}
</script>

<template>
  <main class="fg-wrap fg-browser" :class="'is-' + kind">
    <header class="fg-subhead">
      <div><h1 class="fg-title">{{ config.name }}</h1><p>{{ config.description }}</p></div>
      <NuxtLink class="fg-btn" :to="x01Keys ? '/dmz/x01' : config.link"><component :is="config.icon" :size="17" />{{ x01Keys ? 'X01 map' : config.action }} <ArrowRight :size="16" /></NuxtLink>
    </header>
    <section class="fg-filterbar" aria-label="Search and filters">
      <DmzFieldSearch v-model="query" :label="'Search ' + config.label" :placeholder="config.placeholder" @submit="open(visible[0])" />
      <div class="fg-pickers">
        <template v-if="kind === 'key'">
          <label><select v-model="place" aria-label="Area" @change="changePlace">
            <option value="all">All areas</option>
            <option v-for="area in dmzKeyPlaces" :key="area.id" :value="area.id">{{ area.name }}</option>
          </select><ChevronDown /></label>
          <label><select v-model="mark" aria-label="Key mark">
            <option value="">Any mark</option>
            <option v-for="m in keyMarks" :key="m.id" :value="m.id">{{ m.name }}</option>
          </select><ChevronDown /></label>
        </template>
        <label v-else><select v-model="group" aria-label="Type" @change="kind === 'item' && selectCategoryForType()">
          <option value="">All types</option><option v-for="name in types" :key="name" :value="name">{{ name }}</option>
        </select><ChevronDown /></label>
        <label v-if="kind !== 'trait'"><select v-model="rarity" aria-label="Rarity">
          <option value="">All rarities</option><option v-for="name in rarities" :key="name" :value="name">{{ name }}</option>
        </select><ChevronDown /></label>
        <button type="button" class="fg-btn" :aria-pressed="onlySaved" @click="onlySaved = !onlySaved"><Bookmark :size="16" :fill="onlySaved ? 'currentColor' : 'none'" /> Saved</button>
      </div>
    </section>
    <div class="fg-browser-tools">
      <div class="fg-categories" role="group" :aria-label="config.label + ' filter'">
        <button v-for="tab in tabs" :key="tab.value" type="button" :aria-pressed="category === tab.value" @click="selectCategory(tab.value)">{{ tab.value || 'All' }} <small>{{ tab.count }}</small></button>
      </div>
      <div class="fg-order">
        <button v-if="changed" class="fg-link" type="button" @click="clear">Reset filters</button>
        <label><Layers :size="15" /><select v-model="sort" aria-label="Sort by">
          <option value="">{{ term ? 'Best match' : kind === 'key' ? 'Haul' : kind === 'trait' ? 'By tree' : 'By type' }}</option>
          <option value="name">Name A–Z</option>
          <option v-if="kind === 'key'" value="grid">Grid</option>
          <option v-if="kind === 'item'" value="price">Sell price</option>
          <option v-if="kind === 'item'" value="need">Most needed</option>
          <option v-if="kind !== 'trait'" value="rarity">Rarity</option>
          <option v-if="kind === 'trait'" value="row">Major row</option>
        </select><ChevronDown :size="15" /></label>
      </div>
    </div>
    <div class="fg-info-line">
      <span aria-live="polite">{{ filtered.length }} {{ filtered.length === 1 ? kind : config.label }}</span>
      <span v-if="kind === 'key' && !term && !sort"><slot name="sortNote" /></span>
      <slot name="tips" />
      <span v-if="kind === 'key'" class="fg-mark-summary">{{ tally.held }} held · {{ tally.used }} used
        <button v-if="!confirmReset && tally.held + tally.used" type="button" @click="confirmReset = true">Clear marks</button>
        <template v-if="confirmReset">Clear all key marks? <button @click="clearMarks">Clear all</button><button @click="confirmReset = false">Cancel</button></template>
      </span>
      <span v-if="kind === 'item'">Upgrade counts use <NuxtLink to="/dmz/upgrades">your FOB progress</NuxtLink>. Prices are reported FOB sell values.</span>
      <span v-if="kind === 'trait'">18 points per Operator · 9 per tree · Major choices at rows 3, 6 and 9</span>
    </div>
    <p v-if="saveError" class="fg-save-error" role="alert">Your key marks are available for this visit only.</p>
    <div class="fg-panel">
      <DmzFieldRows v-if="visible.length" :rows="visible" @show="open" />
      <div v-else class="fg-empty"><SearchX /><strong>No {{ config.label }} match these filters</strong>
        <button type="button" class="fg-link" @click="clear">Show all {{ config.label }}</button>
      </div>
      <button v-if="visible.length < filtered.length" type="button" class="fg-more" @click="limit += 30">Show more {{ config.label }} · {{ filtered.length - visible.length }} left</button>
    </div>
    <NuxtLink v-if="term" class="fg-cross-search fg-link" :to="{ path: '/dmz', query: { q: term } }">Search all DMZ entries for “{{ term }}” <ArrowRight :size="16" /></NuxtLink>
    <LazyDmzFieldDetail v-if="record" :row="record" :query="term" :place="place" @close="close" @show="open" />
  </main>
</template>
