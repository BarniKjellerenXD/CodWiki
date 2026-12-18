<script setup lang="ts">
import { dmzKeys, keyHaul, keyOfReport, keyPickup, keyPickupEvidence, keyUse, keyVideos, orderedKeyRooms, KEY_MARKS, haulLabel } from '#shared/dmz-keys.mjs'
import { pickupLinks } from '#shared/dmz-objectives.mjs'
import { hajinReport } from '#shared/dmz-map.mjs'
import { intelEntry, placeLink } from '#shared/dmz-stations.mjs'
import { x01Facilities, x01PointForSite, x01PointLink, x01PointSources } from '#shared/dmz-x01-points.mjs'
import { x01Approaches, x01Square } from '#shared/dmz-x01.mjs'
import type { lootSelection } from '#shared/dmz-loot.mjs'

type Key = (typeof dmzKeys)[number] & { place?: string, placeName?: string, summary?: string }
type Room = Key['rooms'][number]
const props = defineProps<{ item: Key, query: string, place: string, target: string, selection?: ReturnType<typeof lootSelection> }>()
const { state, setMark } = useDmzKeys()
const mark = computed(() => state.value.marks[props.item.id])
const entry = computed(() => props.item.intel && intelEntry(props.item.intel))
const pickups = computed(() => pickupLinks(props.item.id))
const rooms = computed(() => orderedKeyRooms(props.item, props.query, props.place))
const room = computed(() => rooms.value[0])
const report = computed(() => room.value && hajinReport(room.value.report))
const prerequisite = computed(() => keyOfReport(room.value?.guide?.access.prerequisite))
const haul = computed(() => keyHaul(props.item))
const videos = computed(() => keyVideos(props.item))
const sources = computed(() => [...new Set([
  ...(keyPickupEvidence[props.item.id as keyof typeof keyPickupEvidence] || []),
  ...(entry.value ? entry.value.sources : []),
  ...rooms.value.flatMap((room: Room) => hajinReport(room.report)?.sources || []),
  ...(haul.value?.sources || []),
])])

function roomLink(room: Room) {
  return room.region === 'x01'
    ? { path: '/dmz/x01', query: { area: room.x01Area, site: room.report }, hash: '#areas' }
    : placeLink(room.report)
}
function roomLabel(room: Room) {
  const interior = x01PointForSite(room.report)
  if (interior?.level) return [interior.name, interior.level, interior.grid, 'approximate approach'].join(' · ')
  const door = room.name || hajinReport(room.report)?.name.replace(/\s*\([^)]*\)$/, '')
    || (props.item.id === 'x01-staff-emergency-exfil-keycard' ? 'Emergency egress shaft' : props.item.name)
  const at = x01Approaches[room.report as keyof typeof x01Approaches]
  const square = at ? x01Square(at) + ' · approximate approach' : interior?.grid || room.squares.join(' / ')
  const parts = [door, room.placeName, square].filter(Boolean)
  return parts.length ? parts.join(' · ') : 'See location notes'
}
const point = computed(() => x01PointForSite(room.value?.report))
const encoder = computed(() => x01Facilities.find(p => p.makes?.includes(room.value?.report)))
const printer = computed(() => ['x01-encodable-blank-keycard', 'x01-staff-emergency-exfil-keycard'].includes(props.item.id)
  ? x01PointForSite('field-printer') : undefined)
const sightings: Record<string, string> = {
  'x01-deep-vault-106': 'tae-hyun-sighting', 'x01-deep-vault-301': 'captain-sighting',
  'x01-chol-mins-stash-room': 'tae-hyun-sighting',
}
const sighting = computed(() => x01PointForSite(sightings[props.item.id]))
const executive = computed(() => props.item.id === 'x01-deep-vault-406'
  ? dmzKeys.find(key => key.id === 'x01-executive-room')?.rooms[0] : undefined)
const map = computed(() => {
  if (room.value && props.item.id === 'helicopter-key') return {
    href: roomLink(room.value), label: roomLabel(room.value), action: 'Find the chopper',
  }
  if (room.value) return {
    href: roomLink(room.value), label: roomLabel(room.value),
    action: room.value.region === 'x01'
      ? (point.value ? 'Find ' + point.value.name : Object.hasOwn(x01Approaches, room.value.report) ? 'Find approach on X01' : 'Find area on X01')
      : report.value?.tier === 'pinned' ? 'Show door on map' : 'Show door area on map',
  }
  if (props.item.place) return { href: placeLink(props.item.place), label: props.item.placeName, action: 'Show area' }
  return undefined
})
const alternate = computed(() => keyUse(props.item))
const use = computed(() => (point.value?.kind === 'station' ? point.value.where : alternate.value) || (room.value ? roomLabel(room.value)
  : props.item.placeName ? `Door unknown · ${props.item.placeName}` : 'Door unknown'))
