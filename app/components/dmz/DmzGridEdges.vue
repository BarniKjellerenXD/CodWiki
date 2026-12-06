<script setup lang="ts">
import type * as L from 'leaflet'
import { edgeSize, gridEdgeLabels } from '#shared/dmz-grid-edges.mjs'

type Bounds = { left: number, top: number, right: number, bottom: number }
const props = defineProps<{
  map: L.Map
  grid: { left: number, top: number, cell: number, columns: string, rows: number }
  point: (at: [number, number]) => L.LatLng
  crop?: Bounds
  topFirst?: boolean
  singleRow?: boolean
  panel?: HTMLElement
  avoid: string
}>()
const emit = defineEmits<{ settled: [] }>()
const host = ref<HTMLElement>()
const labels = shallowRef<{ text: string, edge: string, x: number, y: number }[]>([])
let frame = 0, moving = false
let observer: ResizeObserver | undefined

function refresh() {
  if (!frame) frame = requestAnimationFrame(layout)
}
defineExpose({ refresh })

function layout() {
  frame = 0
  if (!host.value) return
  const root = props.map.getContainer()
  const origin = root.getBoundingClientRect()
  const local = (el: Element): Bounds => {
    const r = el.getBoundingClientRect()
    return { left: r.left - origin.left, top: r.top - origin.top, right: r.right - origin.left, bottom: r.bottom - origin.top }
  }
  const project = ({ left, top, right, bottom }: Bounds) => {
    const a = props.map.latLngToContainerPoint(props.point([left, top]))
    const b = props.map.latLngToContainerPoint(props.point([right, bottom]))
    return { left: a.x, top: a.y, right: b.x, bottom: b.y }
  }
  // The frame includes device safe-area insets. A phone result sheet or
  // open side drawer changes the usable viewport without resizing Leaflet.
  const offset = local(host.value)
  const view = { ...offset, top: Math.max(offset.top, -origin.top), bottom: Math.min(offset.bottom, window.innerHeight - origin.top) }
  const avoid = Array.from(root.parentElement!.querySelectorAll(props.avoid), local)
    .filter(r => r.right > r.left && r.bottom > r.top)
  if (moving) {
    for (const el of root.querySelectorAll('.tm-label, .x-label')) {
      if (el.getClientRects().length && getComputedStyle(el).visibility === 'visible') avoid.push(local(el))
    }
  }
  if (!root.closest('dialog[open]')) {
    const dock = document.querySelector('.dmz-dock')
    if (dock?.getBoundingClientRect().height) view.bottom = Math.min(view.bottom, local(dock).top)
    for (const el of document.querySelectorAll('.dmz-dock-menu, .back-to-top, .settings-trigger, .sp-trigger')) {
      const r = local(el)
      if (r.right > r.left && r.bottom > r.top) avoid.push(r)
    }
  }
  if (props.panel) {
    const panel = local(props.panel)
    if (panel.left < view.right && panel.right > view.left && panel.top < view.bottom && panel.bottom > view.top) {
      if (panel.left > view.left) view.right = panel.left
      else view.bottom = panel.top
    }
  }
  const { left, top, cell, columns, rows } = props.grid
  const grid = { ...project({ left, top, right: left + columns.length * cell, bottom: top + rows * cell }), columns, rows }
  const next = gridEdgeLabels(grid, view, props.crop ? project(props.crop) : grid, avoid, { topFirst: props.topFirst, singleRow: props.singleRow })
  labels.value = next.map(label => ({ ...label, x: label.x - offset.left, y: label.y - offset.top }))
  // Place POI names around the final edge labels. Avoid rerunning the full
  // marker layout on each frame of a drag or pinch.
  if (!moving) nextTick(() => emit('settled'))
}
function start() { moving = true }
function end() { moving = false; refresh() }
onMounted(() => {
  props.map.on('movestart', start).on('move zoom resize popupopen popupclose', refresh).on('moveend', end)
  window.addEventListener('scroll', refresh, { capture: true, passive: true })
  window.addEventListener('resize', refresh)
  observer = new ResizeObserver(refresh)
  observer.observe(host.value!)
  if (props.panel) observer.observe(props.panel)
  refresh()
})
watch(() => props.panel, (panel, old) => {
  if (old) observer?.unobserve(old)
  if (panel) observer?.observe(panel)
  refresh()
})
onBeforeUnmount(() => {
  props.map.off('movestart', start).off('move zoom resize popupopen popupclose', refresh).off('moveend', end)
  window.removeEventListener('scroll', refresh, true)
  window.removeEventListener('resize', refresh)
  observer?.disconnect()
  cancelAnimationFrame(frame)
})
</script>

<template>
  <div ref="host" class="dmz-grid-edges" aria-hidden="true" :style="{ '--edge-size': edgeSize + 'px' }">
    <span v-for="label in labels" :key="label.edge + label.text" class="dmz-grid-edge" :data-edge="label.edge"
      :style="{ transform: 'translate(' + label.x + 'px,' + label.y + 'px) translate(-50%,-50%)' }">{{ label.text }}</span>
  </div>
</template>

<style scoped>
.dmz-grid-edges {
  position: absolute;
  inset: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);
  z-index: 490;
  pointer-events: none;
  user-select: none;
}
.dmz-grid-edge {
  position: absolute;
  left: 0;
  top: 0;
  display: grid;
  place-items: center;
  width: var(--edge-size);
  height: var(--edge-size);
  font: 700 14px/1 ui-monospace, 'SFMono-Regular', Menlo, monospace;
  color: #bdf7e8;
  background: #091614eb;
  text-shadow: 0 1px 1px #000;
}
.dmz-grid-edge[data-edge="top"] { border-bottom: 1px solid #7db7a9; }
.dmz-grid-edge[data-edge="bottom"] { border-top: 1px solid #7db7a9; }
.dmz-grid-edge[data-edge="left"] { border-right: 1px solid #7db7a9; }
.dmz-grid-edge[data-edge="right"] { border-left: 1px solid #7db7a9; }
</style>
