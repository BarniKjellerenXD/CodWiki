<script setup lang="ts">
import { ChevronRight, Search, X, ZoomIn } from '@lucide/vue'
import { normalizeLookup } from '#shared/dmz-lookup-search.mjs'

type Entry = {
  name: string
  square: string
  layer: string
  place?: string
  category: string
  keywords?: string
  choose: () => void
}
defineProps<{ zone: 'x01' | 'hajin' }>()
const dialog = ref<HTMLDialogElement>()
const list = ref<HTMLElement>()
const search = ref('')
const entries = shallowRef<Entry[]>([])
const zoom = shallowRef<() => void>()
const filtered = computed(() => {
  const terms: string[] = normalizeLookup(search.value).split(' ')
  if (!terms[0]) return entries.value
  return entries.value.filter(item => {
    const label = normalizeLookup([item.name, item.category, item.keywords, item.square].join(' '))
    return terms.every(term => label.includes(term))
  })
})
watch(search, () => { if (list.value) list.value.scrollTop = 0 })

// A native dialog keeps the list above Leaflet's panes, the zoom controls,
// and the bottom sheet. Do not open a phone keyboard until search is tapped.
async function open(items: Entry[], onZoom?: () => void) {
  if (dialog.value?.open) return
  search.value = ''
  entries.value = items
  zoom.value = onZoom
  await nextTick()
  dialog.value?.showModal()
  if (list.value) list.value.scrollTop = 0
}
function close() {
  dialog.value?.close()
  entries.value = []
  zoom.value = undefined
}
function activate(action: () => void) {
  close()
  action()
}
defineExpose({ open, close })
</script>

<template>
  <dialog v-if="entries.length" ref="dialog" class="map-chooser" aria-label="Nearby locations" @cancel.prevent="close" @click.self="close">
    <div class="chooser-body">
      <header>
        <h2>Nearby locations</h2>
        <span aria-live="polite">{{ search.trim() ? filtered.length + ' / ' : '' }}{{ entries.length }}</span>
        <button type="button" aria-label="Close nearby locations" autofocus @click="close"><X :size="19" /></button>
      </header>
      <label v-if="entries.length > 7">
        <Search :size="18" aria-hidden="true" />
        <input v-model="search" type="search" placeholder="Name, category or grid" aria-label="Search nearby locations" autocomplete="off" spellcheck="false"
          @keydown.down.prevent="list?.querySelector('button')?.focus()" @keydown.enter.prevent="filtered[0] && activate(filtered[0].choose)">
      </label>
      <div ref="list" class="map-neighbours" :class="zone === 'x01' ? 'x-neighbours' : 'tm-neighbours'">
        <button v-for="(entry, i) in filtered" :key="i" type="button" @click="activate(entry.choose)">
          <DmzMapSymbol :layer="entry.layer" :place="entry.place" />
          <span class="name">{{ entry.name }}<small v-if="entry.category && !entry.name.toLowerCase().startsWith(entry.category.toLowerCase())">{{ entry.category }}</small></span>
          <span class="square">{{ entry.square }}</span>
          <ChevronRight :size="15" aria-hidden="true" />
        </button>
        <p v-if="!filtered.length" role="status">No nearby locations match this search.</p>
      </div>
      <button v-if="zoom" type="button" class="zoom" @click="activate(zoom)"><ZoomIn :size="17" aria-hidden="true" />Zoom in</button>
    </div>
  </dialog>
</template>

<style scoped>
.map-chooser { position: fixed; inset: 0; padding: 0; margin: auto; width: min(25rem, 100vw - 1.25rem); max-width: none; max-height: 94dvh; box-sizing: border-box; border: 1px solid #464d56; background: var(--fg-card); color: var(--dz-ink); font: 540 .91rem/1.35 var(--fg-body); border-radius: .55rem; box-shadow: 0 1.2rem 5rem #000b; }
.map-chooser::backdrop { background: #06090db0; }
:global(body:has(dialog.map-chooser[open])) { overflow: hidden; }
.chooser-body { display: flex; flex-direction: column; max-height: min(35rem, 90dvh); padding: .48rem .82rem .78rem; gap: .45rem; }
header, label, header button, .zoom { display: flex; align-items: center; gap: .5rem; }
header h2 { font: 700 1.45rem/1.1 var(--fg-display); color: var(--dz-ink); text-transform: uppercase; margin: 0; }
header span, .square { font: 550 .78rem/1.2 var(--fg-mono); color: var(--dz-accent); white-space: nowrap; }
header button { margin-left: auto; width: 2.75rem; min-height: 2.75rem; justify-content: center; color: var(--dz-ink); }
label { min-height: 2.8rem; padding: 0 .68rem; border: 1px solid var(--map-line); color: var(--dz-muted); background: var(--map-bg); border-radius: .33rem; }
label:focus-within { border-color: var(--dz-accent); }
input { flex: 1; width: 100%; min-width: 0; background: transparent; color: var(--dz-ink); font: 460 1rem/1.25 var(--fg-body); border: 0; outline: 0; padding: .5rem 0; }
input::placeholder { color: var(--dz-muted); }
.map-neighbours { overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; --symbol-size: 1.8rem; }
.map-neighbours button { display: grid; grid-template-columns: auto minmax(0,1fr) auto auto; gap: .56rem; align-items: center; width: 100%; min-height: 2.9rem; padding: .65rem .32rem; color: var(--dz-ink); font: inherit; text-align: left; border-bottom: 1px solid var(--map-line); }
.map-neighbours .name { overflow-wrap: anywhere; }
.map-neighbours small { display: block; margin-top: .15rem; color: var(--dz-muted); font: 450 .78rem/1.3 var(--fg-body); }
.map-neighbours p { margin: .6rem 0; color: var(--dz-ink-2); }
.map-chooser button:hover { background-color: #ffffff0b; color: var(--dz-accent); }
.map-chooser button:focus-visible { outline: 2px solid var(--dz-accent); outline-offset: -2px; }
.zoom { flex: none; min-height: 2.75rem; font-size: .86rem; font-weight: 650; justify-content: center; border-radius: .3rem; background: var(--map-bg); border: 1px solid var(--map-line); color: var(--dz-ink); }
@media (max-width: 355px) {
  header h2 { font-size: 1.25rem; }
  .map-neighbours button { gap: .38rem; }
}
</style>