</script>

<template>
  <DmzLookupResult
    :id="`key-${item.id}`" :class="{ 'is-held': mark === 'held', 'is-used': mark === 'used', 'is-target': target === `#key-${item.id}` }"
    :item-id="item.id" :name="item.name" :kind="[item.rarity, item.type].filter(Boolean).join(' · ')" :get="keyPickup(item) || item.summary || 'Pickup unknown'"
    :use="use" :use-label="alternate || item.id === 'helicopter-key' ? 'Use' : 'Opens'" :map="map"
  >
    <template v-if="pickups.length || selection" #pickup>
      <span v-if="selection" class="block">{{ selection.summary }}</span>
      <span class="fg-pickup-links">
        <NuxtLink v-if="selection?.map" :to="selection.map.href">{{ selection.map.action }} ↗</NuxtLink>
        <NuxtLink v-for="lead in pickups" :key="lead.href" :to="lead.href">{{ lead.name }} ↗</NuxtLink>
      </span>
    </template>
    <template #actions>
      <NuxtLink v-if="point?.level" to="/dmz/x01?area=deep-vault&site=vault-gate#areas">Find Deep Vault gate</NuxtLink>
      <NuxtLink v-if="sighting" :to="x01PointLink(sighting)">Reported drop · {{ sighting.name }}</NuxtLink>
      <NuxtLink v-if="encoder" :to="x01PointLink(encoder)">Make at {{ encoder.name }}</NuxtLink>
      <NuxtLink v-if="printer" :to="x01PointLink(printer)">Find printer</NuxtLink>
      <NuxtLink v-if="executive" :to="roomLink(executive)">Check Executive Room</NuxtLink>
      <button v-for="value in KEY_MARKS" :key="value" type="button" :aria-pressed="mark === value" @click="setMark(item.id, value)">
        {{ value === 'held' ? 'Held' : 'Used' }}
      </button>
    </template>
    <section v-if="room" class="fg-door">
      <DmzMiniMap v-if="room.region !== 'x01' && room.squares.length" :squares="room.squares" :to="placeLink(room.report)" :label="'Grid ' + room.squares.join(' / ')" />
      <div>
        <h4 class="fg-code">{{ room.region === 'x01' ? 'X01' : 'Hajin' }} · {{ point?.grid || room.squares.join(' / ') || 'Area only' }}</h4>
        <p>{{ point?.where || room.where || roomLabel(room) }}</p>
        <p v-if="report?.tier === 'approx' || report?.gridOnly || point?.precision === 'Approximate approach' || point?.level" class="fg-quiet">The marker shows the approximate approach.</p>
        <p v-if="haul" class="fg-quiet">{{ haulLabel(item) }}</p>
      </div>
    </section>
    <p v-if="item.id === 'bank-branch-vault-access'">Power the fuse box with a car battery, swipe the card and go downstairs. Enter the three digits on the note and try 0 through 9 for the last digit.</p>
    <p v-if="prerequisite"><NuxtLink :to="`/dmz/stash#key-${prerequisite.id}`">Requires {{ prerequisite.name }}</NuxtLink></p>
    <details v-if="rooms.length > 1" class="lookup-details">
      <summary>{{ rooms.length - 1 }} more {{ rooms.length === 2 ? 'location' : 'locations' }}</summary>
      <ul>
        <li v-for="other in rooms.slice(1)" :key="other.report">
          <NuxtLink :to="roomLink(other)">{{ roomLabel(other) }}</NuxtLink>
          <p v-if="other.where">{{ other.where }}</p>
        </li>
      </ul>
    </details>
    <details class="lookup-details">
      <summary>Field notes &amp; sources</summary>
      <template v-if="point?.level">
        <p v-if="room?.squares.length">Room approach near {{ point.grid }}. Other guides index the vault under {{ room.squares.join(' / ') }}.</p>
        <p v-for="id in point.sources" :key="id"><a :href="x01PointSources[id]?.[1]">{{ x01PointSources[id]?.[0] }}</a></p>
      </template>
      <p v-if="room?.guide?.access.pickup && room.guide.access.pickup !== keyPickup(item)">{{ room.guide.access.pickup }}</p>
      <p v-if="report?.note">{{ report.note }}</p>
      <p v-if="entry && entry.note && entry.note !== report?.note">{{ entry.note }}</p>
      <p v-if="item.intel && entry"><DmzIntelLink :id="item.intel">Read Intel entry</DmzIntelLink></p>
      <DmzVideoGuides v-if="videos.length" :refs="videos" title="Watch it done" variant="fold" />
      <DmzGuideSources v-if="sources.length" :ids="sources" />
    </details>
  </DmzLookupResult>
</template>
