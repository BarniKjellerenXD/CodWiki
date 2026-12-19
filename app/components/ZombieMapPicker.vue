<script setup lang="ts">
import { Check, Search, X } from '@lucide/vue'
import type { MapDataset, MapLocation } from '~/types/map'
import type { FieldFilter } from '~/types/zombieMap'
import { changeFilters, collapsePerks, expandPerks, fieldOverview, searchFieldMap, searchKey } from '~/utils/zombieMap.mjs'

const props = defineProps<{ data: MapDataset; options: FieldFilter[]; checked: string[]; layerId: string; query: string }>()
const emit = defineEmits<{ apply: [ids: string[]] }>()
const dialog = ref<HTMLDialogElement | null>(null)
const draft = ref<string[]>([])
const term = ref('')
const tab = ref<'locations' | 'activities'>('locations')
const scroller = ref<HTMLElement | null>(null)

const options = computed(() => {
  const hasMachines = props.options.some(option => option.parent)
  return props.options.filter(option => !(hasMachines && option.type === 'perk-machine'))
})
const activities = computed(() => options.value.filter(option => !option.type && !option.parent))
const physical = computed(() => options.value.filter(option => option.type || option.parent))
const visible = computed(() => {
  if (!term.value.trim()) return tab.value === 'locations' ? physical.value : activities.value
  const key = searchKey(term.value)
  return options.value.filter(option => [option.label, option.group, option.type === 'pack-a-punch' ? 'pap' : ''].some(value => searchKey(value).includes(key)))
})
const order = ['Power & upgrades', 'Perk machines', 'Perks', 'Weapons & supplies', 'Parts & collectibles', 'Travel & exits', 'Traps & mechanisms', 'Areas & landmarks']
const groups = computed(() => {
  const byGroup = new Map<string, FieldFilter[]>()
  for (const option of visible.value) {
    const list = byGroup.get(option.group) || []
    list.push(option)
    byGroup.set(option.group, list)
  }
  const titles = [...new Set([...order, ...byGroup.keys()])]
  return titles.filter(title => byGroup.has(title)).map(label => {
    const items = byGroup.get(label)!
    const activity = !items[0]?.type && !items[0]?.parent
    if (!activity) items.sort((a, b) => a.label.localeCompare(b.label))
    return { label, items, activity, ids: items.map(option => option.id) }
  })
})
const checked = computed(() => new Set(draft.value))
const selected = computed(() => collapsePerks(draft.value, props.options))
const preview = computed<MapLocation[]>(() => searchFieldMap(props.data, props.options, selected.value, props.query))
const local = computed(() => preview.value.filter(item => item.layerId === props.layerId).length)
const layerName = computed(() => props.data.layers.find(layer => layer.id === props.layerId)?.label)
function count(options: FieldFilter[]) { return options.filter(option => checked.value.has(option.id)).length }
function change(ids: string[], enabled: boolean) { draft.value = changeFilters(draft.value, ids, enabled) }
function overview() { draft.value = expandPerks(fieldOverview(props.data, props.options), props.options) }
function open() {
  draft.value = expandPerks(props.checked, props.options)
  term.value = ''
  tab.value = count(activities.value) && !count(physical.value) ? 'activities' : 'locations'
  dialog.value?.showModal()
  if (scroller.value) scroller.value.scrollTop = 0
}
function apply() {
  emit('apply', selected.value)
  dialog.value?.close()
}
function switchTab(value: 'locations' | 'activities') {
  term.value = ''
  tab.value = value
}
watch([tab, term], () => { if (scroller.value) scroller.value.scrollTop = 0 })
defineExpose({ open })
</script>

<template>
  <dialog ref="dialog" class="z-dialog" aria-label="Map filters" @click.self="dialog?.close()">
    <div class="z-picker">
      <header>
        <div><h3>Map filters</h3><span>{{ data.name }}</span></div>
        <button type="button" class="z-close" autofocus aria-label="Close filters" @click="dialog?.close()"><X :size="19" /></button>
      </header>
      <div class="z-options">
        <div class="z-search">
          <Search :size="16" aria-hidden="true" />
          <input v-model="term" type="search" aria-label="Search filters" placeholder="Search all filters…" autocomplete="off" />
          <button v-if="term" type="button" aria-label="Clear filter search" @click="term = ''"><X :size="15" /></button>
        </div>
        <div class="z-presets" role="group" aria-label="Map presets">
          <button type="button" @click="overview">Overview</button>
          <button type="button" @click="draft = physical.map(item => item.id)">All locations</button>
          <button type="button" @click="draft = []">Hide all</button>
        </div>
      </div>
      <div v-if="activities.length" class="z-tabs" role="group" aria-label="Filter types">
        <button type="button" :aria-pressed="!term.trim() && tab === 'locations'" @click="switchTab('locations')">Locations <b>{{ count(physical) }}/{{ physical.length }}</b></button>
        <button type="button" :aria-pressed="!term.trim() && tab === 'activities'" @click="switchTab('activities')">Activities <b>{{ count(activities) }}/{{ activities.length }}</b></button>
        <span v-if="term.trim()">{{ visible.length }} matches</span>
        <span v-else>Check to combine · Only to isolate</span>
      </div>
      <div ref="scroller" class="z-picker-body" tabindex="0" aria-label="Available filters" role="region">
        <p v-if="!groups.length" class="z-filter-empty">No matching filters. <button type="button" @click="term = ''">Clear search</button></p>
        <section v-for="group in groups" :key="group.label" :aria-label="group.label" class="z-filter-group">
          <div class="z-group-heading">
            <h4>{{ group.label }}</h4>
            <button type="button" :aria-label="`Show all in ${group.label}`" :disabled="group.ids.every(id => checked.has(id))" @click="change(group.ids, true)">All</button>
            <button type="button" :aria-label="`Clear ${group.label}`" :disabled="!group.ids.some(id => checked.has(id))" @click="change(group.ids, false)">Clear</button>
          </div>
          <div class="z-option-list" :class="{ 'z-activities': group.activity }">
            <div v-for="option in group.items" :key="option.id" class="z-option" :class="{ 'z-enabled': checked.has(option.id) }">
              <label>
                <input type="checkbox" :checked="checked.has(option.id)" :aria-label="option.label" @change="change([option.id], !checked.has(option.id))" />
                <ZombieMapIcon :symbol="option.symbol || option.type || 'route'" />
                <span>{{ option.label }}<small v-if="option.note && checked.has(option.id)">{{ option.note }}</small></span>
                <b>{{ option.locationIds.length }}</b>
              </label>
              <button type="button" :aria-label="`Only ${option.label}`" @click="draft = [option.id]">Only</button>
            </div>
          </div>
        </section>
      </div>
      <footer>
        <div role="status">
          <strong>{{ preview.length }} {{ preview.length === 1 ? 'location' : 'locations' }}{{ query.trim() ? ' matching search' : '' }}</strong>
          <small v-if="data.layers.length > 1">{{ local }} on {{ layerName }}</small>
          <small v-else>{{ draft.length }} filters selected</small>
        </div>
        <button type="button" class="z-apply" @click="apply"><Check :size="17" aria-hidden="true" /> Apply filters</button>
      </footer>
    </div>
  </dialog>
</template>
