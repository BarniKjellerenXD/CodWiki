<script setup lang="ts">
import { dmzStations } from '#shared/dmz.mjs'
import { intelConfidence } from '#shared/dmz-intel.mjs'
import { placeLink } from '#shared/dmz-stations.mjs'
import { dmzKeys, dmzKeyGuides, dmzKeyPlaces, filterKeys, haulLabel, keyHaul, keyPlaceIds, keyTally, keyVideos, sortKeysByHaul, KEY_MARKS, DMZ_KEYS_CHECKED } from '#shared/dmz-keys.mjs'

// The key tracker. Search and filters stay on the page; held and used marks
// are saved on this device. Cards link to Intel, to each room's Tac-Map pin and
// to videos of its rooms.
type Key = (typeof dmzKeys)[number]
type Room = Key['rooms'][number]
type Mark = (typeof KEY_MARKS)[number]

const route = useRoute()
const { state, saveError, setMark, reset } = useDmzKeys()
const icon = dmzStations.find(station => station.id === 'stash')!.icon
const query = ref('')
const levels = ref(intelConfidence.map(level => level.id))
const mark = ref<'all' | Mark | 'none'>('all')
const place = ref('all')
const target = ref('')
const confirmReset = ref(false)
const expandedRooms = ref<Record<string, boolean>>({})

const marks = computed(() => state.value.marks)
const tally = computed(() => keyTally(marks.value))
const shown = computed(() => filterKeys(dmzKeys, { query: query.value, mark: mark.value, place: place.value, confidence: levels.value, marks: marks.value }))
const activeFilters = computed(() => Number(place.value !== 'all') + Number(levels.value.length < intelConfidence.length))
const filtered = computed(() => query.value.trim() !== '' || mark.value !== 'all' || activeFilters.value > 0)
const showAllRooms = (key: Key) => Boolean(query.value.trim()) || place.value !== 'all' || target.value === `#key-${key.id}` || expandedRooms.value[key.id] === true
const markFilters = computed(() => [
  { id: 'all', label: 'All', count: dmzKeys.length },
  { id: 'held', label: 'Held', count: tally.value.held },
  { id: 'used', label: 'Used', count: tally.value.used },
  { id: 'none', label: 'Unmarked', count: dmzKeys.length - tally.value.held - tally.value.used },
] as const)
const NO_PLACE = 'No place on the map yet'
const placeName = (id: string) => id === 'none' ? NO_PLACE : dmzKeyPlaces.find(item => item.id === id)?.name || id
const placeCount = (id: string) => dmzKeys.filter(key => id === 'none' ? !keyPlaceIds(key).length : keyPlaceIds(key).includes(id)).length

// Keys sit under their first room's place, or under the place being filtered,
// ordered by haul tier and then by published openings.
const groups = computed(() => {
  const list: { id: string, name: string, keys: Key[] }[] = []
  for (const key of shown.value) {
    const id = place.value === 'all' ? key.area || 'none' : place.value
    const group = list.find(item => item.id === id)
    if (group) group.keys.push(key)
    else list.push({ id, name: placeName(id), keys: [key] })
  }
  return list.map(group => {
    const reviewed = group.keys.filter(key => key.rooms.length === 1 && key.rooms[0]?.guide)
    return { ...group, reviewed, standard: sortKeysByHaul(group.keys).filter(key => !reviewed.includes(key)) }
  })
})
const videosOf = Object.fromEntries(dmzKeys.map(key => [key.id, keyVideos(key)]))
const heldIn = (keys: Key[]) => keys.filter(key => marks.value[key.id] === 'held').length

const confidenceLabel = (id: string) => intelConfidence.find(level => level.id === id)?.label
const roomPlace = (room: Room) => room.placeName ? [room.placeName, room.areaName !== room.placeName && room.areaName].filter(Boolean).join(', ') : 'Place not reported'
// A Reported room under a better-sourced key says so.
const roomDoubt = (key: Key, room: Room) => room.confidence === 'reported' && key.confidence !== 'reported'
const markLabel = (value: Mark) => value === 'held' ? 'Held' : 'Used'

