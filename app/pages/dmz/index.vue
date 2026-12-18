<script setup lang="ts">
import { ArrowRight, ArrowUpRight, Backpack, Bookmark, Boxes, ClipboardList, Crosshair, KeyRound, MapPin, Network, Printer, SearchX, Shield, BookOpen } from '@lucide/vue'
import { byUid, featured, fieldTabs, fieldGroups, fieldRecord, searchField } from '#shared/dmz-field.mjs'

const route = useRoute()
const { saved } = useDmzField()
const { record, open, close } = useDmzRecord()
const viewingSaved = computed(() => route.query.view === 'saved')
const search = ref<{ focus: () => void }>()
const query = ref(typeof route.query.q === 'string' ? route.query.q : '')
const term = computed(() => query.value.trim())
const selected = ref('key')
const limit = ref(10)
const icons: Record<string, typeof KeyRound> = { key: KeyRound, item: Backpack, trait: Network, boss: Crosshair }
type Group = keyof typeof fieldGroups
const tabs = computed(() => term.value || viewingSaved.value ? [{ id: 'all', label: 'All', path: '' }, ...fieldTabs] : fieldTabs)
const current = computed(() => tabs.value.find(tab => tab.id === selected.value) || tabs.value[0]!)
const entries = computed(() => {
  const matches = term.value ? searchField(term.value) : saved.value.map(byUid).filter(row => row != null)
  return viewingSaved.value ? matches.filter(row => saved.value.includes(row.uid)) : matches
})
const filtered = computed(() => {
  if (!term.value && !viewingSaved.value) return (featured[current.value.id] || []).map(item => fieldRecord(current.value.id, item))
  return entries.value.filter(row => current.value.id === 'all' || row.kind === current.value.id)
})
const rows = computed(() => filtered.value.slice(0, limit.value).map(row => row.kind === 'key' && term.value ? fieldRecord('key', row.data, term.value) : row))
function count(id: string) {
  if (!term.value && !viewingSaved.value) return fieldGroups[id as Group].length
  return id === 'all' ? entries.value.length : entries.value.filter(row => row.kind === id).length
}
watch([term, viewingSaved], () => {
  selected.value = term.value || viewingSaved.value ? 'all' : 'key'
  limit.value = 10
}, { immediate: true })
watch(viewingSaved, () => { query.value = '' })
watch(() => route.query.q, q => { query.value = typeof q === 'string' ? q : '' })
watch(selected, () => limit.value = 10)
function tryQuery(name: string) {
  query.value = name
  search.value?.focus()
}
const tools = [
  { name: 'FOB upgrades', text: 'What to keep', icon: Boxes, to: '/dmz/upgrades' },
  { name: '3D Printer', text: 'Recipe calculator', icon: Printer, to: '/dmz/printer' },
  { name: 'Orders', text: 'Track objectives', icon: ClipboardList, to: '/dmz/orders' },
  { name: 'Trait planner', text: 'Spend 18 points', icon: Shield, to: '/dmz/operators#traits' },
]
</script>

