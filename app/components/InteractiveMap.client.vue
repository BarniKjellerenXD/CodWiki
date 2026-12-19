<template>
  <section ref="rootRef" class="atlas" :class="{ 'atlas-expanded': expanded, 'z-field': fieldMap }" :aria-label="`${data.name} map`">
    <header v-if="!photoFinder" class="atlas-heading">
      <div v-if="fieldMap" class="z-title">
        <h2>{{ data.name }}</h2><span>{{ data.locations.length }} locations<span v-if="data.layers.length > 1"> · {{ data.layers.length }} layers</span></span>
      </div>
      <div v-else><span class="companion-label">Explore the map</span><h2>{{ data.name }}</h2></div>
      <button v-if="canReturn" type="button" class="companion-button" @click="emit('back')">← Back to step</button>
    </header>

    <ZombieMapFilters v-if="fieldMap" ref="fieldFilters" v-model="checkedFilters" v-model:query="query" v-model:show-highlights="showHighlights"
      :data="data" :options="filterOptions" :layer-id="layerId" :results="filteredLocations" :visible="visibleLocations"
      :highlighted="selectedLocations" :outside="outsideFilterCount" :photo-mode="photoMode"
      @layer="selectLayer" @photo="togglePhotoFinder" @results="openSearchResults" />
    <div v-if="fieldMap && query.trim() && !photoMode" class="z-search-status" role="status">
      <span>{{ filteredLocations.length }} {{ filteredLocations.length === 1 ? 'match' : 'matches' }} {{ searchAll ? 'across all filters' : 'in this view' }}</span>
      <button v-if="searchAll" type="button" @click="searchAll = false">Use current filters</button>
      <button v-else-if="otherMatches > 0" type="button" @click="searchAll = true">Search all locations (+{{ otherMatches }})</button>
    </div>
    <div v-if="!fieldMap && !photoFinder" class="atlas-fields">
      <label class="atlas-field atlas-search"><span>Find a location</span><input v-model="query" type="search" placeholder="Search rooms, items and landmarks…" autocomplete="off" /></label>
      <label v-if="data.layers.length > 1 && !data.cutaway" class="atlas-field atlas-layer-select"><span>Map layer</span><select v-model="layerId" @change="changeLayer"><option v-for="layer in data.layers" :key="layer.id" :value="layer.id">{{ layer.label }}{{ layerCount(layer.id) ? ` · ${layerCount(layer.id)} selected` : '' }}</option></select></label>
    </div>

    <MapCompactFilters v-if="!fieldMap && !photoFinder" v-model="checkedFilters" :data="data" :options="filterOptions" :layer-id="layerId" :query="query" @essentials="resetEssentials" @all="showAllFilters" />
    <div v-if="!fieldMap && !photoFinder" class="atlas-browse-status" aria-live="polite"><span>{{ browseLayerCount }} on this layer · {{ otherLayerCount }} on other layers</span><button v-if="selectedLocations.length" type="button" :aria-pressed="showHighlights" @click="showHighlights = !showHighlights">Guide highlight <span>{{ selectedLocations.length }}</span></button><span v-if="outsideFilterCount && showHighlights">+ {{ outsideFilterCount }} highlighted outside filters</span><button v-if="data.id === 'mw3-urzikstan'" type="button" :aria-pressed="photoMode" @click="togglePhotoFinder">USB photo finder</button><NuxtLink v-if="data.id === 'mw3-urzikstan'" class="atlas-portal-tool" to="/tools/mw3-rune-portals">Rune portal finder ↗</NuxtLink></div>
    <p v-if="!fieldMap && data.coverage" class="atlas-layer-note">{{ data.coverage.kind === 'schematic' ? 'Schematic · not to scale. ' : '' }}{{ data.coverage.note }}</p>

    <p v-if="unknownTarget" class="atlas-notice" role="status">That location is no longer in this map. Search the location list to find it.</p>
    <div class="atlas-workspace" :class="{ 'atlas-photo-mode': photoMode, 'atlas-cutaway-mode': !!data.cutaway }">
      <Mw3PhotoBoard v-if="photoMode" :selected="photoIds" :save-error="photoSaveError" @change="choosePhotos" @locate="revealPhotoMatches" />
      <MapShipCutaway v-if="data.cutaway" :data="data" :visible-locations="visibleLocations" :highlights="showHighlights ? selectedLocations : []" :focus-id="focusId" :query="query" @select="chooseLocation" />
      <div v-else class="atlas-map-column">
        <div v-if="!fieldMap" class="atlas-map-tools" role="group" aria-label="Map controls">
          <div class="atlas-zoom-controls"><button type="button" aria-label="Zoom in" :disabled="!ready || atMaxZoom" @click="zoom(1)">+</button><button type="button" aria-label="Zoom out" :disabled="!ready || atMinZoom" @click="zoom(-1)">−</button></div>
          <button type="button" :disabled="!ready" @click="fitOverview">Fit map</button>
          <button v-if="selectedLocations.length" type="button" :disabled="!ready" @click="fitSelection">Fit selected</button>
          <button type="button" :aria-pressed="expanded" @click="toggleExpand">{{ expanded ? '↙ Reduce' : '↗ Expand' }}</button>
          <button v-if="data.grid" type="button" :aria-pressed="showGrid" @click="showGrid = !showGrid">Grid</button>
          <label class="atlas-wheel"><input v-model="wheelZoom" type="checkbox" /> Scroll to zoom</label>
        </div>

        <div class="atlas-map-frame">
          <div ref="canvasRef" class="atlas-canvas" role="region" :inert="imageError || mapError" :aria-hidden="imageError || mapError ? true : undefined" :aria-label="`${data.name}, ${activeLayer?.label || 'overview'}. Use arrow keys to pan and plus or minus to zoom.`" :aria-describedby="`${data.id}-map-help`" />
          <div v-if="imageError || mapError" class="atlas-image-error" role="status"><strong>{{ mapError ? 'The map viewer could not open.' : 'The map image could not load.' }}</strong><span>You can still search locations and read their descriptions below.</span><button v-if="!mapError" type="button" class="companion-button" @click="renderLayer">Try image again</button></div>
          <div v-else-if="imageLoading" class="atlas-image-loading" role="status">Loading map artwork…</div>
          <template v-if="fieldMap && !imageError && !mapError">
            <ZombieMapTools :ready="ready" :at-min="atMinZoom" :at-max="atMaxZoom" :selection="!!selectedLocations.length"
              :expanded="expanded" :grid="!!data.grid" :show-grid="showGrid" :labels="showLabels"
              @zoom="zoom" @fit="fitOverview" @locate="fitSelection" @expand="toggleExpand" @grid="showGrid = !showGrid" @labels="showLabels = !showLabels" />
            <div v-if="!imageLoading && !visibleLocations.length" class="z-map-empty">
              <strong>{{ otherLayerCount ? 'No matches on this layer' : query.trim() ? 'No matching locations' : 'All locations hidden' }}</strong>
              <button v-if="otherLayerCount" type="button" @click="selectLayer(filteredLocations[0]!.layerId)">Go to {{ layerLabel(filteredLocations[0]!.layerId) }}</button>
              <button v-else-if="otherMatches" type="button" @click="searchAll = true">Search all locations</button>
              <button v-else-if="query.trim()" type="button" @click="query = ''">Clear search</button>
              <button v-else type="button" @click="resetEssentials">Restore overview</button>
            </div>
            <div v-if="schematic" class="z-pin-note">Schematic · not to scale</div>
            <div v-if="selectedLocations.length && !photoMode" class="z-pin-note z-selected-preview">
              <button type="button" @click="showDetails">
                <ZombieMapIcon :location="selectedLocations[0]" />
                <span>{{ selectedTitle }}</span><strong>Details ↓</strong>
              </button>
              <button type="button" aria-label="Clear selection" @click="clearSelection">×</button>
            </div>
          </template>
          <div v-else-if="!imageError && !mapError" class="atlas-map-caption"><span>{{ activeLayer?.label }}</span><span>{{ visibleLocations.length }} {{ visibleLocations.length === 1 ? 'location' : 'locations' }}</span></div>
        </div>

        <div v-if="fieldMap" :id="`${data.id}-map-help`" class="atlas-map-help">
          <span v-if="hasStacks"><b class="z-key-stack" aria-hidden="true">2</b> Select a count to see nearby locations</span>
          <span v-if="hasAreas"><i class="atlas-legend-area" aria-hidden="true" /> Approximate area</span>
          <span v-if="hasCandidates"><b class="z-key-candidate">?</b> Possible spawn</span>
          <span v-if="selectedTarget?.kind === 'sequence' && showHighlights"><b class="z-key-step" aria-hidden="true">1</b> Quest order</span>
          <label class="atlas-wheel"><input v-model="wheelZoom" type="checkbox" /> Scroll to zoom</label>
        </div>
        <div v-else :id="`${data.id}-map-help`" class="atlas-map-help"><span>Drag to pan · Pinch or use + / − to zoom</span><span><i class="atlas-legend-point" aria-hidden="true" /> Pin <i class="atlas-legend-area" aria-hidden="true" /> Approximate area</span></div>
        <p v-if="fieldMap && data.coverage" class="atlas-layer-note">{{ data.coverage.note }}</p>
        <p v-if="activeLayer?.note" class="atlas-layer-note">{{ activeLayer.note }}</p>
      </div>

      <ZombieMapStack v-if="fieldMap && overlapChoices.length" :items="overlapChoices" :can-zoom="!atMaxZoom"
        @choose="chooseOverlap" @close="closeOverlap" @zoom="zoomOverlap" />
      <aside ref="panelRef" class="atlas-panel" aria-label="Map locations">
        <section v-if="!fieldMap && overlapChoices.length" class="atlas-selection" aria-label="Locations sharing this point"><div class="atlas-selection-head"><h3>Locations at this point</h3><button type="button" class="atlas-text-button" @click="closeOverlap">Close</button></div><ul class="atlas-location-list"><li v-for="location in overlapChoices" :key="location.id"><button type="button" @click="chooseOverlap(location)"><MapGlyph :name="typeInfo(locationType(location)).icon" /><span>{{ location.label }}<small>{{ typeInfo(locationType(location)).label }}</small></span></button></li></ul></section>
        <section v-if="selectedLocations.length" class="atlas-selection" aria-label="Selected locations">
          <div class="atlas-selection-head"><span class="companion-label">{{ selectionKind }}</span><button type="button" class="atlas-text-button" @click="clearSelection">Clear</button></div>
          <h3 ref="selectionHeadingRef" tabindex="-1" aria-live="polite">{{ selectedTitle }}</h3>
          <p v-if="selectedTarget?.description">{{ selectedTarget.description }}</p>
          <p v-if="selectedTarget?.kind === 'candidates'" class="atlas-selection-note">Check these possible locations in this visit; read each location’s conditions.</p>
          <p v-else-if="selectedTarget?.kind === 'sequence' && selectedLocations.length > 1" class="atlas-selection-note">Numbers follow the guide order; they do not show a walking route.</p>
          <p v-else-if="selectedTarget?.kind === 'photo-match'" class="atlas-selection-note">Pin numbers match the reference photos you chose.</p>

          <div v-if="selectedLayers.length > 1" class="atlas-selected-layers" role="group" aria-label="Layers containing selected locations"><button v-for="layer in selectedLayers" :key="layer.id" type="button" :aria-pressed="layerId === layer.id" @click="selectLayer(layer.id)">{{ layer.label }} <span>{{ layerCount(layer.id) }}</span></button></div>

          <ol class="atlas-selected-list">
            <li v-for="(location, index) in selectedLocations" :key="location.id" :class="{ 'atlas-location-focused': focusId === location.id }">
              <button type="button" class="atlas-selected-location" :aria-pressed="focusId === location.id"
                :aria-label="fieldMap ? undefined : `Locate ${location.label} on ${layerLabel(location.layerId)}`"
                :title="fieldMap ? `Locate ${location.label} on ${layerLabel(location.layerId)}` : undefined" @click="focusLocation(location)">
                <ZombieMapIcon v-if="fieldMap && !locationNumber(location, index)" :location="location" />
                <span v-else class="atlas-location-number" :aria-hidden="!fieldMap">
                  <template v-if="locationNumber(location, index)"><span v-if="fieldMap" class="sr-only">{{ stepLabel }} </span>{{ locationNumber(location, index) }}</template>
                  <MapGlyph v-else :name="typeInfo(locationType(location)).icon" />
                </span>
                <span>{{ location.label }}<small>{{ layerLabel(location.layerId) }}{{ location.grid ? ` · Grid ${location.grid}` : '' }}{{ location.floor ? ` · ${location.floor}` : '' }}{{ location.state ? ` · ${location.state}` : '' }}</small></span>
                <span class="atlas-locate-symbol" aria-hidden="true">⌖</span>
              </button>
              <div class="atlas-location-description"><span v-if="location.precision === 'area'" class="atlas-precision">Approximate area</span><p>{{ location.description }}</p><NuxtLink v-if="data.id === 'mw3-urzikstan' && /^portals-(entry|exit)-m\d+$/.test(location.id)" :to="{ path: '/tools/mw3-rune-portals', query: { [location.id.startsWith('portals-exit-') ? 'to' : 'from']: location.id.split('-').at(-1) } }">{{ location.id.startsWith('portals-exit-') ? 'Show the rune code for this destination →' : 'Choose a destination from this entrance →' }}</NuxtLink><a v-if="sourceUrl(location.source)" :href="sourceUrl(location.source)" target="_blank" rel="noopener noreferrer">Location reference ↗</a></div>
            </li>
          </ol>

          <div v-if="relatedTargets.length" class="atlas-related"><span class="companion-label">In the guide</span><button v-for="target in relatedTargets" :key="target.id" type="button" class="atlas-guide-link" @click="emit('guide', target.guideAnchor!, target.guideId || data.id)">{{ target.title }} <span aria-hidden="true">↗</span></button></div>
          <div class="atlas-selection-actions"><button v-if="canReturn" type="button" class="companion-button primary" @click="emit('back')">← Back to step</button><button type="button" class="companion-button" @click="copyLink">Copy map link</button></div>
          <p v-if="copyMessage" class="atlas-copy-message" role="status">{{ copyMessage }}</p>
        </section>

        <template v-if="!photoMode || !photoIds.length">
        <div class="atlas-results-heading"><h3>{{ query.trim() ? 'Search results' : 'Locations' }}</h3><button v-if="fieldMap && !photoMode" type="button" class="z-list-edit" @click="fieldFilters?.openFilters()">Edit filters</button><span aria-live="polite">{{ filteredLocations.length }}</span></div>
        <p v-if="!fieldMap && selectedLocations.length && (query.trim() || checkedFilters.length)" class="atlas-results-note">Guide highlights stay visible when filters change. Clear the selection or turn off its highlight to hide them.</p>
        <p v-if="fieldMap && !filteredLocations.length" class="atlas-no-results">
          {{ query.trim() ? 'No matching locations.' : 'No location types selected.' }}
          <button v-if="otherMatches" type="button" class="atlas-text-button" @click="searchAll = true">Search all locations</button>
          <button v-else-if="query.trim()" type="button" class="atlas-text-button" @click="query = ''">Clear search</button>
          <button v-else type="button" class="atlas-text-button" @click="resetEssentials">Restore overview</button>
        </p>
        <p v-else-if="!filteredLocations.length" class="atlas-no-results">No locations match the enabled filters. <button v-if="query.trim()" type="button" class="atlas-text-button" @click="showAllFilters">Search all locations</button><button v-else type="button" class="atlas-text-button" @click="clearFilters">Clear filters</button></p>
        <ul v-else class="atlas-location-list">
          <li v-for="location in listedLocations" :key="location.id">
            <button type="button" :aria-pressed="selectedIds.has(location.id)" @click="chooseFromList(location, $event)"
              @mouseenter="previewPin(location.id)" @mouseleave="previewPin('')" @focus="previewPin(location.id)" @blur="previewPin('')">
              <ZombieMapIcon v-if="fieldMap" :location="location" />
              <span v-else class="atlas-list-symbol" :data-family="typeInfo(locationType(location)).family" :class="{ 'atlas-list-area': location.precision === 'area' }" aria-hidden="true"><MapGlyph :name="typeInfo(locationType(location)).icon" /></span>
              <span>{{ location.label }}<small>{{ layerLabel(location.layerId) }} · {{ typeInfo(locationType(location)).label }}<template v-if="fieldMap && location.grid"> · {{ location.grid }}</template><template v-if="fieldMap && location.availability === 'candidate'"> · Possible spawn</template></small></span>
              <span v-if="selectedIds.has(location.id)" class="atlas-list-check" aria-hidden="true">✓</span>
            </button>
          </li>
        </ul>
        </template>
      </aside>
    </div>

    <footer class="atlas-footer"><details><summary>Map sources &amp; credits</summary><ul><li v-for="source in data.sources" :key="source.url + source.name"><a :href="sourceUrl(source.url)" target="_blank" rel="noopener noreferrer">{{ source.name }} ↗</a><span v-if="source.note">{{ source.note }}</span></li></ul><p v-if="data.cutaway">Original interactive cutaway by CodWiki.</p><p v-else>Interactive viewer by CodWiki, using <a href="https://leafletjs.com" target="_blank" rel="noopener noreferrer">Leaflet</a>.</p></details></footer>
  </section>
