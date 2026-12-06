<script setup lang="ts">
import { x01Layers } from '#shared/dmz-x01-layers.mjs'

const props = defineProps<{
  layers: string[] | null
  floor: string
  counts: Record<string, Record<string, number>>
}>()
const emit = defineEmits<{ apply: [layers: string[] | null, floor: string] }>()
const openDmzMenu = inject<() => void>('openDmzMenu')!
const dialog = ref<HTMLDialogElement>()
function stations() {
  dialog.value?.close()
  openDmzMenu()
}
const chosen = ref<string[]>([])
const automatic = ref(true)
const activeFloor = ref('')
const rows = computed(() => x01Layers.filter(layer => Object.values(props.counts).some(f => f[layer.id])))
const title = computed(() => props.layers === null ? 'Filters' : !props.layers.length ? 'Hidden'
  : props.layers.length === 1 ? x01Layers.find(l => l.id === props.layers![0])?.short : props.layers.length + ' layers')
function open() {
  automatic.value = props.layers === null
  chosen.value = props.layers?.slice() || []
  activeFloor.value = props.floor
  dialog.value?.showModal()
}
function only(id: string) {
  automatic.value = false
  chosen.value = [id]
  if (!props.counts[activeFloor.value]?.[id]) activeFloor.value = activeFloor.value === 'vault' ? 'warehouse' : 'vault'
}
function apply() {
  emit('apply', automatic.value ? null : chosen.value, activeFloor.value)
  dialog.value?.close()
}
</script>

<template>
  <button class="trigger" type="button" aria-label="Map filters" aria-haspopup="dialog" :class="{ custom: layers !== null }" @click="open">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 5h20M5 12h14M9 19h6"/></svg>{{ title }}
  </button>
  <dialog ref="dialog" aria-labelledby="x-layer-title" @click.self="dialog?.close()">
    <form @submit.prevent="apply">
      <header>
        <h2 id="x-layer-title">Map filters</h2>
        <button type="button" class="stations" aria-label="Open DMZ menu" aria-haspopup="dialog" @click="stations">DMZ menu</button>
        <button type="button" aria-label="Cancel filters" @click="dialog?.close()">×</button>
      </header>
      <div class="floor-choice" role="group" aria-label="Floor to show">
        <button v-for="f in ['warehouse','vault']" :key="f" type="button" :aria-pressed="activeFloor === f" @click="activeFloor = f">{{ f === 'warehouse' ? 'Upper' : 'Lower' }}</button>
      </div>
      <div class="presets">
        <button type="button" :aria-pressed="automatic" @click="automatic = true; chosen = []">Auto</button>
        <button type="button" @click="automatic = false; chosen = rows.map(l => l.id)">All</button>
        <button type="button" @click="automatic = false; chosen = []">None</button>
      </div>
      <p>{{ automatic ? 'Auto shows areas first and adds detail as you zoom.' : 'Selections apply to both floors. Counts are for this floor.' }}</p>
      <div class="rows">
        <div v-for="layer in rows" :key="layer.id" class="row">
          <label>
            <input v-model="chosen" type="checkbox" :value="layer.id" :aria-label="layer.name" @change="automatic = false">
            <b aria-hidden="true" :style="{ color: layer.color }">{{ layer.symbol }}</b>
            <span>{{ layer.name }}</span>
            <small>{{ counts[activeFloor]?.[layer.id] || 0 }}</small>
          </label>
          <button type="button" :aria-label="'Only ' + layer.name.toLowerCase()" @click="only(layer.id)">Only</button>
        </div>
      </div>
      <footer><button type="submit">Show {{ activeFloor === 'warehouse' ? 'upper' : 'lower' }} floor</button></footer>
    </form>
  </dialog>
</template>

<style scoped>
button { cursor: pointer; min-height: 44px; padding: .45rem .68rem; font: 600 .92rem/1.2 system-ui, sans-serif; color: var(--dz-ink); background: #101815; border: 1px solid var(--dz-line-strong); border-radius: 7px; }
button:hover, button:focus-visible { border-color: var(--dz-accent); }
.trigger { display: inline-flex; align-items: center; justify-content: center; gap: .32rem; }
.custom, button[aria-pressed=true] { background: #382f1d; border-color: var(--dz-accent); color: var(--dz-accent); }
dialog { margin: auto; padding: 0; width: min(420px, calc(100vw - 1rem)); max-height: 94dvh; background: #121d19; color: var(--dz-ink); border: 1px solid #53635c; border-radius: 14px; }
dialog::backdrop { background: #000a; }
form { display: flex; flex-direction: column; max-height: 93dvh; padding: 0 .9rem; font: 1rem/1.35 system-ui, sans-serif; }
header, .presets, .floor-choice, .row, label { display: flex; align-items: center; gap: .4rem; }
header { justify-content: space-between; padding: .45rem 0; }
header h2 { margin: 0; font: 700 1.25rem/1.2 system-ui, sans-serif; letter-spacing: 0; text-transform: none; }
header .stations { width: auto; margin-left: auto; font-size: .89rem; }
header button { width: 44px; font-size: 1.5rem; }
.floor-choice button, .presets button { flex: 1; }
.presets { margin-top: .45rem; }
form p { font-size: .85rem; color: #c1cec7; margin: .5rem 0; }
.rows { overflow: auto; overscroll-behavior: contain; scrollbar-width: thin; }
.row { border-top: 1px solid #34413a; }
label { cursor: pointer; flex: 1; min-height: 48px; font-size: .94rem; }
input { width: 19px; height: 19px; accent-color: var(--dz-accent); flex: none; }
b { width: 1.25rem; text-align: center; }
small { margin-left: auto; font-variant-numeric: tabular-nums; color: var(--dz-teal); }
.row button { color: var(--dz-accent); background: transparent; border-color: transparent; text-decoration: underline; text-underline-offset: .2em; }
footer { padding: .7rem 0; }
footer button { width: 100%; background: var(--dz-accent); color: #142019; }
@media (max-height: 520px) {
  dialog { width: min(530px, calc(100vw - 1rem)); }
  header, footer { padding: .2rem 0; }
  form p { margin: .15rem 0; }
  .rows { min-height: 0; }
}
@media (max-height: 520px) and (min-width: 490px) {
  form { display: grid; grid-template-columns: 2fr 3fr; grid-template-rows: auto auto auto minmax(0, 1fr) auto; gap: .2rem; }
  header, form p, .rows, footer { grid-column: 1/-1; }
  .presets { margin: 0; }
}
</style>
