<script setup lang="ts">
import { dmzLookupItems, itemMapSpots } from '#shared/dmz-item-lookup.mjs'
import type { lootSelection } from '#shared/dmz-loot.mjs'

type Item = (typeof dmzLookupItems)[number]
const props = defineProps<{ item: Item, query: string, inPrinter?: boolean, selection?: ReturnType<typeof lootSelection> }>()
const opened = ref(false)
const places = computed(() => itemMapSpots(props.item, props.query))
const map = computed(() => places.value[0])
const get = computed(() => {
  if (props.item.material && map.value?.score) {
    const spot = props.item.spots.find((spot: { map?: { href: string } }) => spot.map?.href === map.value.href)
    if (spot && 'search' in spot && spot.search) return `${map.value.label} · ${spot.search}`
  }
  return props.item.get || 'Pickup unknown'
})
</script>

<template>
  <DmzLookupResult
    :id="`${inPrinter ? 'material-result' : 'item'}-${item.id}`"
    :item-id="item.id" :name="item.name" :kind="[item.rarity !== item.kind && item.rarity, item.detailType || item.kind].filter(Boolean).join(' · ')"
    :get="selection?.summary || get" :use="item.use" :map="selection ? selection.map : map"
  >
    <template v-if="item.recipe" #actions>
      <NuxtLink :to="`/dmz/printer#recipe-${item.recipe}`">Printer recipe</NuxtLink>
    </template>
    <details class="lookup-details" @toggle="opened = ($event.currentTarget as HTMLDetailsElement).open">
      <summary>Details &amp; sources</summary>
      <template v-if="opened">
        <DmzMaterialSpots v-if="item.material" :name="item.material" :map="false" />
        <template v-else>
          <ul v-if="places.length > 1">
            <li v-for="place in places.slice(1)" :key="place.href"><NuxtLink :to="place.href">{{ place.label }}</NuxtLink></li>
          </ul>
          <p v-if="item.note">{{ item.note }}</p>
          <p v-if="item.intel"><DmzIntelLink :id="item.intel">Read Intel entry</DmzIntelLink></p>
          <DmzGuideSources :ids="item.sources" />
        </template>
      </template>
    </details>
  </DmzLookupResult>
</template>