</template>

<script setup lang="ts">
import * as L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import mapIcons from '~/data/mapIcons.json'
import { buildMapFilters, defaultMapFilters, filterMapLocations, migrateMapFilters, locationType, typeInfo } from '~/utils/mapFilters.mjs'
import { buildFieldFilters, fieldOverview, searchFieldMap, usesFieldMap } from '~/utils/zombieMap.mjs'
import { groupPins, samePoint } from '~/utils/zombieLayout.mjs'
import { decorateFieldPin, placeFieldLabels } from '~/utils/zombieMarkers.mjs'
import type { MapDataset, MapLayer, MapLocation, MapTarget } from '~/types/map'
import { normalizeBoardPhotos, photoTargetId, photosFromTarget, photoMapTarget, redWormPhotoAtlas, PHOTO_BOARD_KEY } from '~/utils/mw3PhotoBoard.mjs'

const props = withDefaults(defineProps<{ data: MapDataset; targetId?: string; active?: boolean; canReturn?: boolean; photoFinder?: boolean }>(), { targetId: '', active: true, canReturn: false, photoFinder: false })
const emit = defineEmits<{ select: [targetId: string]; back: []; guide: [anchor: string, guideId?: string]; ready: [] }>()
const rootRef = ref<HTMLElement | null>(null)
const canvasRef = ref<HTMLElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
const selectionHeadingRef = ref<HTMLElement | null>(null)
const layerId = ref(props.data.defaultLayer)
const query = ref('')
const fieldMap = computed(() => usesFieldMap(props.data, props.photoFinder))
const fieldFilters = ref<{ openFilters: () => void } | null>(null)
const searchAll = ref(false)
const showLabels = ref(true)
const hasStacks = ref(false)
const filterOptions = computed(() => fieldMap.value ? buildFieldFilters(props.data) : buildMapFilters(props.data))
const allTypes = computed(() => filterOptions.value.filter(option => option.id.startsWith('type:')).map(option => option.id))
const checkedFilters = ref<string[]>(defaultMapFilters(props.data))
const showHighlights = ref(true)
const photoBoardOpen = ref(false)
const photoIds = ref<number[]>([])
const photoSaveError = ref(false)
const expanded = ref(false)
const wheelZoom = ref(true)
const showGrid = ref(true)
const focusId = ref('')
const overlapChoices = ref<MapLocation[]>([])
let overlapTriggerId = ''
const ready = ref(false)
const imageError = ref(false)
const imageLoading = ref(true)
const mapError = ref(false)
const atMinZoom = ref(false)
const atMaxZoom = ref(false)
const copyMessage = ref('')
const activeLayer = computed(() => props.data.layers.find(layer => layer.id === layerId.value) || props.data.layers[0])
const schematic = computed(() => props.data.coverage?.kind === 'schematic' || /^schematic\b/i.test(activeLayer.value?.note || ''))
const locationIndex = computed(() => new Map(props.data.locations.map(location => [location.id, location])))
const photoMode = computed(() => props.data.id === 'mw3-urzikstan' && (props.photoFinder || photoBoardOpen.value) && !locationIndex.value.has(props.targetId))
const requestedTarget = computed(() => props.data.targets.find(target => target.id === props.targetId) || (props.data.id === 'mw3-urzikstan' ? photoMapTarget(props.targetId) as MapTarget | undefined : undefined))
const selectedTarget = computed(() => photoMode.value && photoIds.value.length ? photoMapTarget(photoTargetId(photoIds.value)) as MapTarget : requestedTarget.value)
const selectedLocations = computed(() => {
  const ids = selectedTarget.value?.locationIds || (locationIndex.value.has(props.targetId) ? [props.targetId] : [])
  return [...new Set(ids)].map(id => locationIndex.value.get(id)).filter((location): location is MapLocation => !!location)
})
const selectedIds = computed(() => new Set(selectedLocations.value.map(location => location.id)))
const selectedTitle = computed(() => selectedTarget.value?.title || selectedLocations.value[0]?.label || '')
const selectedLayers = computed(() => props.data.layers.filter(layer => layerCount(layer.id) > 0))
const unknownTarget = computed(() => !!props.targetId && !requestedTarget.value && !locationIndex.value.has(props.targetId))
const selectionKind = computed(() => selectedTarget.value?.kind === 'candidates' ? 'Possible locations' : selectedTarget.value?.kind === 'sequence' ? 'Quest stops' : selectedLocations.value.length > 1 ? 'Selected locations' : 'Selected location')
const allMatches = computed<MapLocation[]>(() => fieldMap.value && query.value.trim() && !photoMode.value
  ? searchFieldMap(props.data, filterOptions.value, allTypes.value, query.value) : [])