function toggleLevel(id: string) {
  levels.value = levels.value.includes(id) ? levels.value.filter(level => level !== id) : intelConfidence.map(level => level.id).filter(level => level === id || levels.value.includes(level))
}
function clearFilters() {
  query.value = ''
  levels.value = intelConfidence.map(level => level.id)
  mark.value = 'all'
  place.value = 'all'
}
function resetAll() {
  if (!confirmReset.value) { confirmReset.value = true; return }
  reset()
  confirmReset.value = false
}
// An existing bookmark (including a global-search hit) must reveal a filtered or folded row.
function revealHash(hash: string) {
  const key = dmzKeys.find(item => hash === `#key-${item.id}`)
  if (key && !shown.value.includes(key)) clearFilters()
  target.value = hash
}
function openSearchMatch() {
  const key = shown.value[0]
  if (!query.value.trim() || !key?.rooms[0]?.guide) return
  const button = document.getElementById(`key-${key.id}`)?.querySelector<HTMLButtonElement>('.pr-toggle')
  if (button?.getAttribute('aria-expanded') === 'false') button.click()
  button?.focus()
}
onMounted(() => revealHash(route.hash))
watch(() => route.hash, revealHash)
</script>

<template>
  <div class="dmz-page">
    <DmzPageHead title="Key tracker" :icon="icon" :checked="DMZ_KEYS_CHECKED" :status="`${dmzKeys.length} keys · ${tally.held} held · ${tally.used} used`">
      <p class="ks-lede">Find the door for a key, or search a room to see what opens it. Mark a key Held in your Stash or Used after opening the room.</p>
    </DmzPageHead>

    <div class="ks-controls" aria-label="Key search and filters">
      <label class="ks-search">
        <span class="sr-only">Search keys</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 18a7.5 7.5 0 1 0 0-15a7.5 7.5 0 0 0 0 15z M16 16l5 5" /></svg>
        <input v-model="query" type="search" placeholder="Key, room, or grid square" autocomplete="off" spellcheck="false" @keydown.enter.prevent="openSearchMatch">
      </label>

      <details class="ks-filter-fold">
        <summary>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10m-7 6h4" /></svg>
          Filters<span v-if="activeFilters" class="ks-filter-count" :aria-label="`${activeFilters} filters active`">{{ activeFilters }}</span>
        </summary>
        <div class="ks-filters">
          <label class="ks-field">
            <span>Map location</span>
            <span class="ks-place">
              <select v-model="place">
                <option value="all">All places</option>
                <option v-for="item in dmzKeyPlaces" :key="item.id" :value="item.id">{{ item.name }} ({{ placeCount(item.id) }})</option>
                <option value="none">{{ NO_PLACE }} ({{ placeCount('none') }})</option>
              </select>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
            </span>
          </label>
          <fieldset class="ks-field">
            <legend>Source confidence</legend>
            <div class="ks-levels">
              <button v-for="level in intelConfidence" :key="level.id" type="button" class="ks-level" :class="`is-${level.id}`" :aria-pressed="levels.includes(level.id)" :title="level.desc" @click="toggleLevel(level.id)">{{ level.label }}</button>
            </div>
          </fieldset>
        </div>
      </details>
      <div class="ks-seg" role="group" aria-label="Show keys by mark">
        <button v-for="item in markFilters" :key="item.id" type="button" :aria-pressed="mark === item.id" @click="mark = item.id">{{ item.label }}<span>{{ item.count }}</span></button>
      </div>
    </div>

    <div class="ks-layout">
      <div class="ks-results">
        <div class="ks-result-bar">
          <p class="ks-count" role="status">
            {{ shown.length === dmzKeys.length ? `Showing all ${shown.length} keys` : `${shown.length} of ${dmzKeys.length} keys` }}<template v-if="place !== 'all'"> · {{ placeName(place) }}</template>
          </p>
          <button v-if="filtered" type="button" class="ks-clear" @click="clearFilters">Clear filters</button>
        </div>
        <p v-if="saveError" class="dmz-note" role="alert">This browser blocked saving, so marks will reset when you leave the page.</p>

        <section v-for="group in groups" :key="group.id" class="ks-group" :aria-labelledby="`ks-h-${group.id}`">
          <header class="ks-group-head">
            <h2 :id="`ks-h-${group.id}`">{{ group.name }}</h2>
            <p class="dmz-mono">{{ group.keys.length }} key{{ group.keys.length > 1 ? 's' : '' }}<template v-if="heldIn(group.keys)"> · {{ heldIn(group.keys) }} held</template></p>
          </header>
          <DmzPrisonRooms v-if="group.reviewed.length" :items="group.reviewed" :target="target" :searching="Boolean(query.trim()) || mark !== 'all'" />
          <div v-if="group.standard.length" class="ks-grid">
            <article
              v-for="key in group.standard" :id="`key-${key.id}`" :key="key.id" class="ks-key"
              :class="{ 'is-held': marks[key.id] === 'held', 'is-used': marks[key.id] === 'used', 'is-target': target === `#key-${key.id}` }"
            >
              <header class="ks-key-head">
                <h3>{{ key.name }}</h3>
                <div class="ks-key-meta">
                  <span>{{ key.type }}<template v-if="key.rarity"> · {{ key.rarity }}</template></span>
                  <span class="ks-badge" :class="`is-${key.confidence}`">{{ confidenceLabel(key.confidence) }}</span>
                  <span v-if="keyHaul(key)" class="ks-haul" :class="[`is-${keyHaul(key)?.haul}`, { 'is-unopened': !keyHaul(key)?.openings }]">{{ haulLabel(key) }}</span>
                </div>
              </header>
              <ul v-if="key.rooms.length" :id="`ks-rooms-${key.id}`" class="ks-rooms">
                <li v-for="(room, index) in key.rooms" v-show="index === 0 || showAllRooms(key)" :key="room.report">
                  <NuxtLink :to="placeLink(room.report)" class="ks-room">
                    <span class="ks-room-top">
                      <span class="ks-room-place w-semi"><template v-if="room.name">{{ room.name }} · </template>{{ roomPlace(room) }}</span>
                      <span class="ks-squares dmz-mono">
                        <span v-for="square in room.squares" :key="square" class="ks-sq" :class="{ 'is-place': room.placeSquare }" :title="room.placeSquare ? 'The place\'s square; no square is reported for this room' : undefined">{{ square }}<span v-if="room.placeSquare" class="sr-only"> (place square)</span></span>
                      </span>
                      <svg class="ks-pin" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z M9 4v14 M15 6v14" /></svg>
                    </span>
                    <span class="ks-room-where"><span v-if="roomDoubt(key, room)" class="ks-doubt dmz-mono">Room reported</span>{{ room.where }}</span>
                    <span class="sr-only">Show on the Tac-Map</span>
                  </NuxtLink>
                </li>
              </ul>
              <template v-else>
                <p class="ks-summary">{{ key.summary }}</p>
                <NuxtLink v-if="key.place" :to="placeLink(key.place)" class="ks-room ks-room--place">
                  <span class="ks-room-top">
                    <span class="ks-room-place w-semi">Named at {{ key.placeName }}</span>
                    <svg class="ks-pin" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z M9 4v14 M15 6v14" /></svg>
                  </span>
                  <span class="ks-room-where">No room reported yet</span>
                  <span class="sr-only">Show the place on the Tac-Map</span>
                </NuxtLink>
                <p v-else class="ks-none dmz-mono">No room reported yet</p>
              </template>
              <button v-if="key.rooms.length > 1 && !query.trim() && place === 'all' && target !== `#key-${key.id}`" type="button" class="ks-more-rooms"
                :aria-expanded="showAllRooms(key)" :aria-controls="`ks-rooms-${key.id}`"
                @click="expandedRooms[key.id] = !expandedRooms[key.id]">
                {{ showAllRooms(key) ? 'Hide additional rooms' : `Show ${key.rooms.length - 1} more ${key.rooms.length === 2 ? 'room' : 'rooms'}` }}
              </button>
              <DmzVideoGuides v-if="videosOf[key.id]?.length" :refs="videosOf[key.id] || []" title="Watch it done" variant="fold" />
              <footer class="ks-key-foot">
                <div class="ks-marks" role="group" :aria-label="`${key.name}: mark as`">
                  <button v-for="value in KEY_MARKS" :key="value" type="button" class="ks-mark dmz-mono" :class="`is-${value}`" :aria-pressed="marks[key.id] === value" @click="setMark(key.id, value)">
                    <svg v-if="marks[key.id] === value" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5 5L20 6" /></svg>
                    <span v-else class="ks-box" aria-hidden="true" />
                    {{ markLabel(value) }}
                  </button>
                </div>
                <DmzIntelLink v-if="key.intel" :id="key.intel" class="ks-intel">Intel<span class="sr-only"> entry for {{ key.name }}</span><span aria-hidden="true"> →</span></DmzIntelLink>
              </footer>
            </article>
          </div>
        </section>

        <div v-if="!shown.length" class="ks-empty dmz-panel">
          <p>No keys match {{ query.trim() ? `“${query.trim()}”` : 'these filters' }}.</p>
          <button type="button" class="dmz-pill dmz-pill--ghost" @click="clearFilters">Clear filters</button>
        </div>
        <p class="ks-foot dmz-mono">Prison search squares cover the whole reported area. On other key cards, a dashed square is the named place’s grid reference.</p>
      </div>

      <div class="ks-side">
        <details class="ks-help">
          <summary>How keys and locations work</summary>
          <div class="ks-help-body">
          <p>Ordered by what openings have shown. Top hauls come first, followed by steady, starter and unrated keys.</p>
          <p>Keys open locked loot rooms around Hajin. An in-game key description may name a grid square. You can keep keys in your Stash between deployments.</p>
          <p>Some keys are spent after one use, such as the Gun Store Weapons Locker key. Lieutenants can drop a key to their own loot room.</p>
          <p>Labels follow Intel: Official comes from Activision, Confirmed has two independent sources or in-game proof, and Reported has one source so far.</p>
          <span class="dmz-label dmz-mono ks-more-label">More on keys and doors</span>
          <ul class="ks-guides">
            <li v-for="entry in dmzKeyGuides" :key="entry.id"><DmzIntelLink :id="entry.id" anchor>{{ entry.name }}</DmzIntelLink></li>
          </ul>
          </div>
        </details>
        <details class="ks-help">
          <summary>Saved on this device</summary>
          <div class="ks-help-body">
          <p>Marks stay in this browser between matches. They are not linked to your game account.</p>
          <div class="ks-reset">
            <button type="button" class="dmz-pill dmz-pill--ghost" @click="resetAll">{{ confirmReset ? 'Confirm: clear all marks' : 'Clear all marks' }}</button>
            <button v-if="confirmReset" type="button" class="dmz-pill dmz-pill--ghost" @click="confirmReset = false">Keep them</button>
          </div>
          </div>
        </details>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ks-lede { max-width: 46rem; margin: 1rem 0 0; color: #dcd9cb; font-size: 1.0625rem; }

.ks-controls { position: relative; display: grid; margin-top: 1.125rem; padding: 0.625rem; background: #151a18; border: 1px solid var(--dz-line); border-radius: 12px; }
.ks-search { grid-row: 1; margin-right: 5.35rem; display: flex; align-items: center; gap: 0.625rem; min-height: 2.75rem; padding: 0 0.75rem; border: 1px solid var(--dz-line-strong); border-radius: 8px; background: #101412; }
.ks-search:focus-within, .ks-place:focus-within { border-color: var(--dz-accent); }
.ks-search svg, .ks-filter-fold summary svg, .ks-place svg { flex: none; width: 1.05rem; height: 1.05rem; fill: none; stroke: var(--dz-muted); stroke-width: 2; stroke-linecap: round; }
.ks-search input { flex: 1; min-width: 0; height: 2.75rem; border: 0; background: transparent; color: var(--dz-ink); font: inherit; outline: none; }
.ks-search input::placeholder { color: var(--dz-muted); }
.ks-seg { grid-row: 2; display: flex; flex-wrap: wrap; gap: 0.2rem; margin-top: 0.45rem; }
.ks-seg button, .ks-level { min-height: 2.75rem; padding: 0 0.65rem; border: 1px solid transparent; border-radius: 7px; background: transparent; color: var(--dz-ink-2); font-size: 0.875rem; font-weight: 650; cursor: pointer; }
.ks-seg button span { margin-left: 0.35rem; font-size: 0.75rem; color: var(--dz-muted); font-variant-numeric: tabular-nums; }
.ks-seg button:hover, .ks-level:hover { background: rgba(233, 230, 214, 0.07); }
.ks-seg button[aria-pressed='true'] { border-color: var(--dz-line-strong); background: rgba(233, 230, 214, 0.08); color: var(--dz-ink); }
.ks-filter-fold { grid-row: 3; }
.ks-filter-fold:not([open]) { height: 0; }
.ks-filter-fold summary { position: absolute; top: 0.625rem; right: 0.625rem; display: flex; align-items: center; gap: 0.4rem; min-height: 2.75rem; padding: 0 0.65rem; list-style: none; color: var(--dz-ink); cursor: pointer; }
.ks-filter-fold summary::-webkit-details-marker { display: none; }
.ks-filter-fold[open] summary { background: rgba(233, 230, 214, 0.08); border-radius: 7px; }
.ks-filter-count { min-width: 1.25rem; padding-inline: 0.25rem; text-align: center; border-radius: 4px; background: var(--dz-accent); color: var(--dz-bg); font-size: 0.75rem; }
.ks-filters { margin-top: 0.4rem; display: flex; flex-wrap: wrap; gap: 0.65rem 1.1rem; max-width: 100%; padding: 0.65rem 0.25rem 0.25rem; border-top: 1px solid var(--dz-line); }
.ks-field { min-width: 0; display: grid; align-content: start; gap: 0.2rem; padding: 0; border: 0; color: var(--dz-muted); font-size: 0.8rem; font-weight: 650; }
.ks-field legend { margin-bottom: 0.2rem; }
.ks-levels { display: flex; flex-wrap: wrap; gap: 0.35rem; }
.ks-level { border-color: var(--dz-line-strong); }
.ks-level[aria-pressed='true'] { color: var(--dz-ink); background: rgba(130, 201, 187, 0.13); border-color: var(--dz-teal); }
.ks-place { position: relative; display: flex; align-items: center; min-height: 2.75rem; border: 1px solid var(--dz-line-strong); border-radius: 7px; background: #101412; }
.ks-place select { appearance: none; width: 100%; min-width: 0; min-height: 2.625rem; padding: 0 2rem 0 0.55rem; border: 0; border-radius: inherit; background: transparent; color: var(--dz-ink); font: inherit; font-size: 0.9rem; cursor: pointer; }
.ks-place select:focus-visible { outline: none; }
.ks-place option { background: #161a19; color: var(--dz-ink); }
.ks-place svg { position: absolute; right: 0.65rem; pointer-events: none; }
.ks-layout { margin-top: 0.75rem; }
.ks-results { min-width: 0; }
.ks-result-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.25rem 0.75rem; min-height: 2.75rem; margin-bottom: 0.375rem; }
.ks-count { margin: 0; font-size: 0.875rem; color: var(--dz-muted); }
.ks-clear { min-height: 2.75rem; padding: 0 0.25rem; border: 0; background: none; color: var(--dz-ink); font-size: 0.875rem; text-decoration: underline; text-underline-offset: 0.2em; cursor: pointer; }
.ks-group { margin-top: 1.5rem; }
.ks-group:first-of-type { margin-top: 0; }
.ks-group-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0.25rem 1rem; margin-bottom: 0.75rem; padding-bottom: 0.5rem; border-bottom: 1px solid var(--dz-line); }
.ks-group-head h2 { margin: 0; font-size: 1.375rem; font-weight: 750; line-height: 1.2; color: var(--dz-ink); }
.ks-group-head p { margin: 0; font-size: 0.75rem; letter-spacing: 0.08em; text-transform: uppercase; color: var(--dz-muted); }
.ks-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(19rem, 1fr)); align-items: start; gap: 0.75rem; }

/* No backdrop blur here, as on the Intel cards: dozens of blurred cards scroll heavily. */
.ks-key { display: flex; flex-direction: column; gap: 0.5rem; padding: 0.8rem 0.85rem; background: rgba(20, 24, 23, 0.82); border: 1px solid var(--dz-line); border-radius: 10px; scroll-margin-top: 1.5rem; }
.ks-key.is-held { border-color: rgba(169, 217, 138, 0.6); box-shadow: inset 3px 0 var(--dz-green); }
.ks-key.is-used { background: rgba(20, 24, 23, 0.5); }
.ks-key.is-used h3 { color: var(--dz-muted); text-decoration: line-through; text-decoration-color: rgba(184, 185, 172, 0.7); }
.ks-key.is-target { border-color: var(--dz-accent); box-shadow: 0 0 0 1px var(--dz-accent), 0 0 24px rgba(221, 179, 99, 0.18); }
.ks-key-head { display: grid; gap: 0.38rem; }
.ks-key-meta { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0.15rem 0.65rem; color: var(--dz-muted); font-size: 0.78rem; }
.ks-badge { flex: none; font-weight: 650; }
.ks-badge.is-official { color: var(--dz-accent); }
.ks-badge.is-confirmed { color: var(--dz-green); }
.ks-badge.is-reported { color: var(--dz-teal); }
.ks-key h3 { margin: 0; font-size: 1.13rem; font-weight: 750; line-height: 1.25; color: var(--dz-ink); }
.ks-haul { color: var(--dz-ink-2); }
.ks-haul.is-top { color: var(--dz-accent); }
.ks-haul.is-starter, .ks-haul.is-unopened { color: var(--dz-muted); }
.ks-more-rooms { align-self: start; min-height: 2.75rem; padding: 0 0.3rem; border: 0; background: none; color: var(--dz-ink); font-size: 0.87rem; text-decoration: underline; text-underline-offset: 0.2em; cursor: pointer; }
.ks-rooms { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.375rem; }
.ks-room { display: flex; flex-direction: column; gap: 0.22rem; padding: 0.45rem 0.55rem; background: rgba(10, 12, 11, 0.35); border-left: 2px solid var(--dz-line-strong); color: inherit !important; text-decoration: none; }
.ks-room:hover { background: rgba(233, 230, 214, 0.08); border-left-color: var(--dz-ink); }
.ks-room-top { display: flex; align-items: center; gap: 0.5rem; }
.ks-room-place { flex: 1 1 auto; min-width: 0; font-size: 1rem; font-weight: 600; color: #f0eee2; }
.ks-squares { flex: none; display: flex; gap: 0.25rem; }
.ks-sq { padding: 0.05rem 0.4rem; border: 1px solid var(--dz-line-strong); border-radius: 4px; font-size: 0.75rem; font-weight: 700; color: var(--dz-ink); }
.ks-sq.is-place { border-style: dashed; color: var(--dz-muted); }
.ks-pin { flex: none; width: 1.125rem; height: 1.125rem; fill: none; stroke: var(--dz-muted); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.ks-room:hover .ks-pin { stroke: var(--dz-ink); }
.ks-room-where { font-size: 0.9rem; line-height: 1.45; color: #cfccbd; }
.ks-doubt { display: inline-block; margin-right: 0.5rem; padding: 0 0.4rem; border: 1px dashed var(--dz-teal); border-radius: 4px; font-size: 0.625rem; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: var(--dz-teal); vertical-align: 0.1em; }
.ks-summary { margin: 0; color: #dcd9cb; font-size: 0.95rem; }
.ks-none { margin: 0; font-size: 0.6875rem; letter-spacing: 0.08em; text-transform: uppercase; color: var(--dz-muted); }
.ks-key-foot { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; margin-top: auto; padding-top: 0.625rem; border-top: 1px solid var(--dz-line); }
.ks-marks { display: flex; gap: 0.375rem; }
.ks-mark { display: inline-flex; align-items: center; gap: 0.5rem; min-height: 2.75rem; padding: 0 0.65rem; border: 1px solid var(--dz-line-strong); border-radius: 7px; background: transparent; color: var(--dz-ink-2); font-size: 0.75rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; cursor: pointer; }
.ks-mark:hover { border-color: var(--dz-ink); color: #fff; }
.ks-mark svg { width: 0.875rem; height: 0.875rem; fill: none; stroke: currentColor; stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
.ks-box { width: 0.75rem; height: 0.75rem; border: 1.5px solid currentColor; }
.ks-mark.is-held[aria-pressed='true'] { background: var(--dz-green); border-color: var(--dz-green); color: var(--dz-bg); }
.ks-mark.is-used[aria-pressed='true'] { background: var(--dz-ink-2); border-color: var(--dz-ink-2); color: var(--dz-bg); }
.ks-intel { margin-left: auto; display: inline-flex; align-items: center; min-height: 2.75rem; padding: 0 0.25rem; font-size: 0.875rem; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--dz-ink) !important; text-underline-offset: 0.2em; }
.ks-empty { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem; }
.ks-empty p { margin: 0; color: #dcd9cb; }
.ks-foot { margin: 1rem 0 0; font-size: 0.6875rem; letter-spacing: 0.06em; text-transform: uppercase; color: var(--dz-muted); }

.ks-side { display: grid; gap: 0.5rem; margin-top: 1rem; }
.ks-help { background: #151a18; border: 1px solid var(--dz-line); border-radius: 12px; }
.ks-help summary { min-height: 2.75rem; padding: 0.65rem 0.85rem; color: var(--dz-ink); font-weight: 650; cursor: pointer; }
.ks-help-body { padding: 0 0.85rem 0.85rem; color: var(--dz-ink-2); font-size: 0.95rem; line-height: 1.6; }
.ks-help-body p { max-width: 65ch; padding-bottom: 0.4rem; }
.ks-controls :is(button, summary):focus-visible, .ks-layout :is(button, a, summary):focus-visible { outline: 2px solid var(--dz-accent); outline-offset: 2px; }
.ks-more-label { margin-top: 1.25rem; }
.ks-guides { list-style: none; margin: 0; padding: 0; }
.ks-guides li { font-size: 1rem !important; }
.ks-guides a { display: flex; align-items: center; min-height: 2.5rem; text-underline-offset: 0.2em; }
.ks-reset { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.ks-reset .dmz-pill { font-size: 0.95rem; min-height: 2.75rem; }

@media (max-width: 899px) {
  .ks-layout { margin-top: 0.4rem; }
  .ks-grid { grid-template-columns: 1fr; }
  .ks-key { scroll-margin-top: 4.25rem; }
  .ks-squares { flex-wrap: wrap; max-width: 40%; }
}
@media (max-width: 400px) {
  .ks-seg button, .ks-filter-fold summary { padding-inline: 0.38rem; }
  .ks-seg button span { margin-left: 0.2rem; }
}
</style>
