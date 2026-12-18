<script setup lang="ts">
import * as L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { x01Areas, x01Centers, x01FloorStairs, x01Grid, x01Square } from '#shared/dmz-x01.mjs'
import { compactGroups } from '#shared/dmz-marker-layout.mjs'
import { nearestFirst } from './tacmap/position'
import { encodeX01Layers, x01MarkerRole, x01Overview, x01LayerById } from '#shared/dmz-x01-layers.mjs'
import { svg } from './tacmap/glyphs'
import DmzMapChooser from './DmzMapChooser.vue'

const props = defineProps<{
  floor: string, interior: boolean, layers: string[] | null, area?: string, site?: string,
  markers: { id: string, area: string, name: string, kind: string, precision: string, at: number[] }[],
}>()
const emit = defineEmits<{
  select: [area: string, site?: string], change: [floor: string]
}>()
const host = ref<HTMLElement>()
const chooser = ref<InstanceType<typeof DmzMapChooser>>()
const grid = ref('')
const ready = ref(false)
const edges = ref<{ refresh: () => void }>()
onUpdated(() => edges.value?.refresh())
const enabled = (id: string) => props.layers === null || props.layers.includes(id)
const coordinate = (e: L.LeafletMouseEvent) => {
  grid.value = extent().contains(e.latlng) ? x01Square([e.latlng.lng, -e.latlng.lat]) : ''
}
let keepPosition = false
let map: L.Map | undefined
let base: L.ImageOverlay | undefined
let marks: L.LayerGroup
let observer: ResizeObserver
const centers: Record<string, number[]> = x01Centers
const currentMarker = () => props.markers.find(m => m.id === props.site)
const point = (p: number[]) => L.latLng(-p[1]!, p[0]!)
const facilityBounds = L.latLngBounds([[-1100, 0], [0, 1200]])
// vault-wing.svg uses the same east/south coordinates as both full plans.
const wingBounds = L.latLngBounds([[-328, 175], [-98, 405]])
const extent = () => props.interior ? wingBounds : facilityBounds
const crop = computed(() => {
  const bounds = extent()
  return { left: bounds.getWest(), top: -bounds.getNorth(), right: bounds.getEast(), bottom: -bounds.getSouth() }
})
function fit() { map?.fitBounds(extent(), { animate: false }) }
function focus() {
  if (map && props.interior) {
    fit()
    const marker = currentMarker()
    if (marker) {
      const center = map.project(map.getCenter())
      const target = map.project(point(marker.at))
      // Keep the selected approach away from the controls without losing the wing.
      map.panTo(map.unproject(center.add(target.subtract(center).multiplyBy(.38))), { animate: false })
    }
    return
  }
  const pos = currentMarker()?.at || centers[props.area || '']
  if (map && pos) map.setView(point(pos), Math.max(map.getZoom(), currentMarker() ? 0.6 : map.getBoundsZoom(facilityBounds) + .45), { animate: false })
}
// Keep the real locations fixed. A label may sit to either side of its
// location, with a short leader from floating area names to their center.
function placeLabels() {
  const root = host.value
  if (!root) return
  const frame = root.getBoundingClientRect()
  const occupied = [
    ...root.querySelectorAll<HTMLElement>('.x-pin:not(.area-title) .x-symbol, .x-count, .leaflet-control-zoom'),
    ...root.parentElement!.querySelectorAll<HTMLElement>('.fit, .north, .shared, .grid-readout, .dmz-grid-edge'),
  ].map(el => el.getBoundingClientRect())
  const labels = Array.from(root.querySelectorAll<HTMLElement>('.x-label'), el => ({
    el, symbol: el.parentElement!.getBoundingClientRect(), size: el.getBoundingClientRect(),
    priority: el.closest('.active') ? 2 : el.closest('.area-title') ? 1 : 0,
    above: !!el.closest('.above'),
  })).sort((a,b) => b.priority - a.priority)
  for (const { el, symbol, size, above, priority } of labels) {
    const cx = symbol.left + symbol.width / 2, cy = symbol.top + symbol.height / 2
    const pin = el.closest<HTMLElement>('.x-pin')!
    const tail = el.parentElement!.querySelector<HTMLElement>('.x-leader')
    if (tail) tail.hidden = true
    if (priority === 1) pin.tabIndex = -1
    el.style.visibility = 'hidden'
    if (cx < frame.left || cx > frame.right || cy < frame.top || cy > frame.bottom) continue
    const x = cx - size.width / 2
    const y = cy - size.height / 2
    const choices: [number, number][] = []
    if (priority === 1) choices.push([x, y])
    const gaps = priority === 1 ? [5, 16, 28, 42, 60, 78] : priority === 2 ? [6, 11, 18, 28, 40, 54, 72, 92] : [5]
    for (const gap of gaps) {
      const rows = [symbol.bottom + gap, symbol.top - size.height - gap]
      if (above) rows.reverse()
      for (const top of rows) choices.push([x, top])
      choices.push([symbol.right + gap, y], [symbol.left - size.width - gap, y])
      for (const top of rows) {
        choices.push([symbol.left, top], [symbol.right - size.width, top])
        if (tail) choices.push([cx + gap / 2, top], [cx - gap / 2 - size.width, top])
      }
    }
    for (const [start, top] of choices) {
      const left = Math.min(frame.right - size.width - 3, Math.max(frame.left + 3, start))
      const rect = new DOMRect(left, top, size.width, size.height)
      if (left < frame.left || top < frame.top + 2 || rect.bottom > frame.bottom - 2) continue
      if (occupied.some(r => rect.left < r.right + 3 && rect.right + 3 > r.left && top < r.bottom + 3 && rect.bottom + 3 > r.top)) continue
      occupied.push(rect)
      el.style.left = (left - symbol.left) + 'px'
      el.style.top = (top - symbol.top) + 'px'
      el.style.visibility = 'visible'
      if (tail) {
        pin.tabIndex = 0
        const dx = Math.max(left + 4, Math.min(cx, rect.right - 4)) - cx
        const dy = Math.max(top + 4, Math.min(cy, rect.bottom - 4)) - cy
        const length = Math.hypot(dx, dy)
        if (length > symbol.width / 2 + 9) {
          tail.style.width = length + 'px'
          tail.style.transform = 'rotate(' + Math.atan2(dy, dx) + 'rad)'
          tail.hidden = false
        }
      }
      break
    }
  }
}