const filteredLocations = computed<MapLocation[]>(() => {
  if (photoMode.value && photoIds.value.length) return selectedLocations.value.filter(location => !query.value.trim() || [location.label, location.grid].join(' ').toLocaleLowerCase().includes(query.value.trim().toLocaleLowerCase()))
  const checked = props.photoFinder ? ['activity:red-worm:usb-devices'] : checkedFilters.value
  if (fieldMap.value) {
    if (searchAll.value && query.value.trim() && !photoMode.value) return allMatches.value
    return searchFieldMap(props.data, filterOptions.value, checked, query.value)
  }
  return filterMapLocations(props.data, filterOptions.value, checked, query.value)
})
const otherMatches = computed(() => Math.max(0, allMatches.value.length - filteredLocations.value.length))
const listedLocations = computed<MapLocation[]>(() => {
  const items = filteredLocations.value
  if (!fieldMap.value || query.value.trim() || props.data.layers.length < 2) return items
  return [...items.filter(item => item.layerId === layerId.value), ...items.filter(item => item.layerId !== layerId.value)]
})
const hasAreas = computed(() => visibleLocations.value.some(item => item.precision === 'area'))
const hasCandidates = computed(() => visibleLocations.value.some(item => item.availability === 'candidate' || item.perkType === 'mister-peeks'))
const browseLayerCount = computed(() => filteredLocations.value.filter(location => location.layerId === layerId.value).length)
const otherLayerCount = computed(() => filteredLocations.value.length - browseLayerCount.value)
const outsideFilterCount = computed(() => selectedLocations.value.filter(location => location.layerId === layerId.value && !filteredLocations.value.some(item => item.id === location.id)).length)
const visibleLocations = computed(() => {
  const matches = new Set(filteredLocations.value.map(location => location.id))
  return props.data.locations.filter(location => location.layerId === activeLayer.value?.id && (matches.has(location.id) || (showHighlights.value && selectedIds.value.has(location.id))))
})
const relatedTargets = computed(() => {
  const seen = new Set<string>()
  const targets = selectedTarget.value ? [selectedTarget.value] : props.data.targets.filter(target => target.locationIds.some(id => selectedIds.value.has(id)))
  return targets.filter(target => {
    if (!target.guideAnchor || seen.has(target.guideAnchor)) return false
    seen.add(target.guideAnchor)
    return true
  })
})

let map: L.Map | undefined
let artwork: L.ImageOverlay | undefined
let markers: L.LayerGroup | undefined
let gridLines: L.LayerGroup | undefined
let observer: ResizeObserver | undefined
let resizeFrame = 0
let copyTimer: ReturnType<typeof setTimeout> | undefined
let disposed = false
let reducedMotion = false
let motionQuery: MediaQueryList | undefined
let layerRevision = 0
let previouslyZeroSize = false
let lastCanvasWidth = 0
let lastCanvasHeight = 0
let pendingSelectionFocus = false

