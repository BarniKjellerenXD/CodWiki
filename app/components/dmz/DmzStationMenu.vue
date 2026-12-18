<script setup lang="ts">
import {
  ArrowUpRight, BookOpen, Bookmark, Boxes, ClipboardList, Crosshair, Factory, GraduationCap, KeyRound,
  Map, MapPinned, Newspaper, Package, Printer, Search, Skull, UserRound, Wrench, X,
} from '@lucide/vue'
import { dmzStations } from '#shared/dmz.mjs'

const props = defineProps<{ canSearch?: boolean, start?: string, current?: string }>()
const emit = defineEmits<{ close: [] }>()
const { openSpotlight, prefetchSpotlight } = useSpotlight()
const route = useRoute()
const zone = computed(() => props.current === 'deploy' ? 'hajin' : props.current === 'x01' ? 'x01' : '')
const stations = computed(() => dmzStations.map(station => station.id === 'stash' && zone.value
  ? { ...station, route: '/dmz/stash?map=' + zone.value } : station))
const quick = computed(() => [
  { label: 'Items', icon: Package, to: '/dmz/items' },
  { label: 'Loot finder', icon: Boxes, to: zone.value ? '/dmz/loot?map=' + zone.value : '/dmz/loot' },
  { label: 'Traits', icon: GraduationCap, to: '/dmz/traits' },
  { label: 'FOB upgrades', icon: Factory, to: '/dmz/upgrades' },
])
const icons: Record<string, typeof Map> = {
  deploy: Map, x01: MapPinned, stash: KeyRound, orders: ClipboardList, boss: Skull, printer: Printer,
  operators: UserRound, gunsmith: Wrench, briefing: Newspaper, guide: BookOpen, intel: Crosshair,
}
const list = ref<HTMLElement>()

function search() {
  emit('close')
  nextTick(() => openSpotlight())
}

// The current map is already mounted under the dialog. Keep its zoom and selection.
function open(event: MouseEvent, id: string, path: string) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
  event.preventDefault()
  emit('close')
  if (path !== route.path && !(id === 'deploy' && route.path === '/dmz/hajin/map')) navigateTo(path)
}
function move(event: KeyboardEvent) {
  if (!list.value || event.ctrlKey || event.altKey || event.metaKey) return
  const all = [...list.value.querySelectorAll('a')]
  const index = all.indexOf(document.activeElement as HTMLAnchorElement)
  if (index < 0) return
  const columns = getComputedStyle(list.value).gridTemplateColumns.split(' ').length
  const next = {
    ArrowDown: index + columns, ArrowUp: index - columns, ArrowLeft: index - 1,
    ArrowRight: index + 1, Home: 0, End: all.length - 1,
  }[event.key]
  if (next === undefined) return
  event.preventDefault()
  all[(next + all.length) % all.length]?.focus()
}
onMounted(() => nextTick(() => {
  const links = [...(list.value?.querySelectorAll('a') || [])]
  const active = links.find(a => a.dataset.station === props.start)
  ;(active || links[0])?.focus()
}))
</script>

<template>
  <div class="sm">
    <header>
      <NuxtLink class="sm-logo" to="/dmz" aria-label="CodWiki DMZ home" @click="emit('close')">
        <img src="/icons/codwiki-192.png" alt="" width="36" height="36">CodWiki
      </NuxtLink>
      <button v-if="canSearch" type="button" aria-label="Search CodWiki" aria-haspopup="dialog" @click="search" @pointerenter="prefetchSpotlight" @focus="prefetchSpotlight"><Search :size="19" /></button>
      <button type="button" aria-label="Close menu" @click="emit('close')"><X :size="21" /></button>
    </header>
    <div class="sm-body">
      <h2 id="dmz-menu-title">Modern Warfare 4 · <span>DMZ</span><span class="sr-only"> stations</span></h2>
      <nav aria-label="Field guide" class="sm-quick">
        <NuxtLink v-for="item in quick" :key="item.label" :to="item.to" @click="emit('close')">
          <component :is="item.icon" :size="17" />{{ item.label }}
        </NuxtLink>
      </nav>
      <nav ref="list" class="sm-list" aria-label="DMZ stations" @keydown="move">
        <a v-for="station in stations" :key="station.id" class="sm-item" :data-station="station.id" :href="station.route"
          :aria-current="station.id === current ? 'page' : undefined" @click="open($event, station.id, station.route)">
          <component :is="icons[station.id]" :size="18" />
          <span class="sm-label">{{ station.label }}<span v-if="station.id === 'stash'"> · Keys</span></span>
        </a>
        <NuxtLink to="/dmz?view=saved" @click="emit('close')"><Bookmark :size="18" /> Saved</NuxtLink>
      </nav>
    </div>
    <footer>
      <NuxtLink to="/" @click="emit('close')">Zombies <ArrowUpRight :size="15" /></NuxtLink>
      <NuxtLink to="/dmz" @click="emit('close')">DMZ overview <ArrowUpRight :size="15" /></NuxtLink>
    </footer>
  </div>
