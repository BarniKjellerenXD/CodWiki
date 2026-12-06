<script setup lang="ts">
import * as L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { x01Areas, x01Centers, x01Approaches, x01Stairs } from '#shared/dmz-x01.mjs'

const props = defineProps<{
  floor: string, area?: string, site?: string,
  doors: { id: string, area: string, name: string }[],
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
const doors: Record<string, number[]> = x01Approaches
const point = (p: number[]) => L.latLng(-p[1]!, p[0]!)
const bounds = L.latLngBounds([[-1100, 0], [0, 1200]])
function fit() { map?.fitBounds(bounds, { animate: false }) }
function focus() {
  const pos = doors[props.site || ''] || centers[props.area || '']
  if (map && pos) map.setView(point(pos), Math.max(map.getZoom(), doors[props.site || ''] ? 0.6 : map.getBoundsZoom(bounds) + .45), { animate: false })
}
function draw() {
  if (!map) return
  marks.clearLayers()
  const detailed = map.getZoom() >= -.55
  const small = map.getSize().x < 530 && !detailed
  function pin(pos: number[], title: string, label: string, kind: string, active: boolean, click: () => void) {
    const html = document.createElement('span')
    html.className = 'x-symbol'
    html.textContent = kind === 'door' ? '◆' : kind === 'stairs' ? '⇅' : '●'
    if (label) {
      const text = document.createElement('span')
      text.className = 'x-label'
      text.textContent = label
      html.append(text)
    }
    const marker = L.marker(point(pos), {
      title, keyboard: true, zIndexOffset: active ? 1100 : kind.startsWith('area') ? 400 : 0,
      icon: L.divIcon({ html, className: 'x-pin ' + kind + (active ? ' active' : ''), iconSize: [32,32] }),
    }).addTo(marks)
    const el = marker.getElement()!
    el.setAttribute('aria-label', title)
    el.addEventListener('keydown', e => {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); click() }
    })
    marker.on('click', click)
  }
  if (detailed) for (const p of x01Stairs) {
    const other = props.floor === 'vault' ? 'warehouse' : 'vault'
    pin(p, 'Stairs · switch to ' + (other === 'vault' ? 'lower' : 'upper') + ' floor', '', 'stairs', false, () => { keepPosition = true; emit('change', other) })
  }
  for (const a of x01Areas) {
    if (a.floor !== props.floor && a.id !== 'power-generators') continue
    const active = props.area === a.id && !doors[props.site || '']
    const short: Record<string, string> = { 'admin-offices': 'Admin', 'main-warehouse': 'Warehouse', 'control-room': 'Control', 'supply-depot': 'Depot', 'power-generators': 'Generators', 'production-assembly': 'Assembly', 'logistics-tunnel': 'Tunnel', 'pump-station': 'Pump', 'tech-lab': 'Tech', 'bio-lab': 'Bio' }
    const above = ['admin-offices', 'supply-depot', 'control-room', 'tech-lab', 'cargo-bay', 'pump-station'].includes(a.id)
    pin(centers[a.id]!, a.name, small ? short[a.id] || a.name : a.name, above ? 'area above' : 'area', active, () => emit('select', a.id))
  }
  for (const d of props.doors) {
    const pos = doors[d.id]
    if (pos && (detailed || props.site === d.id)) pin(pos, d.name + ' · approximate approach', props.site === d.id ? d.name : '', 'door', props.site === d.id, () => emit('select', d.area, d.id))
  }
}
function floorArt() {
  if (!map) return
  base?.remove()
  base = L.imageOverlay('/dmz/x01/' + props.floor + '.svg', bounds, { alt: 'X01 floor plan' }).addTo(map)
  draw()
}
watch(host, element => {
  if (!element || map) return
  map = L.map(element, {
    crs: L.CRS.Simple, minZoom: -3, maxZoom: 2.5, zoomSnap: .1, zoomDelta: .6,
    maxBounds: bounds.pad(.45), maxBoundsViscosity: .9, attributionControl: false, zoomAnimation: false,
  })
  marks = L.layerGroup().addTo(map)
  fit()
  floorArt()
  if (props.site) focus()
  map.on('zoomend', draw)
  observer = new ResizeObserver(() => { map?.invalidateSize(); draw() })
  observer.observe(element)
}, { flush: 'post' })
watch(() => props.floor, () => {
  if (!keepPosition) fit()
  keepPosition = false
  floorArt()
})
watch(() => [props.area, props.site], () => { focus(); draw() })
onBeforeUnmount(() => { observer?.disconnect(); map?.remove(); map = undefined })
</script>

<template>
  <div class="frame">
    <div ref="host" class="canvas" role="region" aria-label="X01 interactive floor plan" />
    <button class="fit" type="button" @click="fit">Fit floor</button>
    <span class="north" aria-hidden="true">↑ N</span>
  </div>
</template>

<style scoped>
.frame { position: relative; isolation: isolate; }
.canvas { height: clamp(390px, 64svh, 740px); background-color: #0c1617; background-image: radial-gradient(#364444 1px, transparent 1px); background-size: 21px 21px; }
.fit, .north { position: absolute; z-index: 500; top: 12px; right: 12px; color: white; background: #162324; padding: .55rem .75rem; border: 1px solid #81938a; }
.north { top: auto; bottom: 10px; border: none; pointer-events: none; font-size: .85rem; }
.canvas :deep(.x-pin) { display: grid; place-items: center; color: #e2f3ec; }
.canvas :deep(.x-symbol) { display: grid; place-items: center; position: relative; width: 17px; height: 17px; border-radius: 50%; background: #10212a; border: 1px solid currentColor; font: bold 12px/1 system-ui; }
.canvas :deep(.x-label) { position: absolute; top: 18px; white-space: nowrap; background: #0b1518ed; padding: 3px 5px; border-radius: 3px; color: white; font: 650 13px/1.15 system-ui; }
.canvas :deep(.above .x-label) { top: auto; bottom: 18px; }
.canvas :deep(.door .x-symbol) { color: #ffc35e; width: 22px; height: 22px; border-radius: 4px; }
.canvas :deep(.stairs .x-symbol) { color: #8fe2ff; font-size: 15px; }
.canvas :deep(.active .x-symbol), .canvas :deep(.active .x-label) { background: #ffd17d; color: #141a19; box-shadow: 0 0 0 2px #151a19; }
.canvas :deep(.leaflet-control-zoom a) { width: 38px; height: 38px; line-height: 38px; color: #13201e; background: #f4f6f5; }
@media (max-width: 530px) {
  .canvas { height: clamp(345px, 51svh, 500px); }
  .canvas :deep(.x-label) { font-size: 12px; }
}
</style>