const shortAreas: Record<string, string> = {
  'admin-offices': 'Admin', 'main-warehouse': 'Warehouse', 'control-room': 'Control',
  'supply-depot': 'Depot', 'power-generators': 'Generators', 'production-assembly': 'Assembly',
  'logistics-tunnel': 'Tunnel', 'pump-station': 'Pump', 'tech-lab': 'Tech', 'bio-lab': 'Bio',
}
const priority = ['area', 'exit', 'encounter', 'keys', 'encoder', 'printer', 'ammo', 'loot', 'bounty', 'lift', 'objective', 'spawn', 'stairs']

function draw() {
  if (!map) return
  marks.clearLayers()
  const projection = map
  const detailed = props.layers !== null || map.getZoom() >= -.45 || props.interior
  const small = map.getSize().x < 530 && map.getZoom() < -.45
  const other = props.floor === 'vault' ? 'warehouse' : 'vault'
  const stairName = 'Stairs · switch to ' + (other === 'vault' ? 'lower' : 'upper') + ' floor'
  const stairs = detailed && !props.interior && enabled('stairs')
    ? x01FloorStairs(props.floor).map((at, i) => ({
      id: 'stair-' + i, at, kind: 'stairs', name: stairName, area: '', precision: '',
    })) : []
  type Marker = typeof props.markers[number]
  const role = (m: Marker) => x01MarkerRole(m, props.layers)
  const active = (m: Marker) => props.site === m.id || (m.kind === 'area' && m.id === props.area && !currentMarker())
  const destinations = [...props.markers.filter(m => detailed || active(m) || x01Overview.includes(role(m))), ...stairs]
  const areas: Marker[] = []
  for (const a of props.interior ? [] : x01Areas) {
    if (a.floor !== props.floor && a.id !== 'power-generators') continue
    const m = { id: a.id, area: a.id, name: a.name, kind: 'area', at: centers[a.id]!, precision: 'Area' }
    if (active(m)) destinations.push(m)
    else if (enabled('area')) areas.push(m)
  }

  function choose(m: Marker) {
    if (m.kind === 'stairs') { keepPosition = true; emit('change', other) }
    else if (active(m)) focus()
    else emit('select', m.area, m.kind === 'area' ? undefined : m.id)
  }
  function openGroup(group: Marker[]) {
    chooser.value?.open([...group].sort(nearestFirst(group[0]!.at)).map(m => ({
      name: m.name, square: x01Square([m.at[0]!, m.at[1]!]), layer: role(m),
      category: x01LayerById.get(role(m))?.name || '', keywords: x01LayerById.get(role(m))?.short, choose: () => choose(m),
    })), projection.getZoom() < projection.getMaxZoom()
      ? () => projection.setView(point(group[0]!.at), projection.getZoom() + 1.2, { animate: false }) : undefined)
  }
  function paint(group: Marker[]) {
    const m = group[0]!
    const selected = active(m)
    const areaTitle = m.kind === 'area' && !selected
    const shared = group.length > 1
    const element = document.createElement('span')
    element.className = 'x-symbol'
    const layer = role(m)
    if (areaTitle) element.innerHTML = '<i class="x-leader" hidden></i>'
    else element.innerHTML = svg(layer)
    if (selected) element.insertAdjacentHTML('afterbegin', '<i class="x-leader" hidden></i>')
    const title = shared ? group.length + ' nearby locations · ' + group.map(i => i.name).join(', ')
      : m.name + (m.precision && !areaTitle ? ' · ' + m.precision.toLowerCase() : '')
    if (selected || areaTitle || (detailed && !shared && m.kind !== 'stairs')) {
      const text = document.createElement('span')
      text.className = 'x-label'
      text.textContent = small && areaTitle ? shortAreas[m.id] || m.name : m.name
      element.append(text)
    }
    if (shared) {
      const count = document.createElement('b')
      count.className = 'x-count'
      count.textContent = String(group.length)
      // Expose the location and number as separate words in reading order.
      element.append(' ', count)
    }
    const classes = ['x-pin', shared && !selected ? 'group' : m.kind]
    if (selected) classes.push('active')
    if (areaTitle) classes.push('area-title')
    if (['admin-offices', 'supply-depot', 'control-room', 'tech-lab', 'cargo-bay', 'pump-station'].includes(m.id)) classes.push('above')
    const marker = L.marker(point(m.at), {
      title, keyboard: true, zIndexOffset: selected ? 1300 : areaTitle ? 0 : 600,
      icon: L.divIcon({ html: element, className: classes.join(' '), iconSize: areaTitle ? [0, 0] : [32,32] }),
    }).addTo(marks)
    if (!element.querySelector('.x-label')) {
      const tip = document.createElement('span')
      tip.textContent = shared ? group.map(i => i.name).join(' · ') : m.name
      marker.bindTooltip(tip, { direction: 'top', offset: [0, -15], className: 'x-tip' })
    }
    const el = marker.getElement()!
    el.dataset.layer = layer
    el.dataset.site = m.id
    el.dataset.count = String(group.length)
    const visible = element.querySelector('.x-label')?.textContent
    const accessibleName = visible && shared ? visible + ' · ' + group.length + ' nearby locations · ' + group.slice(1).map(i => i.name).join(', ')
      : visible && !title.includes(visible) ? visible + ' · ' + title : title
    el.setAttribute('aria-label', accessibleName)
    el.setAttribute('role', 'button')
    if (shared) el.setAttribute('aria-haspopup', 'dialog')
    const click = () => shared ? openGroup(group) : choose(m)
    el.addEventListener('keydown', e => {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); click() }
    })
    marker.on('click', click)
    // Leaflet otherwise treats two quick taps on different pins as a map zoom
    // and closes the chooser that the second tap just opened.
    marker.on('dblclick', e => L.DomEvent.stopPropagation(e.originalEvent))
  }

  // Keep the selected destination centered. A group shows its highest-priority
  // symbol plus a count, and the chooser lists every member with the same icons.
  const rank = (m: Marker) => active(m) ? -1 : priority.indexOf(role(m))
  const spots = destinations.sort((a, b) => rank(a) - rank(b)).map(marker => {
    const { x, y } = projection.project(point(marker.at))
    return { anchor: [x, y], members: [marker] }
  })
  const groups = compactGroups(spots, 1, { x: 38, y: 38 })
  for (const group of groups) paint(group.members)
  for (const area of areas) paint([area])
  placeLabels()
}
function floorArt() {
  if (!map) return
  base?.remove()
  const art = props.interior ? 'vault-wing' : props.floor
  base = L.imageOverlay('/dmz/x01/' + art + '.svg', extent(), {
    alt: props.interior ? 'Shared Deep Vault outline' : 'X01 floor plan',
  }).addTo(map)
}
watch(host, element => {
  if (!element || map) return
  map = L.map(element, {
    crs: L.CRS.Simple, fadeAnimation: false, minZoom: -3, maxZoom: 2.5, zoomSnap: .1, zoomDelta: .6,
    maxBounds: extent().pad(.45), maxBoundsViscosity: .9, attributionControl: false, zoomAnimation: false,
  })
  marks = L.layerGroup().addTo(map)
  fit()
  floorArt()
  if (props.site || props.area) focus()
  draw()
  map.on('mousemove', coordinate)
  map.on('click', coordinate)
  map.on('mouseout movestart', () => { grid.value = '' })
  map.on('zoomend', draw)
  map.on('moveend', placeLabels)
  let size = map.getSize()
  observer = new ResizeObserver(() => {
    if (!map) return
    map.invalidateSize({ animate: false })
    const next = map.getSize()
    if (!size.equals(next)) {
      size = next
      if (props.site || props.area) focus()
      else fit()
    }
    draw()
  })
  observer.observe(element)
  ready.value = true
}, { flush: 'post' })
watch([() => props.floor, () => props.interior, () => props.area, () => props.site, () => encodeX01Layers(props.layers)], ([floor, interior], [oldFloor, oldInterior]) => {
  chooser.value?.close()
  const changedFloor = floor !== oldFloor || interior !== oldInterior
  if (changedFloor) {
    map?.setMaxBounds(extent().pad(.45))
    floorArt()
  }
  // A stair switches plans in place. Returning to the floor index or
  // changing filters should reveal the full set of destinations again.
  if (props.site || props.area) focus()
  else if (!changedFloor || !keepPosition) fit()
  keepPosition = false
  draw()
})
onBeforeUnmount(() => { observer?.disconnect(); map?.remove(); map = undefined })
</script>