</template>

<style scoped>
.sm { background: #14171b; color: #f4f5f6; font: 560 .9rem/1.3 'Inter Variable', system-ui, sans-serif; }
.sm :is(header,footer), .sm a, .sm button { display: flex; align-items: center; gap: .65rem; }
.sm :is(header,footer) { padding: .72rem 1.35rem; border-bottom: 1px solid #343940; background: #101215; }
.sm a, .sm button { min-height: 2.75rem; color: inherit; text-decoration: none; }
.sm .sm-logo { font: 800 1.48rem/1 'Barlow Condensed', sans-serif; text-transform: uppercase; gap: .48rem; margin-right: auto; }
.sm-logo img { border-radius: .34rem; }
.sm button, .sm nav a { border: 1px solid #373c44; border-radius: .32rem; background: #1b1e24; }
.sm button { width: 2.75rem; justify-content: center; cursor: pointer; }
.sm-body { padding: 1.45rem; }
.sm h2 { font: 700 1.75rem/1.1 'Barlow Condensed', sans-serif; text-transform: uppercase; letter-spacing: .012em; margin: 0 0 1.1rem; }
.sm h2 span, .sm nav.sm-quick svg, .sm a:hover { color: #ffad32; }
.sm nav { display: grid; gap: .55rem; }
.sm-quick { grid-template-columns: repeat(4, 1fr); margin-bottom: 1.1rem; padding-bottom: 1.1rem; border-bottom: 1px solid #343940; }
.sm-list { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.sm nav a { min-height: 3.4rem; padding: .6rem 1rem; }
.sm .sm-quick a { justify-content: center; padding-inline: .42rem; font-size: .835rem; min-height: 2.9rem; }
.sm nav svg { color: #b4bac3; flex: none; }
.sm a[aria-current] { background: #382c19; border-color: #9d7433; color: #ffbb4d; }
.sm a[aria-current] svg { color: inherit; }
.sm nav a:hover, .sm button:hover { background: #272c33; border-color: #676e79; }
.sm :focus-visible { outline: 2px solid #ffad32; outline-offset: 2px; }
.sm footer { justify-content: space-between; border-top: 1px solid #343940; border-bottom: none; padding-block: .42rem; font-size: .82rem; color: #cdd2d9; }
.sm footer a { gap: .3rem; }
@media (max-width: 660px) {
  .sm :is(header,footer) { padding: .5rem .9rem; }
  .sm-body { padding: 1rem; }
  .sm h2 { font-size: 1.5rem; margin-bottom: .9rem; }
  .sm nav { grid-template-columns: 1fr 1fr; gap: .45rem; }
  .sm .sm-quick { margin-bottom: .85rem; padding-bottom: .85rem; }
  .sm nav a, .sm .sm-quick a { justify-content: flex-start; gap: .48rem; min-height: 2.95rem; padding: .45rem .68rem; font-size: .83rem; }
}
@media (max-width: 365px), (max-height: 520px) {
  .sm :is(header,footer) { padding-block: .25rem; }
  .sm-body { padding: .7rem; }
  .sm h2 { font-size: 1.32rem; margin-bottom: .6rem; }
  .sm nav { gap: .35rem; }
  .sm .sm-quick { margin-bottom: .65rem; padding-bottom: .65rem; }
  .sm nav a, .sm .sm-quick a { font-size: .77rem; padding-inline: .44rem; min-height: 2.75rem; }
}
</style>
