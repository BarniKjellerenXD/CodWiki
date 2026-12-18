<script setup lang="ts">
import { hajinLayers, MAP_SECTIONS, threatLevels } from '#shared/dmz-map.mjs'

// The Tac-Map's Layers panel: layers in folding sections with All and None,
// counts and what each layer shows, or the threat levels in the threat view.
const props = defineProps<{
  view: 'map' | 'threat'
  shown: string[]
  collapsed: string[]
  levels: string[]
  counts: Record<string, number>
  levelCounts: Record<string, number>
  grid: boolean
  wheel: boolean
  touch: boolean
  embedded?: boolean
}>()
const emit = defineEmits<{
  toggle: [id: string]
  only: [id: string]
  section: [id: string, on: boolean]
  fold: [id: string]
  list: [id: string]
  defaults: []
  level: [level: string]
  allLevels: []
  grid: [on: boolean]
  wheel: [on: boolean]
  close: []
}>()

const byId = new Map(hajinLayers.map(layer => [layer.id, layer]))
const sections = MAP_SECTIONS.map(section => ({ ...section, rows: section.layers.map(id => byId.get(id)!).filter(Boolean) }))
const onCount = (section: typeof sections[number]) => section.rows.filter(row => props.shown.includes(row.id)).length
const filter = ref('')
const find = computed(() => filter.value.trim().toLowerCase())
const filtered = computed(() => sections.map(section => ({
  ...section, rows: section.rows.filter(row => [row.label, row.one, row.id, row.desc, section.label].join(' ').toLowerCase().includes(find.value)),
})).filter(section => section.rows.length))
const threatClass = (level: string) => level.toLowerCase()
const headRef = ref<HTMLElement>()
defineExpose({ focus: () => headRef.value?.focus() })
</script>

<template>
  <div class="tl" :class="{ 'tl--embedded': embedded }" role="group" :aria-label="view === 'threat' ? 'Threat levels' : 'Map layers'">
    <div class="tl-head">
      <h3 ref="headRef" tabindex="-1" class="dmz-mono">{{ view === 'threat' ? 'Threat levels' : 'Map filters' }}</h3>
      <button v-if="view === 'map'" type="button" class="tl-reset" @click="filter = ''; emit('defaults')">Reset</button>
      <button v-if="!embedded" type="button" class="tl-done" @click="emit('close')">Done</button>
    </div>

    <template v-if="view === 'threat'">
      <ul class="tl-rows">
        <li v-for="level in threatLevels" :key="level">
          <button type="button" class="tl-row" :data-threat="threatClass(level)" :aria-pressed="levels.includes(level)" @click="emit('level', level)">
            <i class="tl-swatch" aria-hidden="true" />
            <span class="tl-text">{{ level }}<small>{{ levelCounts[level] }} rated {{ levelCounts[level] === 1 ? 'part' : 'parts' }}</small></span>
            <span class="tl-state dmz-mono" aria-hidden="true">{{ levels.includes(level) ? 'On' : 'Off' }}</span>
          </button>
        </li>
      </ul>
      <div class="tl-foot"><button type="button" class="tl-text-btn" @click="emit('allLevels')">All levels</button></div>
    </template>

    <template v-else>
      <div class="tl-top">
        <input v-model="filter" type="search" aria-label="Find a category" placeholder="Find a category" @keydown.esc.stop="filter = ''">
        <p aria-live="polite">{{ shown.length }} selected. Tick to combine or choose Only.</p>
      </div>
      <p v-if="!filtered.length" class="tl-no-results">No matching category.</p>
      <section v-for="section in filtered" :key="section.id" class="tl-section">
        <div class="tl-section-head">
          <button type="button" :disabled="!!find" class="tl-fold" :aria-expanded="!!find || !collapsed.includes(section.id)" :aria-controls="`tl-${section.id}`" @click="emit('fold', section.id)">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 10l4 4l4-4" /></svg>
            <span>{{ section.label }}</span>
            <small class="dmz-mono">{{ onCount(section) }}/{{ section.rows.length }}</small>
          </button>
          <button type="button" v-if="!find" class="tl-text-btn" :aria-label="`Show all in ${section.label}`" @click="emit('section', section.id, true)">All</button>
          <button type="button" v-if="!find" class="tl-text-btn" :aria-label="`Clear in ${section.label}`" @click="emit('section', section.id, false)">Clear</button>
        </div>
        <ul v-show="!!find || !collapsed.includes(section.id)" :id="`tl-${section.id}`" class="tl-rows">
          <li v-for="row in section.rows" :key="row.id">
            <label class="tl-row" :class="{ picked: shown.includes(row.id) }" :title="row.desc">
              <input type="checkbox" :aria-label="row.label" :checked="shown.includes(row.id)" @change="emit('toggle', row.id)">
              <DmzMapSymbol :layer="row.id" />
              <span class="tl-text">{{ row.label }}</span>
            </label>
            <button type="button" class="tl-only" :aria-label="`Only ${row.label.toLowerCase()}`" @click="emit('only', row.id)">Only</button>
            <button type="button" class="tl-list" :aria-label="`List ${counts[row.id] ?? 0} ${row.label.toLowerCase()}`" :title="`List ${row.label.toLowerCase()}`" @click="emit('list', row.id)">
              {{ counts[row.id] ?? 0 }}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
            </button>
          </li>
        </ul>
      </section>
      <div class="tl-foot">
        <label class="tl-check"><input type="checkbox" :checked="grid" @change="emit('grid', ($event.target as HTMLInputElement).checked)"> Grid squares</label>
        <label v-if="!touch" class="tl-check"><input type="checkbox" :checked="wheel" @change="emit('wheel', ($event.target as HTMLInputElement).checked)"> Scroll to zoom</label>
      </div>
    </template>
  </div>
