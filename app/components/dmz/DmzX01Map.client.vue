<script setup lang="ts">
import * as L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { x01Areas, x01Centers, x01Stairs } from '#shared/dmz-x01.mjs'

const props = defineProps<{
  floor: string, interior: boolean, area?: string, site?: string,
  markers: { id: string, area: string, name: string, kind: string, precision: string, at: number[] }[],
}>()
const emit = defineEmits<{
  select: [area: string, site?: string], change: [floor: string]
}>()
const host = ref<HTMLElement>()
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
    ...root.parentElement!.querySelectorAll<HTMLElement>('.fit, .north, .shared')].map(el => el.getBoundingClientRect())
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
  marks.clearLayers()
  const detailed = map.getZoom() >= -.55
  const projection = map
  const small = map.getSize().x < 530 && !detailed
  function pin(pos: number[], title: string, label: string, kind: string, active: boolean, click: () => void) {
    const html = document.createElement('span')
    html.className = 'x-symbol'
    html.textContent = kind === 'stairs' ? '⇅' : kind === 'exit' ? '↗' : kind === 'station' ? '■' : kind === 'objective' ? '◎' : kind === 'door' ? '◆' : '●'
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
  if (detailed && !props.interior) for (const p of x01Stairs) {
    const other = props.floor === 'vault' ? 'warehouse' : 'vault'
    pin(p, 'Stairs · switch to ' + (other === 'vault' ? 'lower' : 'upper') + ' floor', '', 'stairs', false, () => { keepPosition = true; emit('change', other) })
  }
  for (const a of props.interior ? [] : x01Areas) {
    if (a.floor !== props.floor && a.id !== 'power-generators') continue
    const active = props.area === a.id && !currentMarker()
    // A facility can cover its area dot (especially Medical Wing).
    // Keep the actionable marker and its full hit target in that case.
    const center = point(centers[a.id]!)
    if (props.markers.some(m => (detailed || props.site === m.id)
      && projection.project(center).distanceTo(projection.project(point(m.at))) < 30)) continue
    const short: Record<string, string> = { 'admin-offices': 'Admin', 'main-warehouse': 'Warehouse', 'control-room': 'Control', 'supply-depot': 'Depot', 'power-generators': 'Generators', 'production-assembly': 'Assembly', 'logistics-tunnel': 'Tunnel', 'pump-station': 'Pump', 'tech-lab': 'Tech', 'bio-lab': 'Bio' }
    const above = ['admin-offices', 'supply-depot', 'control-room', 'tech-lab', 'cargo-bay', 'pump-station'].includes(a.id)
    pin(centers[a.id]!, a.name, small ? short[a.id] || a.name : a.name, above ? 'area above' : 'area', active, () => emit('select', a.id))
  }
  for (const m of props.markers) {
    const active = props.site === m.id
    if (detailed || active) pin(m.at, m.name + ' · ' + m.precision.toLowerCase(), m.name, m.kind, active, active ? focus : () => emit('select', m.area, m.id))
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
  if (props.site) focus()
  map.on('zoomend', draw)
  map.on('moveend', placeLabels)
  observer = new ResizeObserver(() => { map?.invalidateSize(); draw() })
  observer.observe(element)
}, { flush: 'post' })
watch(() => [props.floor, props.interior] as const, ([floor, interior], [oldFloor, oldInterior]) => {
  if (floor === oldFloor && interior === oldInterior) return
  map?.setMaxBounds(extent().pad(.45))
  if (!keepPosition) fit()
  keepPosition = false
  floorArt()
})
watch(() => [props.area, props.site], () => { focus(); draw() })
onBeforeUnmount(() => { observer?.disconnect(); map?.remove(); map = undefined })
</script>

<template>
  <div class="frame">
    <div ref="host" class="canvas" role="region" :aria-label="interior ? 'Deep Vault shared outline' : 'X01 interactive floor plan'" />
    <span v-if="interior" class="shared">Shared outline</span>
    <button class="fit" type="button" @click="fit">{{ interior ? 'Fit vault' : 'Fit floor' }}</button>
    <span class="north" aria-hidden="true">↑ N</span>
  </div>
</template>

<style scoped>
.frame { position: relative; isolation: isolate; }
.canvas { height: clamp(390px, 64svh, 740px); background-color: #0c1617; background-image: radial-gradient(#364444 1px, transparent 1px); background-size: 21px 21px; }
.shared { position: absolute; z-index: 500; top: 16px; left: 54px; padding: .3rem .38rem; color: #c6e4d9; background: #102120ed; font: 600 .77rem/1.2 system-ui; pointer-events: none; }
.fit, .north { position: absolute; z-index: 500; top: 12px; right: 12px; color: white; background: #162324; padding: .55rem .75rem; border: 1px solid #81938a; }
.north { top: auto; bottom: 10px; border: none; pointer-events: none; font-size: .85rem; }
.canvas :deep(.x-pin) { display: grid; place-items: center; color: #e2f3ec; }
.canvas :deep(.x-symbol) { display: grid; place-items: center; position: relative; width: 17px; height: 17px; border-radius: 50%; background: #10212a; border: 1px solid currentColor; font: bold 12px/1 system-ui; }
.canvas :deep(.x-label) { position: absolute; visibility: hidden; white-space: nowrap; background: #0b1518ed; padding: 3px 5px; border-radius: 3px; color: white; font: 650 13px/1.15 system-ui; }

.canvas :deep(.door .x-symbol) { color: #ffc35e; width: 22px; height: 22px; border-radius: 4px; }
.canvas :deep(.exit .x-symbol) { color: #72e5ff; width: 22px; height: 22px; font-size: 17px; border-radius: 4px; }
.canvas :deep(.station .x-symbol), .canvas :deep(.objective .x-symbol) { width: 22px; height: 22px; color: #9ce7cc; font-size: 15px; }
.canvas :deep(.station .x-symbol) { border-radius: 4px; }
.canvas :deep(.objective .x-symbol) { border-style: dashed; }
.canvas :deep(.stairs .x-symbol) { color: #8fe2ff; font-size: 15px; }
.canvas :deep(.active .x-symbol), .canvas :deep(.active .x-label) { background: #ffd17d; color: #141a19; box-shadow: 0 0 0 2px #151a19; }
.canvas :deep(.leaflet-control-zoom a) { width: 38px; height: 38px; line-height: 38px; color: #13201e; background: #f4f6f5; }
@media (max-width: 530px) {
  .canvas { height: clamp(345px, 51svh, 500px); }
  .canvas :deep(.x-label) { font-size: 12px; }
}
@media (max-width: 530px) and (max-height: 650px) {
  .canvas { height: clamp(250px, 42svh, 280px); }
}
</style>