<template>
  <main class="fg-home">
    <section v-if="!viewingSaved" class="field-hero" aria-labelledby="field-title">
      <div class="fg-wrap">
        <p class="fg-code field-season"><i aria-hidden="true" />Modern Warfare 4<span>/</span>Season 01 Reloaded</p>
        <h1 id="field-title"><span>DMZ</span> Field Guide</h1>
        <DmzFieldSearch ref="search" v-model="query" label="Search the DMZ field guide" placeholder="Search keys, items, traits, locations…" @submit="open(rows[0])" />
        <div class="field-try">
          <span class="fg-code">Try</span>
          <button v-for="name in ['Vault 406', 'Gold Skull', 'Viper Sense']" :key="name" type="button" @click="tryQuery(name)">{{ name }}</button>
        </div>
      </div>
    </section>
    <div class="fg-wrap">
      <template v-if="viewingSaved">
        <div class="fg-subhead"><div><h1 class="fg-title">Saved entries</h1><p>Bookmarks stay in this browser. Your key marks and print plan are separate.</p></div><NuxtLink to="/dmz" class="fg-link">Browse guide <ArrowRight :size="16" /></NuxtLink></div>
        <DmzFieldSearch ref="search" v-model="query" label="Search saved entries" placeholder="Search saved entries…" @submit="open(rows[0])" />
      </template>
      <div class="fg-overview">
        <section class="fg-lookup">
          <div class="fg-horizon">
            <h2 class="fg-section" aria-live="polite">{{ term || viewingSaved ? filtered.length + (filtered.length === 1 ? ' result' : ' results') : 'Quick lookup' }}</h2>
            <button v-if="term" type="button" class="fg-link" @click="query = ''">Clear search</button>
            <NuxtLink v-else-if="current.path" class="fg-link" :to="current.path">View all {{ current.label.toLowerCase() }} <ArrowRight :size="16" /></NuxtLink>
          </div>
          <div class="fg-panel">
            <div class="fg-tabs" role="group" aria-label="Lookup category">
              <button v-for="tab in tabs" :key="tab.id" type="button" :aria-pressed="tab.id === current.id" @click="selected = tab.id">
                <component v-if="icons[tab.id]" :is="icons[tab.id]" :size="17" :stroke-width="1.9" />
                {{ tab.label }}<small>{{ count(tab.id) }}</small>
              </button>
            </div>
            <DmzFieldRows v-if="rows.length" compact :rows="rows" @show="open" />
            <div v-else-if="viewingSaved && !saved.length" class="fg-empty">
              <Bookmark /><strong>No saved entries yet</strong><p>Use the bookmark beside a key, item, trait or boss to keep it here.</p>
              <NuxtLink to="/dmz" class="fg-btn">Go to quick lookup</NuxtLink>
            </div>
            <div v-else class="fg-empty"><SearchX /><strong>No matches in this view</strong>
              <button v-if="current.id !== 'all'" class="fg-link" @click="selected = 'all'">Search all categories</button>
              <button v-else type="button" class="fg-link" @click="query = ''">Reset search</button>
            </div>
            <button v-if="filtered.length > limit" class="fg-more" type="button" @click="limit += 20">Show more results · {{ filtered.length - limit }} left</button>
          </div>
        </section>
        <aside class="fg-aside">
          <div class="fg-horizon"><h2 class="fg-section">Interactive maps</h2></div>
          <div class="fg-map-stack">
            <NuxtLink class="fg-map-card is-hajin" to="/dmz/hajin">
              <div class="fg-map-art" aria-hidden="true"></div>
              <span class="fg-code"><MapPin :size="14" />Exclusion zone</span>
              <strong>Hajin</strong><ArrowUpRight class="fg-open" :size="21" />
            </NuxtLink>
            <NuxtLink class="fg-map-card is-x01" to="/dmz/x01">
              <div class="fg-map-art" aria-hidden="true"></div>
              <span class="fg-code"><MapPin :size="14" />Black site</span>
              <strong>X01</strong><ArrowUpRight class="fg-open" :size="21" />
            </NuxtLink>
          </div>
          <div class="fg-horizon fg-tools-title"><h2 class="fg-section">Planning tools</h2></div>
          <div class="fg-tools">
            <NuxtLink v-for="tool in tools" :key="tool.name" :to="tool.to">
              <component :is="tool.icon" :size="19" /><strong>{{ tool.name }}</strong><span>{{ tool.text }}</span>
            </NuxtLink>
          </div>
        </aside>
      </div>
      <section class="fg-start">
        <div><BookOpen :size="25" /><h2 class="fg-section">Field manual</h2></div>
        <NuxtLink v-for="[label,to] in [['Loot finder','/dmz/loot'],['Getting started','/dmz/briefing'],['Progression','/dmz/guide'],['Missions','/dmz/intel/missions'],['All intel','/dmz/intel/all']]" :key="to" :to="to">{{ label }} <ArrowUpRight :size="15" /></NuxtLink>
      </section>
      <footer>
        <span>Independent MW4 reference · Field guide checked Dec 18, 2026</span>
        <details class="fg-method">
          <summary>Sources and how to read the guide</summary>
          <div>
            <p>Game rules come from the <a href="https://www.callofduty.com/blog/2026/10/call-of-duty-modern-warfare-4-dmz-how-to-play-forward-operating-base-guide">official DMZ guide</a> and <a href="https://www.callofduty.com/patchnotes/2026/11/call-of-duty-modern-warfare-4-season-1-patch-notes">Season 1 patch notes</a>. Older Intel pages show their own review dates.</p>
            <p>We compared <a href="https://codmunity.gg/dmz/items">CODMunity’s items</a> and <a href="https://codmunity.gg/dmz/traits">traits</a> with <a href="https://codcentral.net/blog/mw4-dmz-keys/">COD Central</a>, <a href="https://dmzmap.com/keys">DMZMap</a> and <a href="https://www.reddit.com/r/DMZ/comments/1yhr69i/looting_guide_clinics_fire_stations_banks/">player reports</a>. A reported find can give you a place to check. It can vary each match.</p>
            <p>Season 1 counts use 25,197 openings from <a href="https://codcentral.net/blog/mw4-dmz-loot-data/">COD Central</a> under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. CodWiki grouped them by map, area and container. The <NuxtLink to="/dmz/loot">loot finder</NuxtLink> explains the sample limits.</p>
          </div>
        </details>
      </footer>
    </div>
    <LazyDmzFieldDetail v-if="record" :row="record" :query="query" @close="close" @show="open" />
  </main>
</template>