function resetEssentials() {
  checkedFilters.value = fieldMap.value ? fieldOverview(props.data, filterOptions.value) : defaultMapFilters(props.data, filterOptions.value)
}
function showAllFilters() { checkedFilters.value = [...allTypes.value] }
const stepLabel = computed(() => selectedTarget.value?.kind === 'photo-match' ? 'Photo' : 'Quest stop')
function locationNumber(location: MapLocation, index: number) {
  if (selectedTarget.value?.kind === 'photo-match') return redWormPhotoAtlas.photos.find(photo => photo.locationId === location.id)?.number || index + 1
  return selectedTarget.value?.kind === 'sequence' ? index + 1 : ''
}
function saveBoardPhotos() {
  try { localStorage.setItem(PHOTO_BOARD_KEY, JSON.stringify(photoIds.value)); photoSaveError.value = false } catch { photoSaveError.value = true }
}
function restoreBoardPhotos() {
  if (props.data.id !== 'mw3-urzikstan') return
  const linked = photosFromTarget(props.targetId)
  if (linked) { photoIds.value = linked; saveBoardPhotos(); return }
  if (props.targetId.startsWith('red-worm-photos-')) return
  try { photoIds.value = normalizeBoardPhotos(JSON.parse(localStorage.getItem(PHOTO_BOARD_KEY) || 'null')) } catch { /* The empty sheet remains usable. */ }
}
function choosePhotos(numbers: number[]) {
  photoIds.value = normalizeBoardPhotos(numbers)
  saveBoardPhotos()
  emit('select', photoTargetId(photoIds.value))
  focusId.value = ''
  renderMarkers()
  photoIds.value.length ? fitSelection() : fitOverview()
}
function togglePhotoFinder() {
  if (photoMode.value) { photoBoardOpen.value = false; emit('select', '') }
  else { photoBoardOpen.value = true; emit('select', photoIds.value.length ? photoTargetId(photoIds.value) : '') }
}
function clearSelection() { if (photoMode.value && photoIds.value.length) choosePhotos([]); else emit('select', '') }
function revealPhotoMatches() {
  fitSelection()
  canvasRef.value?.scrollIntoView({ block: 'center', behavior: reducedMotion ? 'instant' : 'smooth' })
  canvasRef.value?.focus({ preventScroll: true })
}
function layerLabel(id: string) { return props.data.layers.find(layer => layer.id === id)?.label || id }
function layerCount(id: string) { return selectedLocations.value.filter(location => location.layerId === id).length }
function sourceUrl(source?: string) {
  if (!source) return undefined
  const candidate = props.data.sources.find(item => item.name === source)?.url || source
  if (/^\/guides\/[a-z0-9-]+(?:#[a-z0-9_-]+)?$/.test(candidate)) return candidate
  try { const url = new URL(candidate); return /^(https?:)$/.test(url.protocol) ? url.href : undefined } catch { return undefined }
}
function coordinate(location: Pick<MapLocation, 'x' | 'y'>, layer: MapLayer): L.LatLng {
  return L.latLng((1 - location.y) * layer.height, location.x * layer.width)
}
function layerBounds(layer: MapLayer) { return L.latLngBounds([0, 0], [layer.height, layer.width]) }
function viewBounds(layer: MapLayer) {
  const crop = layer.focusBounds
  if (!crop || crop.flat().some(value => !Number.isFinite(value) || value < 0 || value > 1) || crop[0][0] >= crop[1][0] || crop[0][1] >= crop[1][1]) return layerBounds(layer)
  return L.latLngBounds([(1 - crop[1][1]) * layer.height, crop[0][0] * layer.width], [(1 - crop[0][1]) * layer.height, crop[1][0] * layer.width])
}
function animation() { return { animate: !reducedMotion && props.active, duration: 0.2 } }
function updateZoomButtons() {
  if (!map) return
  atMinZoom.value = map.getZoom() <= map.getMinZoom()
  atMaxZoom.value = map.getZoom() >= map.getMaxZoom()
}
function zoom(direction: number) {
  if (!map) return
  map.setZoom(map.getZoom() + direction * 0.5, animation())
}
function fitOverview() {
  if (!map || !activeLayer.value) return
  const layer = activeLayer.value
  const points = fieldMap.value && !schematic.value
    ? props.data.locations.filter(location => location.layerId === layer.id) : []
  const narrow = fieldMap.value && (canvasRef.value?.clientWidth || 0) <= 620
  if (points.length >= 3) {
    // Several layers share a single image. Frame the active layer's playable
    // extent, independent of the active filters, while keeping zoom-out access
    // to the complete source image and room for the floating controls.
    const extent = L.latLngBounds(points.map(item => coordinate(item, layer)))
    const base = map.getBoundsZoom(viewBounds(layer), false, L.point(40, 40))
    map.fitBounds(extent, {
      paddingTopLeft: narrow ? [27, 76] : [31, 32], paddingBottomRight: narrow ? [27, 38] : [76, 32],
      maxZoom: Math.min(map.getMaxZoom(), base + 1.5), animate: false,
    })
  } else if (fieldMap.value) {
    map.fitBounds(viewBounds(layer), {
      paddingTopLeft: narrow ? [20, 66] : [20, 20], paddingBottomRight: narrow ? [20, 48] : [70, 32], animate: false,
    })
  } else map.fitBounds(viewBounds(layer), { padding: [20, 20], animate: false })
  updateZoomButtons()
}
function frameLocations(locations: MapLocation[]) {
  if (!map || !activeLayer.value || !locations.length) return
  const layer = activeLayer.value
  const bounds = L.latLngBounds(locations.map(location => coordinate(location, layer)))
  const overviewZoom = map.getBoundsZoom(viewBounds(layer), false, L.point(40, 40))
  // A room-wide view retains context instead of jumping to the maximum zoom.
  map.fitBounds(bounds, { padding: [60, 60], maxZoom: Math.min(2, overviewZoom + (locations.length === 1 ? 1.5 : 2)), ...animation() })
  updateZoomButtons()
}
function fitSelection() {
  const locations = selectedLocations.value.filter(location => location.layerId === layerId.value)
  if (locations.length) frameLocations(locations)
  else if (selectedLocations.value[0]) selectLayer(selectedLocations.value[0].layerId)
  else fitOverview()
}
function clearFilters() { query.value = ''; showAllFilters() }
function showDetails() {
  selectionHeadingRef.value?.focus({ preventScroll: true })
  selectionHeadingRef.value?.scrollIntoView({ block: 'center', behavior: reducedMotion ? 'instant' : 'smooth' })
}
function openSearchResults() {
  const results = listedLocations.value
  if (!query.value.trim()) return
  if (results.length === 1) {
    chooseLocation(results[0]!)
    revealMobileMap()
  }
  else if (results.length) panelRef.value?.querySelector<HTMLButtonElement>('.atlas-location-list button')?.focus()
}
function revealMobileMap() {
  if (!fieldMap.value || !rootRef.value || rootRef.value.clientWidth > 815) return
  requestAnimationFrame(() => {
    const canvas = canvasRef.value
    if (disposed || !props.active || !canvas) return
    const box = canvas.getBoundingClientRect()
    if (box.top < 0 || box.bottom > window.innerHeight) {
      canvas.scrollIntoView({ block: 'center', behavior: reducedMotion ? 'instant' : 'smooth' })
    }
  })
}
function chooseFromList(location: MapLocation, event: MouseEvent) {
  chooseLocation(location)
  if (fieldMap.value && event.detail && rootRef.value && rootRef.value.clientWidth <= 815) {
    pendingSelectionFocus = false
    revealMobileMap()
  }
}
function chooseLocation(location: MapLocation) {
  if (selectedTarget.value && selectedIds.value.has(location.id)) { focusLocation(location); return }
  if (props.targetId === location.id) { focusLocation(location); return }
  pendingSelectionFocus = !!panelRef.value?.querySelector('.atlas-location-list')?.contains(document.activeElement)
  emit('select', location.id)
}
async function closeOverlap() {
  overlapChoices.value = []
  await nextTick()
  canvasRef.value?.querySelector<HTMLElement>(`[data-map-location="${CSS.escape(overlapTriggerId)}"]`)?.focus()
}
async function chooseOverlap(location: MapLocation) {
  overlapChoices.value = []
  chooseLocation(location)
  await nextTick()
  selectionHeadingRef.value?.focus()
}
function zoomOverlap() {
  if (!map || !activeLayer.value || !overlapChoices.value.length) return
  const bounds = L.latLngBounds(overlapChoices.value.map(item => coordinate(item, activeLayer.value!)))
  overlapChoices.value = []
  map.fitBounds(bounds, { padding: [64, 64], maxZoom: Math.min(map.getMaxZoom(), map.getZoom() + 2), animate: false })
  canvasRef.value?.focus({ preventScroll: true })
}
function focusLocation(location: MapLocation) {
  focusId.value = location.id
  if (layerId.value !== location.layerId) {
    layerId.value = location.layerId
    renderLayer()
    savePreferences()
  }
  renderMarkers()
  frameLocations([location])
}
function changeLayer() {
  focusId.value = ''
  overlapChoices.value = []
  renderLayer()
  if (layerCount(layerId.value)) fitSelection()
  savePreferences()
}
function selectLayer(id: string) { layerId.value = id; changeLayer() }
const pinElements = new Map<string, HTMLElement>()
let previewElement: HTMLElement | undefined
function previewPin(id: string) {
  if (!fieldMap.value) return
  previewElement?.classList.remove('z-preview')
  previewElement = pinElements.get(id)
  previewElement?.classList.add('z-preview')
}
function refreshLabels() {
  if (fieldMap.value && pinElements.size && showLabels.value && props.active) placeFieldLabels(canvasRef.value)
}
function markerGroups(layer: MapLayer, selected: Set<string>, touch: boolean) {
  if (fieldMap.value) {
    const zoom = map?.getZoom()
    if (zoom == null) return []
    return groupPins(visibleLocations.value, layer, zoom, selected, focusId.value, touch)
  }
  const positions = new Map<string, MapLocation[]>()
  for (const location of visibleLocations.value) {
    const key = `${location.x.toFixed(5)}:${location.y.toFixed(5)}`
    const group = positions.get(key) || []
    group.push(location)
    positions.set(key, group)
  }
  return [...positions.values()].map(members => ({ members, dx: 0, dy: 0 }))
}
function renderMarkers() {
  if (!map || !markers || !activeLayer.value) return
  const focusedMarkerId = (document.activeElement as HTMLElement | null)?.dataset?.mapLocation
  markers.clearLayers()
  const layer = activeLayer.value
  pinElements.clear()
  previewElement = undefined
  const highlights = fieldMap.value && !showHighlights.value ? new Set<string>() : selectedIds.value
  const touch = fieldMap.value && window.matchMedia('(pointer: coarse)').matches
  const size = fieldMap.value ? (touch ? 42 : 36) : 44
  const groups = markerGroups(layer, highlights, touch)
  hasStacks.value = fieldMap.value && groups.some(group => group.members.length > 1)
  for (const group of groups) {
    const { dx, dy } = group
    const coincident: MapLocation[] = group.members
    const location = coincident.find(item => focusId.value === item.id && highlights.has(item.id)) || coincident.find(item => highlights.has(item.id)) || coincident[0]!
    const selected = coincident.some(item => highlights.has(item.id))
    const focused = coincident.some(item => focusId.value === item.id && (!fieldMap.value || selected))
    const index = selectedLocations.value.findIndex(item => item.id === location.id)
    const position = coordinate(location, layer)
    const areas = coincident.filter(item => item.precision === 'area')
    const area = areas.find(item => highlights.has(item.id)) || (!fieldMap.value || samePoint(coincident) ? areas[0] : undefined)
    if (area) {
      const selectedArea = highlights.has(area.id)
      L.circle(fieldMap.value ? coordinate(area, layer) : position, { radius: Math.min(layer.width, layer.height) * (area.areaRadius || 0.03), className: selectedArea ? 'atlas-area atlas-area-selected' : 'atlas-area', weight: selectedArea ? 2 : 1, dashArray: '5 5', fillOpacity: selectedArea ? 0.18 : 0.07, interactive: false }).addTo(markers)
    }
    const symbol = document.createElement('span')
    symbol.className = `${fieldMap.value ? 'z-pin' : 'atlas-marker-symbol'}${selected ? ' atlas-marker-selected' : ''}${focused ? ' atlas-marker-focused' : ''}${location.precision === 'area' ? ' atlas-marker-area' : ''}`
    const identity = typeInfo(locationType(location))
    symbol.dataset.family = identity.family
    if (fieldMap.value) decorateFieldPin(symbol, location, coincident, dx, dy, selected, showLabels.value)
    else {
      // Icon markup comes only from the local, licensed static icon registry.
      symbol.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + ((mapIcons as Record<string,string>)[identity.icon] || mapIcons.MapPin) + '</svg>'
    }
    const number = selected ? locationNumber(location, index) : ''
    if (number) {
      const badge = document.createElement('small')
      badge.className = 'atlas-marker-number'
      badge.textContent = String(number)
      if (fieldMap.value) symbol.prepend(badge, ' ')
      else symbol.append(badge)
    }
    if (location.availability === 'candidate' || location.perkType === 'mister-peeks') symbol.classList.add('atlas-marker-candidate')
    if (!fieldMap.value && coincident.length > 1) { const badge = document.createElement('small'); badge.className = 'atlas-marker-stack'; badge.textContent = `×${coincident.length}`; symbol.append(badge) }
    symbol.setAttribute('aria-hidden', 'true')
    const pile = fieldMap.value && coincident.length > 1
    const title = pile ? `${coincident.length} ${samePoint(coincident) ? 'at this point' : 'nearby'} · ${location.label}` : `${location.label}${location.precision === 'area' ? ' (approximate area)' : ''}`
    const marker = L.marker(position, {
      icon: L.divIcon({ html: symbol, className: 'atlas-marker', iconSize: [size, size], iconAnchor: [size / 2 - dx, size / 2 - dy] }),
      title, keyboard: true, riseOnHover: true, zIndexOffset: selected ? 500 + (focused ? 100 : 0) : 0,
    })
    const label = document.createElement('span')
    label.textContent = fieldMap.value ? (pile ? title : `${location.label} · ${identity.label}`) : location.label
    marker.bindTooltip(label, { direction: 'top', offset: [0, -15], className: 'atlas-tooltip' })
    const activate = () => {
      if (coincident.length > 1) {
        overlapTriggerId = location.id
        overlapChoices.value = coincident
        nextTick(() => {
          if (panelRef.value) panelRef.value.scrollTop = 0
          if (!fieldMap.value) panelRef.value?.querySelector<HTMLButtonElement>('.atlas-location-list button')?.focus()
        })
      }
      else { overlapChoices.value = []; chooseLocation(location); revealMobileMap() }
    }
    marker.on('click', activate)
    marker.addTo(markers)
    const element = marker.getElement()
    element?.setAttribute('data-map-location', location.id)
    if (element && fieldMap.value) {
      element.dataset.count = String(coincident.length)
      for (const item of coincident) pinElements.set(item.id, element)
    }
    const pinName = fieldMap.value && number ? `${stepLabel.value} ${number} ${location.label}` : location.label
    element?.setAttribute('aria-label', coincident.length > 1
      ? `${coincident.length} locations ${fieldMap.value && !samePoint(coincident) ? 'nearby' : 'at this point'}: ${coincident.map(item => item.id === location.id ? pinName : item.label).join(', ')}`
      : `${pinName}, ${identity.label}${location.precision === 'area' ? ', approximate area' : ''}`)
    element?.setAttribute('aria-pressed', String(selected))
    // These markers use tooltips rather than Leaflet popups, so activate both
    // native button keys explicitly.
    if (element) {
      const onActivateKey = (event: Event) => { if ([' ', 'Enter'].includes((event as KeyboardEvent).key)) { event.preventDefault(); L.DomEvent.stopPropagation(event); activate() } }
      L.DomEvent.on(element, 'keydown', onActivateKey)
      marker.on('remove', () => L.DomEvent.off(element, 'keydown', onActivateKey))
      if (props.active && (focusedMarkerId === location.id || (fieldMap.value && coincident.some(item => item.id === focusedMarkerId)))) element.focus({ preventScroll: true })
    }
  }
  refreshLabels()
}
function removeArtwork() {
  const previous = artwork
  artwork = undefined
  // Leaflet attaches its own once('remove') listener to unregister zoom and
  // viewreset events from the map. Preserve that lifecycle listener.
  previous?.off('load error')
  previous?.remove()
}
function renderGrid() {
  gridLines?.clearLayers()
  if (!map || !activeLayer.value || !props.data.grid || !showGrid.value) return
  gridLines ||= L.layerGroup().addTo(map)
  const layer = activeLayer.value, { columns, rows } = props.data.grid
  const line = { color: 'white', opacity: .2, weight: 1, interactive: false }
  for (let i = 1; i < columns.length; i++) L.polyline([[0, layer.width * i / columns.length], [layer.height, layer.width * i / columns.length]], line).addTo(gridLines)
  for (let i = 1; i < rows.length; i++) L.polyline([[layer.height * i / rows.length, 0], [layer.height * i / rows.length, layer.width]], line).addTo(gridLines)
  function label(text: string, x: number, y: number) {
    const content = document.createElement('span')
    content.textContent = text
    L.marker(coordinate({ x, y }, layer), { interactive: false, keyboard: false, zIndexOffset: -1000, icon: L.divIcon({ html: content, className: 'atlas-grid-label', iconSize: [24, 22], iconAnchor: [12, 11] }) }).addTo(gridLines!)
  }
  columns.forEach((text, i) => label(text, (i + .5) / columns.length, .025))
  rows.forEach((text, i) => label(text, .025, (i + .5) / rows.length))
}
function renderLayer() {
  if (!map || !activeLayer.value) return
  const revision = ++layerRevision
  const layer = activeLayer.value
  removeArtwork()
  imageError.value = false
  imageLoading.value = true
  map.setMinZoom(-8)
  // Changing bounds while still centered on the previous image can start
  // a pan into the wrong part of a differently sized layer. Fit first.
  const bounds = viewBounds(layer).pad(0.35)
  if (fieldMap.value) map.setMaxBounds(L.latLngBounds([]))
  else map.setMaxBounds(bounds)
  artwork = L.imageOverlay(layer.image, layerBounds(layer), { alt: `${props.data.name} — ${layer.label}`, interactive: false })
  artwork.on('load', () => { if (!disposed && revision === layerRevision) { imageLoading.value = false; imageError.value = false } })
  artwork.on('error', () => { if (!disposed && revision === layerRevision) { imageLoading.value = false; imageError.value = true } })
  artwork.addTo(map)
  const minimum = map.getBoundsZoom(viewBounds(layer), false, L.point(40, 40))
  if (Number.isFinite(minimum)) map.setMinZoom(minimum - 0.5)
  renderGrid()
  renderMarkers()
  fitOverview()
  if (fieldMap.value) map.setMaxBounds(bounds)
}
function selectTarget() {
  focusId.value = ''
  overlapChoices.value = []
  copyMessage.value = ''
  if (props.targetId) showHighlights.value = true
  const linked = photosFromTarget(props.targetId)
  if (props.data.id === 'mw3-urzikstan' && linked) { photoBoardOpen.value = true; photoIds.value = linked; saveBoardPhotos() }
  else if (props.targetId && !props.photoFinder) photoBoardOpen.value = false
  const first = selectedLocations.value[0]
  if (first) {
    focusId.value = selectedLocations.value.length === 1 ? first.id : ''
    if (layerId.value !== first.layerId) { layerId.value = first.layerId; renderLayer() }
    renderMarkers()
    fitSelection()
  } else {
    renderMarkers()
  }
  // Reveal details after rendering. A list selection moves focus to its detail
  // heading; a map-pin selection keeps keyboard focus on the pin. Neither
  // action scrolls the surrounding page.
  const moveFocus = pendingSelectionFocus
  pendingSelectionFocus = false
  if (props.active && panelRef.value && selectedLocations.value.length) {
    const target = props.targetId
    nextTick(() => {
      if (disposed || !props.active || props.targetId !== target || !panelRef.value) return
      panelRef.value.scrollTop = 0
      if (moveFocus) selectionHeadingRef.value?.focus({ preventScroll: true })
    })
  }
  savePreferences()
}
function resizeMap() {
  cancelAnimationFrame(resizeFrame)
  resizeFrame = requestAnimationFrame(() => {
    if (!map || disposed || !canvasRef.value) return
    const box = canvasRef.value.getBoundingClientRect()
    if (!props.active || !box.width || !box.height) { previouslyZeroSize = true; return }
    const dimensionsChanged = box.width !== lastCanvasWidth || box.height !== lastCanvasHeight
    lastCanvasWidth = box.width
    lastCanvasHeight = box.height
    map.invalidateSize({ pan: false, animate: false })
    if (activeLayer.value) {
      // getBoundsZoom clamps to the previous minimum. A wide desktop minimum
      // would otherwise clip the first phone view after resizing.
      if (fieldMap.value && dimensionsChanged) map.setMinZoom(-8)
      const minimum = map.getBoundsZoom(viewBounds(activeLayer.value), false, L.point(40, 40))
      if (Number.isFinite(minimum)) map.setMinZoom(minimum - 0.5)
    }
    if (previouslyZeroSize || dimensionsChanged) {
      previouslyZeroSize = false
      selectedLocations.value.length ? fitSelection() : fitOverview()
    }
    updateZoomButtons()
    refreshLabels()
  })
}
async function toggleExpand() { expanded.value = !expanded.value; await nextTick(); resizeMap() }
function preferenceKey() { return `codwiki-map-ui-v3:${props.data.id}` }
function savePreferences() {
  try { localStorage.setItem(preferenceKey(), JSON.stringify({ layer: layerId.value, checked: checkedFilters.value, wheelZoom: wheelZoom.value, ...(fieldMap.value ? { showLabels: showLabels.value } : {}), ...(props.data.grid ? { showGrid: showGrid.value } : {}) })) } catch { /* Browsing remains usable without storage. */ }
}
function restorePreferences() {
  layerId.value = props.data.defaultLayer
  resetEssentials()
  wheelZoom.value = true
  showGrid.value = true
  showLabels.value = true
  const readSaved = (key:string) => { try { const value = JSON.parse(localStorage.getItem(key) || 'null'); return value && typeof value === 'object' && !Array.isArray(value) ? value : null } catch { return null } }
  const current = readSaved(preferenceKey())
  const v2 = readSaved(`codwiki-map-ui-v2:${props.data.id}`)
  const saved = current || v2 || readSaved(`codwiki-map-ui-v1:${props.data.id}`)
  if (saved || !fieldMap.value) checkedFilters.value = migrateMapFilters(props.data, filterOptions.value, saved, !!current)
  if (fieldMap.value && typeof saved?.showLabels === 'boolean') showLabels.value = saved.showLabels
  if (saved && props.data.layers.some(layer => layer.id === saved.layer)) layerId.value = saved.layer
  if ((current || v2) && typeof saved?.wheelZoom === 'boolean') wheelZoom.value = saved.wheelZoom
  if (props.data.grid && typeof saved?.showGrid === 'boolean') showGrid.value = saved.showGrid
}
async function copyLink() {
  const url = new URL(window.location.href)
  url.hash = `map:${encodeURIComponent(selectedTarget.value?.id || props.targetId)}`
  try {
    await navigator.clipboard.writeText(url.href)
    copyMessage.value = 'Map link copied.'
  } catch {
    copyMessage.value = 'Copy the address from your browser to share this location.'
  }
  clearTimeout(copyTimer)
  copyTimer = setTimeout(() => { copyMessage.value = '' }, 6000)
}
function preserveBrowserZoom(event: WheelEvent) {
  // Keep Ctrl/Command + wheel available to the browser and Electron app zoom.
  if (event.ctrlKey || event.metaKey) event.stopImmediatePropagation()
}
function motionChanged(event: MediaQueryListEvent) {
  reducedMotion = event.matches
  if (map) { map.options.inertia = !reducedMotion; if (reducedMotion) map.stop() }
}

watch(() => props.targetId, selectTarget)
watch([query, checkedFilters], () => {
  if (!fieldMap.value) return
  if (!query.value.trim()) searchAll.value = false
  if (panelRef.value) panelRef.value.scrollTop = 0
})
watch(checkedFilters, () => { searchAll.value = false })
watch([query, checkedFilters, searchAll, showHighlights, showLabels, photoIds, photoBoardOpen], () => { renderMarkers(); savePreferences() })
watch(wheelZoom, enabled => { if (enabled) map?.scrollWheelZoom.enable(); else map?.scrollWheelZoom.disable(); savePreferences() })
watch(showGrid, () => { renderGrid(); savePreferences() })
watch(() => props.active, async active => { if (active) { await nextTick(); resizeMap() } else { previouslyZeroSize = true; map?.stop() } })
watch(() => props.data, () => { query.value = ''; restorePreferences(); renderLayer(); selectTarget() })
onMounted(async () => {
  // Nuxt's synchronous client-only wrapper reveals its real DOM after mount.
  // Wait for that render before reading the canvas ref, including on tool pages.
  await nextTick()
  if (disposed) return
  restorePreferences()
  restoreBoardPhotos()
  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  reducedMotion = motionQuery.matches
  motionQuery.addEventListener('change', motionChanged)
  if (props.data.cutaway) {
    imageLoading.value = false
    ready.value = true
    selectTarget()
    nextTick(() => { if (!disposed) emit('ready') })
    return
  }
  if (!canvasRef.value) return
  try {
    canvasRef.value.addEventListener('wheel', preserveBrowserZoom, { capture: true, passive: true })
    // Leaflet 1.9.4 leaves a zoom-transition timeout pending after remove().
    // Disable that transition from construction so route changes and HMR
    // cannot run it against a detached map pane. Public pan APIs remain usable.
    map = L.map(canvasRef.value, { crs: L.CRS.Simple, minZoom: -8, maxZoom: 3, zoomSnap: 0.25, zoomDelta: 0.5, zoomControl: false, attributionControl: false, scrollWheelZoom: wheelZoom.value, zoomAnimation: false, fadeAnimation: false, markerZoomAnimation: false, inertia: !reducedMotion, maxBoundsViscosity: 0.8, bounceAtZoomLimits: false })
    markers = L.layerGroup().addTo(map)
    map.on('zoomend', updateZoomButtons)
    if (fieldMap.value) {
      map.on('zoomend', renderMarkers)
      map.on('moveend', refreshLabels)
      if (typeof document !== 'undefined') document.fonts?.ready.then(() => { if (!disposed) refreshLabels() })
    }
    renderLayer()
    selectTarget()
    if (photoMode.value && photoIds.value.length && !props.targetId) emit('select', photoTargetId(photoIds.value))
    ready.value = true
    observer = new ResizeObserver(resizeMap)
    observer.observe(canvasRef.value)
    resizeMap()
  } catch {
    mapError.value = true
    imageLoading.value = false
  }
  nextTick(() => { if (!disposed) emit('ready') })
})
onBeforeUnmount(() => {
  disposed = true
  cancelAnimationFrame(resizeFrame)
  clearTimeout(copyTimer)
  observer?.disconnect()
  motionQuery?.removeEventListener('change', motionChanged)
  canvasRef.value?.removeEventListener('wheel', preserveBrowserZoom, true)
  if (fieldMap.value) {
    map?.off('zoomend', renderMarkers)
    map?.off('moveend', refreshLabels)
  }
  pinElements.clear()
  map?.stop()
  removeArtwork()
  markers?.clearLayers()
  gridLines?.clearLayers()
  map?.off('zoomend', updateZoomButtons)
  map?.remove()
  map = undefined
})
</script>

<style scoped>
.atlas { min-width:0; padding:1.3rem 0 0; color:var(--text); }
.atlas :deep(.atlas-grid-label) { display:grid; place-items:center; color:var(--text); background:var(--surface); border:1px solid var(--line); border-radius:3px; font-size:.65rem; font-weight:650; pointer-events:none; }
.atlas-heading { display:flex; align-items:center; justify-content:space-between; gap:1rem; margin-bottom:1.1rem; }
.atlas-heading h2 { margin:.2rem 0 0; font-size:1.5rem; line-height:1.25; letter-spacing:-.025em; }
.atlas-fields { display:flex; gap:.8rem; }
.atlas-field { display:flex; flex-direction:column; min-width:0; gap:.4rem; font-size:.76rem; font-weight:650; }
.atlas-search { flex:1; }
.atlas-layer-select { flex:0 1 18rem; }
.atlas-field input,.atlas-field select { width:100%; min-height:46px; border:1px solid var(--line-strong); border-radius:var(--radius-sm); background:var(--surface-2); color:var(--text); padding:.7rem .85rem; font:inherit; font-size:.86rem; }
.atlas-field input::placeholder { color:var(--faint); font-weight:400; }
.atlas-filters { display:flex; gap:.4rem; flex-wrap:wrap; margin:.85rem 0 1rem; }
.atlas-filters button,.atlas-selected-layers button,.atlas-perk-switch button { display:inline-flex; align-items:center; gap:.4rem; min-height:38px; border:1px solid var(--line); border-radius:8px; background:var(--surface-2); color:var(--muted); padding:.4rem .65rem; font:inherit; font-size:.74rem; cursor:pointer; }
.atlas-filters button[aria-pressed=true],.atlas-selected-layers button[aria-pressed=true],.atlas-perk-switch button[aria-pressed=true] { color:var(--gold-bright); background:var(--gold-dim); border-color:var(--gold-border); }
.atlas-filters button>span:last-child,.atlas-selected-layers button>span,.atlas-perk-switch button>span { font-size:.67rem; opacity:.8; }
.atlas-perk-options { display:flex; align-items:center; gap:.6rem 1rem; flex-wrap:wrap; margin:-.25rem 0 1rem; }.atlas-perk-switch { display:flex; gap:.4rem; }.atlas-perk-options p { margin:0; color:var(--muted); font-size:.72rem; }.atlas-perk-switch button { min-height:40px; }
.atlas-category-symbol { color:var(--gold); font-size:.92rem; }
.atlas-subfilters { margin:-.2rem 0 1.1rem; padding:.7rem 0 .1rem; border-top:1px solid var(--line); }
.atlas-subfilter-buttons { display:flex; flex-wrap:wrap; gap:.4rem; }
.atlas-subfilter-buttons button { display:inline-flex; align-items:center; gap:.45rem; min-height:40px; border:1px solid var(--line); border-radius:8px; background:var(--surface); color:var(--muted); padding:.45rem .7rem; font:inherit; font-size:.76rem; cursor:pointer; }
.atlas-subfilter-buttons button[aria-pressed=true] { color:var(--gold-bright); background:var(--gold-dim); border-color:var(--gold-border); }
.atlas-subfilter-buttons button>span { font-size:.68rem; font-variant-numeric:tabular-nums; }
.atlas-subfilters p { margin:.55rem 0 .25rem; max-width:75ch; color:var(--muted); font-size:.76rem; line-height:1.6; }
.atlas-workspace { display:grid; grid-template-columns:minmax(0,1fr) 300px; gap:1rem; align-items:start; }
.atlas-cutaway-mode { grid-template-columns:minmax(0,1fr) 270px; }
.atlas-photo-mode { grid-template-columns:310px minmax(0,1fr); }
.atlas-photo-mode>.photo-board { grid-column:1; grid-row:1; }
.atlas-photo-mode>.atlas-map-column { grid-column:2; grid-row:1 / span 2; position:sticky; top:6rem; }
.atlas-photo-mode>.atlas-panel { grid-column:1; grid-row:2; max-height:440px; }
.atlas-map-column { min-width:0; }
.atlas-map-tools { display:flex; flex-wrap:wrap; align-items:center; gap:.35rem; margin-bottom:.55rem; }
.atlas-map-tools>button,.atlas-zoom-controls button { min-height:40px; border:1px solid var(--line-strong); border-radius:8px; background:var(--surface-2); color:var(--text); font:inherit; font-size:.74rem; padding:.4rem .65rem; cursor:pointer; }
.atlas-map-tools button:disabled { opacity:.4; cursor:default; }
.atlas-map-tools button[aria-pressed=true] { background:var(--gold-dim); border-color:var(--gold); }
.atlas-zoom-controls { display:flex; gap:.2rem; }
.atlas-zoom-controls button { width:40px; padding:.15rem; font-size:1.3rem; }
.atlas-wheel { display:flex; align-items:center; gap:.35rem; margin-left:auto; min-height:40px; font-size:.7rem; color:var(--muted); cursor:pointer; }
.atlas-wheel input { accent-color:var(--gold); width:16px; height:16px; }
.atlas-map-frame { position:relative; isolation:isolate; overflow:hidden; border:1px solid var(--line-strong); border-radius:var(--radius); background:#17191b; }
.atlas-canvas { width:100%; height:570px; height:clamp(430px,66dvh,750px); background:#17191b; background-image:linear-gradient(#ffffff04 1px,transparent 1px),linear-gradient(90deg,#ffffff04 1px,transparent 1px); background-size:32px 32px; }
.atlas-expanded .atlas-canvas { height:82dvh; min-height:570px; }
.atlas-canvas:focus-visible { outline:2px solid var(--gold); outline-offset:-3px; }
.atlas-map-caption { position:absolute; z-index:700; right:.65rem; bottom:.65rem; left:.65rem; display:flex; justify-content:space-between; gap:.5rem; pointer-events:none; color:#ede9df; font-size:.66rem; }
.atlas-map-caption span { padding:.35rem .6rem; border:1px solid #6c65504d; border-radius:6px; background:#17191bef; }
.atlas-image-error { position:absolute; inset:0; z-index:800; display:flex; align-items:center; justify-content:center; flex-direction:column; gap:.8rem; background:var(--surface-2); text-align:center; padding:2rem; }
.atlas-image-error strong { font-size:1rem; }.atlas-image-error>span { max-width:32ch; font-size:.86rem; color:var(--muted); }
.atlas-image-loading { position:absolute; z-index:700; top:1rem; left:50%; transform:translateX(-50%); width:max-content; max-width:90%; padding:.6rem .8rem; background:var(--surface); border:1px solid var(--line); border-radius:8px; color:var(--muted); font-size:.8rem; }
.atlas-map-help { display:flex; justify-content:space-between; flex-wrap:wrap; gap:.5rem; margin:.65rem 0; color:var(--muted); font-size:.66rem; }
.atlas-map-help>span:last-child { display:flex; align-items:center; gap:.35rem; }
.atlas-legend-point { width:8px; height:8px; border-radius:50%; background:var(--gold); display:inline-block; }
.atlas-legend-area { display:inline-block; width:15px; height:15px; margin-left:.4rem; border:1px dashed var(--gold); border-radius:50%; background:var(--gold-dim); }
.atlas-layer-note,.atlas-notice { border-left:2px solid var(--gold-border); margin:.8rem 0 0; padding:.15rem 0 .15rem .75rem; font-size:.76rem; line-height:1.65; color:var(--muted); }
.atlas-notice { margin:0 0 1rem; }
.atlas-panel { min-width:0; max-height:850px; max-height:calc(66dvh + 120px); overflow:auto; border:1px solid var(--line); border-radius:var(--radius); background:var(--surface-2); scrollbar-width:thin; scrollbar-color:var(--line-strong) transparent; }
.atlas-expanded .atlas-panel { max-height:calc(82dvh + 45px); }
.atlas-selection { padding:1rem; border-bottom:1px solid var(--line); background:var(--surface); }
.atlas-selection-head { display:flex; justify-content:space-between; align-items:center; gap:.5rem; }
.atlas-selection-head .companion-label { font-size:.63rem; }
.atlas-selection h3 { margin:.5rem 0; font-size:1.12rem; line-height:1.35; letter-spacing:-.018em; }
.atlas-selection>p { margin:.5rem 0; font-size:.77rem; line-height:1.65; color:var(--muted); }
.atlas-selection .atlas-selection-note { color:var(--gold-bright); font-size:.71rem; }
.atlas-text-button { min-height:32px; border:0; padding:.1rem .15rem; background:none; color:var(--gold-bright); font:inherit; font-size:.73rem; cursor:pointer; text-decoration:underline; text-underline-offset:3px; }
.atlas-selected-layers { display:flex; gap:.35rem; flex-wrap:wrap; margin:.85rem 0; }
.atlas-selected-layers button { text-align:left; font-size:.69rem; }
.atlas-selected-list { list-style:none; padding:0; margin:.85rem 0 0; display:flex; flex-direction:column; gap:.55rem; }
.atlas-selected-list>li { min-width:0; border:1px solid var(--line); border-radius:9px; overflow:hidden; }
.atlas-selected-list>li.atlas-location-focused { border-color:var(--gold-border); background:var(--gold-dim); }
.atlas-selected-location { display:flex; gap:.55rem; align-items:center; width:100%; border:0; background:none; color:var(--text); padding:.65rem; font:inherit; font-size:.77rem; line-height:1.4; font-weight:650; text-align:left; cursor:pointer; }
.atlas-selected-location>span:nth-child(2) { flex:1; min-width:0; }
.atlas-location-number { display:grid; place-items:center; flex:none; width:23px; height:23px; border:1px solid var(--gold-border); border-radius:6px; color:var(--gold-bright); font-size:.68rem; }
.atlas-locate-symbol { color:var(--gold-bright); font-size:1.05rem; }
.atlas-selected-location small,.atlas-location-list small { display:block; color:var(--muted); font-size:.65rem; line-height:1.5; font-weight:400; margin-top:.18rem; }
.atlas-location-description { padding:0 .7rem .7rem; }.atlas-location-description p { font-size:.73rem; line-height:1.65; margin:.3rem 0 0; color:var(--muted); }
.atlas-precision { display:inline-block; font-size:.59rem; color:var(--gold-bright); border:1px dashed var(--gold-border); border-radius:4px; padding:.1rem .35rem; }
.atlas-location-description a { display:inline-block; color:var(--gold-bright); font-size:.69rem; padding-top:.45rem; text-decoration:underline; text-underline-offset:3px; }
.atlas-related { margin-top:1rem; }.atlas-related>.companion-label { font-size:.6rem; }
.atlas-guide-link { display:flex; gap:.4rem; justify-content:space-between; width:100%; min-height:38px; border:0; border-bottom:1px solid var(--line); background:none; color:var(--gold-bright); padding:.5rem 0; font:inherit; font-size:.73rem; text-align:left; cursor:pointer; }
.atlas-selection-actions { display:flex; flex-wrap:wrap; gap:.4rem; margin-top:1rem; }.atlas-selection-actions .companion-button { font-size:.72rem; padding:.5rem .65rem; }
.atlas-copy-message { font-size:.72rem; color:var(--gold-bright); margin:.5rem 0 0; }
.atlas-results-heading { display:flex; align-items:center; justify-content:space-between; padding:.85rem 1rem .5rem; }.atlas-results-heading h3 { margin:0; font-size:.82rem; }.atlas-results-heading>span { color:var(--muted); font-size:.7rem; }
.atlas-results-note { margin:0; padding:0 1rem .6rem; color:var(--muted); font-size:.68rem; line-height:1.6; }
.atlas-no-results { margin:0; padding:.7rem 1rem 1rem; color:var(--muted); font-size:.8rem; }
.atlas-location-list { list-style:none; margin:0; padding:0 .45rem .5rem; }.atlas-location-list>li { margin:0; }
.atlas-location-list button { display:flex; width:100%; align-items:center; gap:.6rem; min-height:54px; background:none; border:1px solid transparent; border-radius:8px; color:var(--text); padding:.6rem .5rem; text-align:left; font:inherit; font-size:.75rem; line-height:1.35; cursor:pointer; }
.atlas-location-list button:hover { background:var(--surface-3); }.atlas-location-list button[aria-pressed=true] { border-color:var(--gold-border); background:var(--gold-dim); }
.atlas-location-list button>span:nth-child(2) { flex:1; min-width:0; }
.atlas-list-symbol { display:grid; place-items:center; flex:none; border:1px solid var(--line-strong); border-radius:6px; width:26px; height:26px; font-size:.8rem; color:var(--gold-bright); }
.atlas-list-symbol.atlas-list-area { border-style:dashed; border-radius:50%; }.atlas-list-check { color:var(--gold-bright); font-size:.8rem; }
.atlas-footer { margin-top:1rem; padding:.7rem 0 0; border-top:1px solid var(--line); color:var(--muted); font-size:.7rem; }.atlas-footer summary { cursor:pointer; min-height:32px; }.atlas-footer ul { list-style:none; padding:0; margin:.5rem 0; display:flex; flex-direction:column; gap:.6rem; }.atlas-footer li>span { display:block; margin-top:.15rem; font-size:.68rem; line-height:1.6; }.atlas-footer a { color:var(--gold-bright); text-decoration:underline; text-underline-offset:3px; }.atlas-footer p { font-size:.68rem; }
.atlas button:not(:disabled):hover { border-color:var(--gold-border); }.atlas :is(button,input,select,a,h3):focus-visible { outline:2px solid var(--gold); outline-offset:2px; }
.atlas :deep(.atlas-marker) { background:none; border:0; display:grid; place-items:center; }
.atlas :deep(.atlas-marker-symbol) { display:grid; place-items:center; width:28px; height:28px; border:2px solid #edc984; border-radius:8px; background:#252019; color:#f8dda8; box-shadow:0 1px 5px #000b; font:800 15px/1 system-ui,sans-serif; }
.atlas :deep(.atlas-marker-area) { border-style:dashed; border-radius:50%; }
.atlas :deep(.atlas-marker-selected) { background:#edc984; color:#21170a; border-color:#fff3d8; width:32px; height:32px; }
.atlas :deep(.atlas-marker-focused) { outline:2px solid #edc984; outline-offset:3px; }
.atlas :deep(.atlas-marker:focus-visible) { outline:2px solid #fff3d8; outline-offset:2px; border-radius:8px; }
.atlas :deep(.atlas-area) { stroke:#e4b766; fill:#e4b766; }.atlas :deep(.atlas-area-selected) { stroke:#ffe0a8; fill:#e4b766; }
.atlas :deep(.atlas-tooltip) { border:1px solid #6c5c3c; border-radius:6px; background:#1c1e22; box-shadow:0 2px 6px #0005; color:#f5eddc; font:500 12px/1.5 system-ui,sans-serif; padding:.35rem .55rem; white-space:normal; max-width:230px; }.atlas :deep(.atlas-tooltip:before) { border-top-color:#6c5c3c; }
.atlas :deep(.leaflet-image-layer) { max-width:none !important; max-height:none !important; margin:0 !important; border-radius:0 !important; cursor:grab; }
@media (max-width:1050px) { .atlas-workspace { grid-template-columns:minmax(0,1fr) 270px; gap:.75rem; }.atlas-wheel { margin-left:0; }.atlas-map-help { font-size:.61rem; } }
@media (max-width:760px) { .atlas-workspace { display:flex; flex-direction:column; }.atlas-map-column,.atlas-panel { width:100%; }.atlas-panel,.atlas-expanded .atlas-panel { max-height:none; }.atlas-location-list { max-height:350px; overflow:auto; }.atlas-selection { padding:1rem; }.atlas-canvas { height:460px; height:60dvh; min-height:330px; }.atlas-expanded .atlas-canvas { height:80dvh; min-height:400px; }.atlas-fields { flex-wrap:wrap; }.atlas-search { flex-basis:100%; }.atlas-layer-select { flex-basis:100%; }.atlas-field>span { font-size:.73rem; }.atlas-heading h2 { font-size:1.25rem; }.atlas-heading>.companion-button { font-size:.75rem; padding:.5rem .65rem; }.atlas-map-tools { gap:.3rem; }.atlas-wheel { margin-left:auto; }.atlas-selected-list { display:grid; grid-template-columns:repeat(auto-fit,minmax(230px,1fr)); }.atlas-filters { flex-wrap:nowrap; overflow-x:auto; padding:2px 2px 8px; margin-left:-2px; margin-right:-2px; scrollbar-width:thin; }.atlas-filters button { white-space:nowrap; min-height:42px; }.atlas-map-help { font-size:.64rem; }.atlas-layer-note { margin-bottom:.5rem; } }
@media (max-width:390px) { .atlas-wheel { margin-left:0; }.atlas-heading { gap:.5rem; }.atlas-heading h2 { font-size:1.05rem; }.atlas-selected-list { display:flex; } }
@media (min-width:761px) and (max-width:1050px) { .atlas-photo-mode { grid-template-columns:280px minmax(0,1fr); } }
@media (max-width:760px) { .atlas-photo-mode>.photo-board { width:100%; }.atlas-photo-mode>.atlas-map-column { position:static; }.atlas-photo-mode>.atlas-panel { max-height:none; }.atlas-subfilter-buttons button { min-height:44px; }.atlas-subfilters p { font-size:.73rem; } }
@media (prefers-reduced-motion:reduce) { .atlas :deep(*) { animation:none !important; transition:none !important; } }

.atlas-browse-status { display:flex; align-items:center; gap:.5rem 1rem; flex-wrap:wrap; margin:0 0 1rem; color:var(--muted); font-size:.73rem; }
.atlas-browse-status button { min-height:40px; padding:.4rem .6rem; border:1px solid var(--line); border-radius:7px; color:var(--text); background:var(--surface-2); font:inherit; font-size:.72rem; cursor:pointer; }
.atlas-browse-status button[aria-pressed=true] { border-color:var(--gold-border); color:var(--gold-bright); }
.atlas-portal-tool { display:inline-flex; align-items:center; min-height:40px; padding:.4rem .6rem; border:1px solid var(--gold-border); border-radius:7px; color:var(--gold-bright); background:var(--gold-dim); text-decoration:none; }
.atlas-list-symbol svg,.atlas-location-number svg { width:17px; height:17px; }
.atlas-location-list button>svg { width:20px; height:20px; flex:none; }
.atlas-list-symbol[data-family=blue] { color:light-dark(#17577f,#8accef); }
.atlas-list-symbol[data-family=green] { color:light-dark(#386625,#a6da91); }
.atlas-list-symbol[data-family=purple] { color:light-dark(#77468a,#d3a5eb); }
.atlas-list-symbol[data-family=orange] { color:light-dark(#834e20,#efb982); }
.atlas-list-symbol[data-family=red] { color:light-dark(#9a3731,#f29d97); }
.atlas :deep(.atlas-marker-symbol) { position:relative; width:30px; height:30px; background:#202329; color:#dedbd2; border-color:currentColor; border-radius:7px; }
.atlas :deep(.atlas-marker-symbol svg) { width:20px; height:20px; }
.atlas :deep(.atlas-marker-symbol[data-family=blue]) { color:#8accef; border-radius:50%; }
.atlas :deep(.atlas-marker-symbol[data-family=green]) { color:#a6da91; }
.atlas :deep(.atlas-marker-symbol[data-family=purple]) { color:#d3a5eb; border-radius:3px; }
.atlas :deep(.atlas-marker-symbol[data-family=orange]) { color:#efb982; }
.atlas :deep(.atlas-marker-symbol[data-family=gold]) { color:#edca84; border-radius:10px 3px 10px 3px; }
.atlas :deep(.atlas-marker-symbol[data-family=red]) { color:#f29d97; }
.atlas :deep(.atlas-marker-selected) { width:34px; height:34px; background:#202329; box-shadow:0 0 0 2px #edc984,0 2px 6px #000b; border-color:currentColor; }
.atlas :deep(.atlas-marker-area) { border-style:dashed; }
.atlas :deep(.atlas-marker-candidate::after) { content:'?'; position:absolute; top:-6px; left:-5px; color:#202329; background:#eee7d8; width:13px; height:13px; border-radius:50%; font:700 10px/13px system-ui; }
.atlas :deep(.atlas-marker-number) { position:absolute; right:-8px; bottom:-7px; min-width:17px; height:17px; border-radius:5px; background:#edc984; color:#21170a; border:1px solid #fff3d8; font:700 11px/16px system-ui; text-align:center; }
.atlas :deep(.atlas-marker-stack) { position:absolute; left:-10px; top:-9px; min-width:20px; height:17px; padding:0 2px; border-radius:5px; background:#242c37; color:#f1d39a; border:1px solid #f1d39a; font:700 10px/16px system-ui; text-align:center; }
</style>
