<script setup lang="ts">
import * as L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { x01Areas, x01Centers, x01FloorStairs, x01Grid, x01Square } from '#shared/dmz-x01.mjs'

import { encodeX01Layers, x01LayerById, x01MarkerLayers } from '#shared/dmz-x01-layers.mjs'

const props = defineProps<{
  floor: string, interior: boolean, layers: string[] | null, area?: string, site?: string,
  markers: { id: string, area: string, name: string, kind: string, precision: string, at: number[] }[],
}>()
const emit = defineEmits<{
  select: [area: string, site?: string], change: [floor: string]
}>()
const host = ref<HTMLElement>()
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
// Keep map symbols on their measured coordinates. Move the labels instead.
// The index also lists every destination when a label cannot fit.
function placeLabels() {
  const root = host.value
  if (!root) return
  const frame = root.getBoundingClientRect()
  const occupied = [...root.querySelectorAll<HTMLElement>('.x-symbol, .leaflet-control-zoom'),
    ...root.parentElement!.querySelectorAll<HTMLElement>('.fit, .north, .shared, .grid-readout, .dmz-grid-edge')].map(el => el.getBoundingClientRect())
  const labels = Array.from(root.querySelectorAll<HTMLElement>('.x-label'), el => ({
    el, symbol: el.parentElement!.getBoundingClientRect(), size: el.getBoundingClientRect(),
    priority: el.closest('.active') ? 2 : el.closest('.area') ? 1 : 0,
    above: !!el.closest('.above'),
  })).sort((a,b) => b.priority - a.priority)
  for (const { el, symbol, size, above } of labels) {
    el.style.visibility = 'hidden'
    const cx = symbol.left + symbol.width / 2, cy = symbol.top + symbol.height / 2
    if (cx < frame.left || cx > frame.right || cy < frame.top || cy > frame.bottom) continue
    const x = symbol.left + (symbol.width - size.width) / 2
    const y = symbol.top + (symbol.height - size.height) / 2
    const vertical: [number, number][] = [[x, symbol.bottom + 4], [x, symbol.top - size.height - 4]]
    const sides: [number, number][] = [[symbol.right + 5, y], [symbol.left - size.width - 5, y]]
    // On narrow floors a centered label can collide on both sides of a
    // station. Let either end of the label sit over its own symbol.
    if (above) vertical.reverse()
    const corners = vertical.flatMap(([, top]) => [
      [symbol.left, top], [symbol.right - size.width, top],
      [Math.min(frame.right - size.width - 2, Math.max(frame.left + 2, x)), top],
    ] as [number, number][])
    const choices = [...vertical, ...sides, ...corners]
    for (const [left, top] of choices) {
      const rect = new DOMRect(left, top, size.width, size.height)
      if (rect.right < symbol.left - 6 || left > symbol.right + 6) continue
      if (left < frame.left || top < frame.top || rect.right > frame.right || rect.bottom > frame.bottom) continue
      if (occupied.some(r => left < r.right + 2 && rect.right + 2 > r.left && top < r.bottom + 2 && rect.bottom + 2 > r.top)) continue
      occupied.push(rect)
      el.style.left = (left - symbol.left - 1) + 'px'
      el.style.top = (top - symbol.top - 1) + 'px'
      el.style.visibility = 'visible'
      break
    }
  }
}
function draw() {
  if (!map) return
  map.closePopup()
  marks.clearLayers()
  const detailed = props.layers !== null || map.getZoom() >= -.55
  const projection = map
  const small = map.getSize().x < 530 && map.getZoom() < -.55
  function pin(pos: number[], title: string, label: string, kind: string, active: boolean, click: () => void, symbol?: string, color?: string) {
    const html = document.createElement('span')
    html.className = 'x-symbol'
    html.textContent = symbol || (kind === 'stairs' ? '⇅' : '●')
    if (color && !active) html.style.color = color
    if (label) {
      const text = document.createElement('span')
      text.className = 'x-label'
      text.textContent = label
      html.append(text)
    }
    const marker = L.marker(point(pos), {
      title, keyboard: true, zIndexOffset: active ? 1100 : kind.startsWith('area') ? 0 : 500,
      icon: L.divIcon({ html, className: 'x-pin ' + kind + (active ? ' active' : ''), iconSize: [32,32] }),
    }).addTo(marks)
    const el = marker.getElement()!
    el.setAttribute('aria-label', title)
    el.setAttribute('role', 'button')
    el.addEventListener('keydown', e => {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); click() }
    })
    marker.on('click', click)
  }
  const other = props.floor === 'vault' ? 'warehouse' : 'vault'
  const stairName = 'Stairs · switch to ' + (other === 'vault' ? 'lower' : 'upper') + ' floor'
  const stairs = detailed && !props.interior && enabled('stairs')
    ? x01FloorStairs(props.floor).map((at, i) => ({
      id: 'stair-' + i, at, kind: 'stairs', name: stairName, area: '', precision: '',
    })) : []
  const destinations = [...props.markers.filter(m => detailed || props.site === m.id), ...stairs]
  const near = (a: number[], b: number[]) => {
    const delta = projection.project(point(a)).subtract(projection.project(point(b)))
    return Math.abs(delta.x) < 32 && Math.abs(delta.y) < 32
  }
  function choose(m: typeof destinations[number]) {
    if (m.kind === 'stairs') { keepPosition = true; emit('change', other) }
    else if (m.kind === 'area' || props.site === m.id) focus()
    else emit('select', m.area, m.id)
  }
  for (const a of props.interior ? [] : x01Areas) {
    if (!enabled('area') && (a.id !== props.area || currentMarker())) continue
    if (a.floor !== props.floor && a.id !== 'power-generators') continue
    const active = props.area === a.id && !currentMarker()
    // Keep a selected area at its measured center, even in dense groups.
    if (active) {
      destinations.unshift({ id: a.id, area: a.id, name: a.name, kind: 'area', at: centers[a.id]!, precision: 'Area' })
      continue
    }
    if (destinations.some(m => near(centers[a.id]!, m.at))) continue
    const short: Record<string, string> = { 'admin-offices': 'Admin', 'main-warehouse': 'Warehouse', 'control-room': 'Control', 'supply-depot': 'Depot', 'power-generators': 'Generators', 'production-assembly': 'Assembly', 'logistics-tunnel': 'Tunnel', 'pump-station': 'Pump', 'tech-lab': 'Tech', 'bio-lab': 'Bio' }
    const above = ['admin-offices', 'supply-depot', 'control-room', 'tech-lab', 'cargo-bay', 'pump-station'].includes(a.id)
    pin(centers[a.id]!, a.name, small ? short[a.id] || a.name : a.name, above ? 'area above' : 'area', active, () => emit('select', a.id))
  }
  // Keep the selected pin on its measured position. Group overlapping hit
  // targets at every zoom, including stairs, and offer every action by name.
  const groups: (typeof destinations)[] = []
  destinations.sort((a, b) => Number(b.id === props.site) - Number(a.id === props.site))
  for (const m of destinations) {
    const group = groups.find(g => near(g[0]!.at, m.at))
    if (group) group.push(m)
    else groups.push([m])
  }
  for (const group of groups) {
    const m = group[0]!
    const active = m.kind === 'area' || props.site === m.id
    const open = () => {
      const list = document.createElement('div')
      // Keep touch scrolling and clicks in the chooser independent of map drags.
      L.DomEvent.disableScrollPropagation(list)
      L.DomEvent.disableClickPropagation(list)
      list.className = 'x-neighbours'
      for (const item of group) {
        const button = document.createElement('button')
        button.textContent = item.name + ' · ' + x01Square(item.at)
        button.onclick = () => { projection.closePopup(); choose(item) }
        list.append(button)
      }
      L.popup({ maxWidth: 245, maxHeight: 170, autoPanPaddingTopLeft: L.point(16, 60) })
        .setLatLng(point(m.at)).setContent(list).openOn(projection)
      list.querySelector('button')?.focus({ preventScroll: true })
    }
    if (group.length > 1 && !active) {
      pin(m.at, group.length + ' nearby locations · ' + group.map(i => i.name).join(', '), '', 'group', false, open, String(group.length))
      continue
    }
    if (m.kind === 'stairs') {
      pin(m.at, stairName, '', 'stairs', false, () => choose(m))
      continue
    }
    if (m.kind === 'area') {
      const extra = group.length > 1 ? ' +' + (group.length - 1) : ''
      pin(m.at, m.name + extra, m.name + extra, 'area', true, extra ? open : focus)
      continue
    }
    const ids = x01MarkerLayers(m)
    const layer = x01LayerById.get(ids.find(enabled) || ids[0])
    const extra = group.length > 1 ? ' +' + (group.length - 1) : ''
    pin(m.at, m.name + ' · ' + m.precision.toLowerCase() + extra, (small && !active && m.kind === 'ammo' ? m.name.replace(/ resupply$/, '') : m.name) + extra, m.kind, active,
      extra ? open : () => choose(m), m.id === 'archive-closet' ? '?' : layer?.symbol, layer?.color)
  }
  placeLabels()
}
function floorArt() {
  if (!map) return
  base?.remove()
  const art = props.interior ? 'vault-wing' : props.floor
  base = L.imageOverlay('/dmz/x01/' + art + '.svg', extent(), {
    alt: props.interior ? 'Shared Deep Vault outline' : 'X01 floor plan',
  }).addTo(map)
  draw()
}
watch(host, element => {
  if (!element || map) return
  map = L.map(element, {
    crs: L.CRS.Simple, minZoom: -3, maxZoom: 2.5, zoomSnap: .1, zoomDelta: .6,
    maxBounds: extent().pad(.45), maxBoundsViscosity: .9, attributionControl: false, zoomAnimation: false,
  })
  marks = L.layerGroup().addTo(map)
  fit()
  floorArt()
  if (props.site || props.area) focus()
  map.on('mousemove click', coordinate)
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
watch(() => [props.floor, props.interior] as const, ([floor, interior], [oldFloor, oldInterior]) => {
  if (floor === oldFloor && interior === oldInterior) return
  map?.setMaxBounds(extent().pad(.45))
  if (!keepPosition) fit()
  keepPosition = false
  floorArt()
})
watch(() => [props.area, props.site, encodeX01Layers(props.layers)], ([, , layers], [, , previous]) => {
  map?.closePopup()
  if (layers !== previous && !props.site && !props.area) fit()
  else focus()
  draw()
})
onBeforeUnmount(() => { observer?.disconnect(); map?.remove(); map = undefined })
</script>

<template>
  <div class="frame">
    <div ref="host" class="canvas" role="region" :aria-label="interior ? 'Deep Vault shared outline' : 'X01 interactive floor plan'" />
    <DmzGridEdges v-if="ready && map" ref="edges" :map="map" :grid="x01Grid" :point="point" :crop="crop" top-first
      avoid=".leaflet-control-zoom, .leaflet-popup, .fit, .north, .shared, .grid-readout, .x-symbol" @settled="placeLabels" />
    <span v-if="interior" class="shared">Shared outline<br>Lower floor grid</span>
    <button class="fit" type="button" @click="fit">{{ interior ? 'Fit vault' : 'Fit floor' }}</button>
    <span v-if="grid" class="grid-readout" aria-hidden="true">{{ grid }}</span>
    <span class="north" aria-hidden="true">↑ N</span>
  </div>
</template>

<style scoped>
.frame { position: relative; isolation: isolate; }
.canvas { height: clamp(390px, 64svh, 740px); background-color: #0c1617; background-image: radial-gradient(#364444 1px, transparent 1px); background-size: 21px 21px; }
.shared { position: absolute; z-index: 500; top: 24px; left: 55px; padding: .3rem .38rem; color: #c6e4d9; background: #102120ed; font: 600 .77rem/1.2 system-ui; pointer-events: none; }
.fit, .north { position: absolute; z-index: 500; top: 24px; right: 23px; color: white; background: #162324; padding: .55rem .75rem; border: 1px solid #81938a; }
.grid-readout { position: absolute; left: 10px; bottom: 10px; z-index: 500; padding: .25rem .45rem; background: #111d1b; color: #fff; font: 650 .95rem monospace; pointer-events: none; }
.canvas :deep(.group .x-symbol) { width: 28px; height: 28px; background: #ffce78; color: #121b18; border: 2px solid #17201d; box-shadow: 0 0 0 1px #ffce78; font: 700 14px system-ui; }
.canvas :deep(.x-neighbours) { display: grid; gap: 2px; min-width: 140px; }
.canvas :deep(.x-neighbours button) { background: #15201e; color: #fff; padding: .45rem .6rem; text-align: left; min-height: 44px; font: 600 14px system-ui; cursor: pointer; }
.canvas :deep(.x-neighbours button:focus-visible) { outline: 2px solid #edb444; outline-offset: -2px; }
.canvas :deep(.leaflet-popup-content-wrapper), .canvas :deep(.leaflet-popup-tip) { background: #20332c; }
.canvas :deep(.leaflet-popup-content) { margin: 22px 10px 10px; }
.canvas :deep(.leaflet-popup-close-button) { color: white; }
.north { top: auto; bottom: 10px; border: none; pointer-events: none; font-size: .85rem; }
.canvas :deep(.x-pin) { display: grid; place-items: center; color: #e2f3ec; }
.canvas :deep(.x-symbol) { display: grid; place-items: center; position: relative; width: 17px; height: 17px; border-radius: 50%; background: #10212a; border: 1px solid currentColor; font: bold 12px/1 system-ui; }
.canvas :deep(.x-label) { position: absolute; visibility: hidden; white-space: nowrap; background: #0b1518ed; padding: 3px 5px; border-radius: 3px; color: white; font: 650 13px/1.15 system-ui; }

.canvas :deep(.door .x-symbol) { color: #ffc35e; width: 22px; height: 22px; border-radius: 4px; }
.canvas :deep(.exit .x-symbol) { color: #72e5ff; width: 22px; height: 22px; font-size: 17px; border-radius: 4px; }
.canvas :deep(:is(.loot,.encounter,.ammo,.bounty) .x-symbol), .canvas :deep(.station .x-symbol), .canvas :deep(.objective .x-symbol) { width: 22px; height: 22px; color: #9ce7cc; font-size: 15px; }
.canvas :deep(.station .x-symbol) { border-radius: 4px; }
.canvas :deep(.objective .x-symbol) { border-style: dashed; }
.canvas :deep(.stairs .x-symbol) { color: #8fe2ff; font-size: 15px; }
.canvas :deep(.active .x-symbol), .canvas :deep(.active .x-label) { background: #ffd17d; color: #141a19; box-shadow: 0 0 0 2px #151a19; }
.canvas :deep(.leaflet-control-zoom) { margin-top: 24px; }
.canvas :deep(.leaflet-control-zoom a) { width: 38px; height: 38px; line-height: 38px; color: #13201e; background: #f4f6f5; }
@media (max-height: 500px) { .canvas { height: 58svh; min-height: 200px; } }
@media (max-width: 530px) {
  .canvas { height: clamp(345px, 51svh, 500px); }
  .canvas :deep(.x-label) { font-size: 12px; }
}
@media (max-width: 530px) and (max-height: 650px) {
  .canvas { height: clamp(250px, 42svh, 280px); }
}
</style>