<template>
  <div class="frame">
    <DmzMapChooser ref="chooser" zone="x01" />
    <div ref="host" class="canvas" role="region" :aria-label="interior ? 'Deep Vault shared outline' : 'X01 interactive floor plan'" />
    <DmzGridEdges v-if="ready && map" ref="edges" :map="map" :grid="x01Grid" :point="point" :crop="crop" top-first
      avoid=".leaflet-control-zoom, .fit, .north, .shared, .grid-readout, .x-symbol" @settled="placeLabels" />
    <span v-if="interior" class="shared">Shared outline<br>Lower floor grid</span>
    <button class="fit" type="button" @click="fit">{{ interior ? 'Fit vault' : 'Fit floor' }}</button>
    <span v-if="grid" class="grid-readout" aria-hidden="true">{{ grid }}</span>
    <span class="north" aria-hidden="true">↑ N</span>
  </div>
</template>

<style scoped>
.frame { position: relative; isolation: isolate; }
.canvas { height: var(--map-height); }
.shared { position: absolute; z-index: 500; top: 24px; left: 62px; padding: .3rem .38rem; border-radius: .25rem; color: var(--dz-ink-2); background: #12151af2; font: 560 .745rem/1.25 var(--fg-body); pointer-events: none; }
.fit, .north { position: absolute; z-index: 500; top: 24px; right: 23px; color: var(--dz-ink); background: #14171bf2; padding: .5rem .7rem; border: 1px solid #505860; border-radius: .32rem; font: 630 .82rem/1.2 var(--fg-body); }
.fit { min-height: 2.75rem; }
.fit:hover { background: #282e35; border-color: var(--dz-accent); }
.grid-readout { position: absolute; left: 10px; bottom: 10px; z-index: 500; padding: .25rem .45rem; background: #111418; border-radius: .24rem; color: var(--dz-ink); font: 550 .91rem var(--fg-mono); pointer-events: none; }
.north { top: auto; bottom: 21px; border: none; padding: .35rem .55rem; pointer-events: none; font: 540 .8rem/1.2 var(--fg-mono); }
.canvas :deep(.x-pin) { display: grid; place-items: center; color: #e2f3ec; }
.canvas :deep(.x-symbol) { display: grid; place-items: center; position: relative; width: 30px; height: 30px; border-radius: 50%; }
.canvas :deep(.x-symbol .map-badge) { display: block; width: 100%; height: 100%; filter: drop-shadow(0 1px 2px #060a0fda); }
.canvas :deep(.x-pin:is(:hover,:focus-visible) .map-badge) { filter: drop-shadow(0 0 2px white); }
.canvas :deep(.x-pin.active .x-symbol) { outline: 2px solid white; outline-offset: 1px; box-shadow: 0 0 0 5px #0b1017c9, 0 0 14px #fff7; }
.canvas :deep(.area-title) { pointer-events: none; }
.canvas :deep(.area-title .x-symbol) { width: 0; height: 0; }
.canvas :deep(.x-label) { position: absolute; z-index: 1; visibility: hidden; white-space: nowrap; background: #0c1014ed; padding: 3px 5px; border-radius: 3px; color: white; font: 610 12px/1.2 var(--fg-body); }
.canvas :deep(.area-title .x-label) { pointer-events: auto; font-size: 13px; font-weight: 710; box-shadow: inset 0 0 0 1px #adc7d452, 0 1px 3px #0009; }
.canvas :deep(.area-title:is(:hover,:focus-visible) .x-label) { outline: 2px solid var(--dz-accent); }
.canvas :deep(.x-leader) { position: absolute; left: 50%; top: 50%; pointer-events: none; height: 1px; box-shadow: 0 1px 1px #0a141c; background: #c7e7f19e; transform-origin: 0 50%; }
.canvas :deep(.x-leader::before) { content: ''; position: absolute; width: 5px; height: 5px; border-radius: 50%; background: #e1f4ff; left: -2px; top: -2px; box-shadow: 0 0 0 1px #0b1017; }
.canvas :deep(.active .x-label) { background: #fff; color: #131821; box-shadow: 0 0 0 2px #0a1019; font-size: 13px; font-weight: 740; }
.canvas :deep(.x-tip) { white-space: normal; max-width: min(14rem, 56vw); line-height: 1.3; font: 620 .8rem/1.35 var(--fg-body); border-color: var(--map-line); background: #10161c; color: #fff; }
.canvas :deep(.x-tip::before) { border-top-color: #10161c; }
.canvas :deep(.x-count) { position: absolute; z-index: 2; top: -7px; right: -7px; min-width: 17px; border-radius: 9px; padding: 1px 3px; box-sizing: border-box; text-align: center; font: 800 11px/14px var(--fg-body); color: #121820; background: #fff; box-shadow: 0 0 0 1.5px #080f16; }
.canvas :deep(.leaflet-control-zoom) { margin-top: 24px; border: 0; border-radius: .32rem; display: grid; gap: 4px; }
.canvas :deep(.leaflet-control-zoom a) { width: 44px; height: 44px; line-height: 42px; border: 1px solid #505860; border-radius: .32rem; color: var(--dz-ink); background: #14171bf2; }
.canvas :deep(.leaflet-control-zoom a.leaflet-disabled) { color: #969ba2; }
.canvas :deep(.leaflet-control-zoom a:hover) { border-color: var(--dz-accent); background: #282e35; }
@media (max-width: 530px) {
  .canvas :deep(.x-label), .canvas :deep(.area-title .x-label) { font-size: 11px; }
  .canvas :deep(.x-symbol:not(.area-title *)) { width: 27px; height: 27px; }
}
</style>
