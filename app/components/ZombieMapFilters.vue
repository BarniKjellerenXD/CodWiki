<script setup lang="ts">
import '@fontsource-variable/inter/wght.css'
import '@fontsource/barlow-condensed/latin-800.css'
import '~/assets/css/zombie-map.css'
import { Check, ChevronDown, Layers, Search, SlidersHorizontal, X } from '@lucide/vue'
import type { MapDataset, MapLocation } from '~/types/map'
import type { FieldFilter } from '~/types/zombieMap'
import { expandPerks, fieldViews, sameFilters } from '~/utils/zombieMap.mjs'

const props = defineProps<{
  data: MapDataset
  options: FieldFilter[]
  modelValue: string[]
  query: string
  layerId: string
  results: MapLocation[]
  visible: MapLocation[]
  highlighted: MapLocation[]
  outside: number
  showHighlights: boolean
  photoMode: boolean
}>()
const emit = defineEmits<{
  'update:modelValue': [ids: string[]]
  'update:query': [query: string]
  'update:showHighlights': [enabled: boolean]
  layer: [id: string]
  photo: []
  results: []
}>()

const picker = ref<{ open: () => void } | null>(null)
const search = ref<HTMLInputElement | null>(null)
const byId = computed(() => new Map(props.options.map(option => [option.id, option])))
const views = computed(() => fieldViews(props.data, props.options).map(view => {
  const ids = new Set(view.ids.flatMap((id: string) => byId.value.get(id)?.locationIds || []))
  return { ...view, count: ids.size, selected: sameFilters(view.ids, props.modelValue) }
}))
const active = computed(() => props.options.filter(option => props.modelValue.includes(option.id)))
const checkedCount = computed(() => expandPerks(props.modelValue, props.options).length)
const all = computed(() => sameFilters(props.modelValue, props.options.filter(option => option.type).map(option => option.id)))
const custom = computed(() => !views.value.some(view => view.selected))
const layers = computed(() => props.data.layers.map(layer => ({
  ...layer,
  matches: props.results.filter(item => item.layerId === layer.id).length,
  selected: props.highlighted.filter(item => item.layerId === layer.id).length,
})))
const compactLayers = computed(() => layers.value.length > 3)
const current = computed(() => layers.value.find(layer => layer.id === props.layerId))
const changeQuery = (value: string) => emit('update:query', value)
function clearQuery() { changeQuery(''); search.value?.focus() }
function remove(id: string) { emit('update:modelValue', props.modelValue.filter(key => key !== id)) }
function openFilters() { picker.value?.open() }
defineExpose({ openFilters })
</script>

<template>
  <div class="z-browser" role="group" aria-label="Map location filters">
    <div v-if="!photoMode" class="z-toolbar">
      <div class="z-search">
        <Search :size="17" aria-hidden="true" />
        <input ref="search" type="search" :value="query" aria-label="Find a location" placeholder="Find a location…" autocomplete="off"
          @input="changeQuery(($event.target as HTMLInputElement).value)" @keydown.esc.stop="clearQuery"
          @keydown.enter.prevent="emit('results')" />
        <button v-if="query" type="button" aria-label="Clear search" @click="clearQuery"><X :size="16" /></button>
      </div>
      <div class="z-views" role="group" aria-label="Quick map views">
        <button v-for="view in views" :key="view.label" type="button" :aria-pressed="view.selected"
          :title="`Show ${view.label} · ${view.count} across the map`"
          @click="emit('update:modelValue', view.ids)">
          <ZombieMapIcon :symbol="view.symbol" /><span>{{ view.label }}</span> <small>{{ view.count }}</small>
        </button>
      </div>
      <button type="button" class="z-open" aria-haspopup="dialog" :class="{ 'z-active': custom }"
        :aria-label="`Filters, ${checkedCount} enabled`" @click="openFilters">
        <SlidersHorizontal :size="16" aria-hidden="true" /> Filters <b v-if="custom && !all">{{ checkedCount }}</b>
      </button>
    </div>

    <div v-if="custom && !photoMode" class="z-tags" aria-label="Active filters">
      <template v-if="all"><Check :size="15" aria-hidden="true" /> All locations</template>
      <template v-else-if="active.length">
        <button v-for="option in active.slice(0, 3)" :key="option.id" type="button" :aria-label="`Remove ${option.label}`" @click="remove(option.id)">
          <ZombieMapIcon :symbol="option.symbol || option.type || 'route'" />
          <span>{{ option.label }}</span> <X :size="14" aria-hidden="true" />
        </button>
        <button v-if="active.length > 3" type="button" @click="openFilters">+{{ active.length - 3 }} more</button>
      </template>
      <template v-else>All filters off</template>
    </div>

    <div v-if="layers.length > 1 || highlighted.length || data.id === 'mw3-urzikstan'" class="z-context">
      <div v-if="layers.length > 1" class="z-layers" :class="{ 'z-many': compactLayers }" role="group" aria-label="Map layers">
        <Layers :size="16" aria-hidden="true" />
        <button v-for="layer in layers" :key="layer.id" type="button" :aria-pressed="layer.id === layerId"
          :aria-label="`${layer.label}, ${layer.matches} matching locations, ${layer.selected} selected`" @click="emit('layer', layer.id)">
          {{ layer.label }} <small>{{ layer.matches }}</small>
        </button>
        <label>
          <strong>{{ current?.label }}</strong><small>{{ current?.matches }}</small>
          <ChevronDown :size="15" aria-hidden="true" />
          <select :value="layerId" aria-label="Map layer" @change="emit('layer', ($event.target as HTMLSelectElement).value)">
            <option v-for="layer in layers" :key="layer.id" :value="layer.id">{{ layer.label }} · {{ layer.matches }} matches{{ layer.selected ? ' · ' + layer.selected + ' selected' : '' }}</option>
          </select>
        </label>
      </div>
      <div v-if="highlighted.length" class="z-highlight">
        <label><input type="checkbox" :checked="showHighlights" @change="emit('update:showHighlights', !showHighlights)" />
          Highlight selection ({{ highlighted.length }})</label>
        <span v-if="outside && showHighlights">{{ outside }} outside filters</span>
      </div>
      <template v-if="data.id === 'mw3-urzikstan'">
        <button type="button" class="z-photo" :aria-pressed="photoMode" @click="emit('photo')">USB photo finder</button>
        <NuxtLink class="z-portal" to="/tools/mw3-rune-portals">Rune portal finder ↗</NuxtLink>
      </template>
      <span v-if="layers.length > 1" class="z-count" role="status">{{ visible.length }} on map</span>
    </div>

    <ZombieMapPicker ref="picker" :data="data" :options="options" :checked="modelValue" :layer-id="layerId" :query="query"
      @apply="emit('update:modelValue', $event)" />
  </div>
</template>
