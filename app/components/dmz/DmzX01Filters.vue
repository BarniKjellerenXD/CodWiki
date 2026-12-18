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
const summary = computed(() => props.layers === null ? '' : !props.layers.length ? 'All hidden'
  : props.layers.length === 1 ? x01Layers.find(l => l.id === props.layers![0])?.name : props.layers.length + ' filters')
const selections = computed(() => rows.value.filter(row => chosen.value.includes(row.id)))
const categories = [
  { name: 'Destinations', ids: ['keys', 'exit', 'encounter', 'ammo', 'loot', 'objective', 'spawn'] },
  { name: 'Services', ids: ['encoder', 'printer', 'bounty'] },
  { name: 'Navigation', ids: ['area', 'lift', 'stairs'] },
].map(c => ({ name: c.name, rows: c.ids.map(id => x01Layers.find(l => l.id === id)!) }))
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
  <button class="trigger" type="button" :aria-label="layers === null ? 'Map filters' : 'Map filters · ' + summary" aria-haspopup="dialog" :class="{ custom: layers !== null }" @click="open">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 5h20M5 12h14M9 19h6"/></svg>Filters <span v-if="layers !== null" class="selection-count">{{ layers.length }}</span>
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
        <button type="button" :aria-pressed="automatic" @click="automatic = true; chosen = []">Overview</button>
        <button type="button" :aria-pressed="!automatic && chosen.length === rows.length" @click="automatic = false; chosen = rows.map(l => l.id)">Show all</button>
        <button type="button" :aria-pressed="!automatic && !chosen.length" @click="automatic = false; chosen = []">Hide all</button>
      </div>
      <p aria-live="polite">{{ automatic ? 'Pick categories to combine them, or use Only to focus on one.' : selections.length ? selections.length + ' selected across both floors. Counts show this floor.' : 'All markers hidden. Choose a category or return to Overview.' }}</p>
      <div class="rows">
        <template v-for="category in categories" :key="category.name">
        <h3>{{ category.name }}</h3>
        <div v-for="layer in category.rows" :key="layer.id" class="row" :class="{ picked: chosen.includes(layer.id) }">
          <label>
            <input v-model="chosen" type="checkbox" :value="layer.id" :aria-label="layer.name" @change="automatic = false">
            <DmzMapSymbol :layer="layer.id" />
            <span>{{ layer.name }}</span>
            <small>{{ counts[activeFloor]?.[layer.id] || 0 }}</small>
          </label>
          <button type="button" :aria-label="'Only ' + layer.name.toLowerCase()" @click="only(layer.id)">Only</button>
        </div>
        </template>
      </div>
      <footer><button type="submit">Show {{ activeFloor === 'warehouse' ? 'upper' : 'lower' }} floor</button></footer>
    </form>
  </dialog>
</template>

<style scoped>
button { cursor: pointer; min-height: 2.75rem; padding: .45rem .68rem; font: 610 .855rem/1.2 var(--fg-body); color: var(--dz-ink); background: var(--map-bg); border: 1px solid var(--dz-line-strong); border-radius: .32rem; }
button:hover, button:focus-visible { border-color: var(--dz-accent); }
.trigger { display: inline-flex; align-items: center; justify-content: center; gap: .32rem; }
.custom, button[aria-pressed=true] { background: #352914; border-color: #a47530; color: var(--dz-accent); }
dialog { margin: auto; padding: 0; width: min(30rem, calc(100vw - 1.5rem)); max-height: 94dvh; background: var(--fg-card); color: var(--dz-ink); border: 1px solid var(--dz-line-strong); border-radius: var(--map-edge); box-shadow: 0 1rem 5rem #0009; }
dialog::backdrop { background: #05070ac9; }
form { display: flex; flex-direction: column; max-height: 93dvh; padding: 0 1.05rem; font: 1rem/1.35 var(--fg-body); }
header, .presets, .floor-choice, .row, label { display: flex; align-items: center; gap: .4rem; }
header { justify-content: space-between; padding: .8rem 0; }
header h2 { margin: 0; font: 700 1.55rem/1.1 var(--fg-display); letter-spacing: .01em; text-transform: uppercase; }
header .stations { width: auto; margin-left: auto; font-size: .8rem; }
header button { width: 2.75rem; font-size: 1.5rem; }
.floor-choice button, .presets button { flex: 1; }
.presets { margin-top: .45rem; }
form p { font-size: .83rem; color: var(--dz-muted); margin: .75rem 0; }
.rows { overflow: auto; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: #565b64 transparent; }
.rows h3 { margin: .55rem 0 .35rem; color: var(--dz-muted); font: 560 .76rem/1.45 var(--fg-mono); text-transform: uppercase; letter-spacing: .06em; }
.selection-count { padding: .17rem .24rem; min-width: 1.2rem; background: var(--dz-accent); border-radius: .3rem; color: #16191f; font: 750 .77rem/1 var(--fg-body); }
.row { border: 1px solid transparent; border-bottom-color: var(--map-line); padding-inline: .38rem .22rem; gap: .64rem; }
.row:hover { background: #252b31; }
.row.picked { border-color: #a47530; border-radius: .34rem; background: #302819; }
.row input { margin: 0 .2rem 0 0; }
.row button { font-size: .78rem; padding: .35rem .42rem; }
.presets button { padding-inline: .2rem; }
.row label { gap: .5rem; }
.row small { min-width: 1rem; text-align: right; }
label { cursor: pointer; flex: 1; min-height: 3.05rem; font-size: .895rem; font-weight: 520; }
input { width: 1.15rem; height: 1.15rem; accent-color: var(--dz-accent); flex: none; }

small { margin-left: auto; font: 500 .78rem var(--fg-mono); color: var(--dz-muted); }
.row button { color: var(--dz-accent); background: transparent; border-color: transparent; }
.row button:hover { background: var(--fg-hover); }
.row :focus-visible { outline-offset: -2px; }
footer { padding: .8rem 0; border-top: 1px solid var(--map-line); }
footer button { width: 100%; background: var(--dz-accent); color: #19130b; font-weight: 700; }
footer button:hover { background: #ffc365; }
@media (max-width: 365px) {
  header h2 { font-size: 1.32rem; }
  form { padding-inline: .7rem; }
  header .stations { padding-inline: .45rem; }
  label { font-size: .8rem; }
}
@media (max-height: 520px) {
  dialog { width: min(640px, calc(100vw - 1rem)); }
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