</template>

<style scoped>
.tl { display: grid; grid-template-columns: minmax(0, 1fr); overflow-wrap: anywhere; gap: 0.25rem; color: var(--dz-ink); }
.tl svg { fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.tl-head { position: sticky; top: 0; z-index: 1; display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; padding: 0.75rem 0.875rem 0.5rem; background: var(--fg-card); }
.tl--embedded .tl-head { position: static; background: none; }
.tl-head h3 { margin: 0; font: 500 .74rem/1.4 var(--fg-mono); letter-spacing: .07em; text-transform: uppercase; color: var(--dz-accent); outline: none; }
.tl-done { min-height: 2.5rem; padding: 0 1rem; border: 1px solid var(--dz-line-strong); border-radius: .32rem; background: var(--map-bg); color: var(--dz-ink); font: inherit; font-size: 0.85rem; font-weight: 600; cursor: pointer; }
.tl-section { padding: 0 0.5rem; border-top: 1px solid var(--dz-line); }
.tl-section-head { display: flex; align-items: center; gap: 0.25rem; }
.tl-fold { flex: 1; min-width: 0; display: flex; align-items: center; gap: 0.4rem; min-height: 2.75rem; padding: 0 0.375rem; border: 0; background: none; color: var(--dz-ink); font: inherit; font-size: 0.95rem; font-weight: 700; text-align: left; cursor: pointer; }
.tl-fold svg { flex: none; width: 1rem; height: 1rem; transition: transform 0.15s; }
.tl-fold[aria-expanded='false'] svg { transform: rotate(-90deg); }
.tl-fold small { margin-left: auto; padding-right: 0.25rem; font-size: 0.65rem; font-weight: 500; letter-spacing: 0.06em; text-transform: uppercase; color: var(--dz-muted); white-space: nowrap; }
.tl-text-btn { flex: none; min-height: 2.5rem; padding: 0 0.4rem; border: 0; background: none; color: var(--dz-muted); font: inherit; font-size: 0.85rem; text-decoration: underline; text-underline-offset: 0.2em; cursor: pointer; }
.tl-text-btn:hover { color: var(--dz-ink); }
.tl-rows { list-style: none; margin: 0 0 0.375rem; padding: 0; display: grid; gap: 0.125rem; }
.tl-rows li { display: flex; border-top: 1px solid #ffffff0c; align-items: stretch; gap: 0.125rem; }
.tl-row { flex: 1; min-width: 0; display: flex; align-items: center; gap: 0.625rem; min-height: 3rem; padding: 0.375rem 0.5rem; border: 1px solid transparent; border-radius: .32rem; background: none; color: var(--dz-muted); font: inherit; font-size: 0.95rem; text-align: left; cursor: pointer; }
.tl-row:hover { background: rgba(233, 230, 214, 0.07); color: var(--dz-ink); }
.tl-row[aria-pressed='true'] { color: var(--dz-ink); background: rgba(233, 230, 214, 0.1); }
.tl-reset, .tl-only { color: var(--dz-accent); font: 600 .78rem/1.3 var(--fg-body); padding: .25rem .4rem; min-height: 2.65rem; }
.tl-reset { margin-left: auto; }
.tl-only:hover, .tl-reset:hover { text-decoration: underline; }
.tl-top { padding: 0 .85rem .55rem; }
.tl-top input { width: 100%; color: var(--dz-ink); font: 500 .92rem/1.4 var(--fg-body); border: 1px solid var(--map-line); background: var(--map-bg); border-radius: .32rem; padding: .55rem .75rem; }
.tl-top p, .tl-no-results { margin: .5rem 0 0; color: var(--dz-muted); font: 460 .805rem/1.35 var(--fg-body); }
.tl-no-results { padding: .5rem .8rem 1rem; }
.tl label.tl-row { cursor: pointer; border: 1px solid transparent; padding: .25rem .38rem; gap: .4rem; min-height: 2.85rem; }
.tl .tl-row.picked { border-color: #916928; background: #302819; }
.tl-row input { flex: none; width: 1.1rem; height: 1.1rem; margin: 0; accent-color: var(--dz-accent); }
.tl label.tl-row .tl-text { font: 560 .86rem/1.25 var(--fg-body); }
.tl .tl-list { display: flex; align-items: center; justify-content: end; width: 2.65rem; font: 500 .78rem/1 var(--fg-mono); }
.tl .tl-list svg { width: .92rem; }
.tl-text { flex: 1; min-width: 0; line-height: 1.25; }
.tl-text small { display: block; margin-top: 0.1rem; font-size: 0.875rem; line-height: 1.4; color: var(--dz-muted); overflow-wrap: anywhere; }
.tl-count { flex: none; min-width: 1.75rem; text-align: right; font-size: 0.75rem; color: var(--dz-muted); }
.tl-row[aria-pressed='true'] .tl-count { color: var(--dz-ink); }
.tl-list { flex: none; display: grid; place-items: center; width: 2.75rem; border: 1px solid transparent; border-radius: .32rem; background: none; color: var(--dz-muted); cursor: pointer; }
.tl-list:hover { color: var(--dz-ink); border-color: var(--dz-line); }
.tl-list svg { width: 1.1rem; height: 1.1rem; }
.tl-swatch { flex: none; width: 1rem; height: 1rem; border-radius: 3px; background: var(--tm-t); }
.tl-row[aria-pressed='false'] .tl-swatch { background: transparent; box-shadow: inset 0 0 0 2px var(--tm-t); }
.tl-state { flex: none; font-size: 0.7rem; letter-spacing: 0.08em; text-transform: uppercase; }
.tl [data-threat='low'] { --tm-t: #a9b39a; } .tl [data-threat='medium'] { --tm-t: #d8c47c; } .tl [data-threat='high'] { --tm-t: #e8a04f; } .tl [data-threat='critical'] { --tm-t: #ef7a5a; } .tl [data-threat='extreme'] { --tm-t: #ff5468; }
.tl-foot { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem 1rem; padding: 0.5rem 0.875rem 0.875rem; border-top: 1px solid var(--dz-line); }
.tl-check { display: inline-flex; align-items: center; gap: 0.45rem; min-height: 2.75rem; font-size: 0.9rem; cursor: pointer; }
.tl-check input { width: 1.05rem; height: 1.05rem; accent-color: var(--dz-teal); }
.tl :is(button, input):focus-visible { outline: 2px solid var(--dz-ink); outline-offset: 2px; }
@media (max-width: 420px) {
  .tl-fold { display: grid; grid-template-columns: 1rem minmax(0, 1fr); row-gap: 0.125rem; padding-block: 0.4rem; }
  .tl-fold small { grid-column: 2; margin-left: 0; }
}
@media (pointer: coarse) { .tl-row { min-height: 3.25rem; } .tl-list { width: 3rem; } }
</style>
