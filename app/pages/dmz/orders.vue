<script setup lang="ts">
import { dmzOrders, dmzOrderChapters, dmzStations, dmzTaskMax, orderComplete, orderProgress, DMZ_ORDERS_CHECKED } from '#shared/dmz.mjs'
import { orderIntel } from '#shared/dmz-stations.mjs'
import { intelSources } from '#shared/dmz-intel.mjs'
import { dmzOrderSources } from '#shared/dmz-order-pages.mjs'
import { x01Facilities, x01PointLink } from '#shared/dmz-x01-points.mjs'
import { x01Areas } from '#shared/dmz-x01.mjs'

type Order = (typeof dmzOrders)[number]
type Task = Order['tasks'][number]
type Chapter = ReturnType<typeof dmzOrderChapters>[number]

const { state, ready, saveError, setCount, setCollapsed, reset } = useDmzOrders()
const route = useRoute()
const icon = dmzStations.find(station => station.id === 'orders')!.icon
const chapters = dmzOrderChapters()
const maps = [
  { id: 'all', name: 'All maps' },
  { id: 'hajin', name: 'Hajin' },
  { id: 'x01', name: 'X01' },
] as const
type OrderMap = (typeof maps)[number]['id']
const selectedMap = ref<OrderMap>('all')
const mapChapters = computed(() => chapters.filter(chapter => selectedMap.value === 'all' || selectedMap.value === chapter.map))
const mapOrders = computed(() => mapChapters.value.flatMap(chapter => chapter.orders))
// Intel entries an Order's text names, such as the recipes it asks you to print.
const named = Object.fromEntries(dmzOrders.map(order => [order.id, orderIntel(order)]))
const progress = computed(() => orderProgress(state.value.counts, mapOrders.value))
const sources = [intelSources['mw4-season-1-patch-notes'], intelSources['codcentral-mw4-dmz-orders'], ...Object.values(dmzOrderSources)]
const toast = ref('')
const confirmReset = ref(false)
const query = ref('')
const pageDirectoryOpen = ref(false)
const openByDefault = ref(dmzOrders[0]?.id || '')
const opened = ref<Record<string, boolean>>({})
const searchOpened = ref<Record<string, boolean>>({})
const searchable = (value: string) => value.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
const searchTerms = computed(() => searchable(query.value).split(' ').filter(Boolean))
const searching = computed(() => searchTerms.value.length > 0)
const searchIndex = Object.fromEntries(dmzOrders.map(order => [order.id,
  searchable([order.name, order.chapter, order.map, order.summary, order.note, ...order.tasks.map(task => task.text), ...named[order.id]!.map(entry => entry.name)].join(' ')),
]))
const visibleChapters = computed(() => mapChapters.value.map(chapter => ({
  ...chapter,
  visibleOrders: chapter.orders.filter((order: Order) => searchTerms.value.every(term => searchIndex[order.id]?.includes(term))),
})).filter(chapter => chapter.visibleOrders.length))
const visibleOrders = computed(() => visibleChapters.value.reduce((total, chapter) => total + chapter.visibleOrders.length, 0))
watch(query, () => { searchOpened.value = {} })
const x01OrderAreas: Record<string, string[]> = {
  'x01-sight-seeing': ['main-warehouse', 'control-room'],
  'x01-explorer': ['production-assembly', 'tech-lab'],
  'x01-crafting-material': ['production-assembly', 'supply-depot'],
  'x01-video-footage': ['admin-offices'],
  'x01-streaming-service-1': ['control-room'],
  'x01-streaming-service-2': ['medical-wing'],
  'x01-streaming-service-3': ['data-center'],
  'x01-racing-the-hour': ['bio-lab'],
  'x01-the-vault': ['main-warehouse', 'deep-vault'],
  'x01-complete-defusal': ['deep-vault'],
  'x01-door-opener': ['power-generators'],
  'x01-water-wading': ['supply-depot'],
  'x01-source-code': ['data-center'],
}
const pointsFor = (order: Order) => x01Facilities.filter(p => p.orders?.includes(order.id))
const areasFor = (order: Order) => (x01OrderAreas[order.id] || []).flatMap(id =>
  x01Areas.filter(area => area.id === id && !pointsFor(order).some(p => p.area === id)))
let toastTimer: ReturnType<typeof setTimeout> | undefined
let collapseTimer: ReturnType<typeof setTimeout> | undefined

const count = (task: Task) => state.value.counts[task.id] || 0
const done = (task: Task) => count(task) >= dmzTaskMax(task)
const isOpen = (order: Order) => searching.value
  ? searchOpened.value[order.id] !== false
  : (opened.value[order.id] ?? (order.id === openByDefault.value && !state.value.collapsed[order.id]))
function foldOrder(order: Order, nextOpen: boolean) {
  if (searching.value) searchOpened.value[order.id] = nextOpen
  else {
    opened.value[order.id] = nextOpen
    setCollapsed(order.id, !nextOpen)
  }
}
function pickDefault() {
  const started = mapOrders.value.find(order => !state.value.collapsed[order.id] && !orderComplete(order, state.value.counts)
    && order.tasks.some(task => count(task) > 0))
  openByDefault.value = (started || mapOrders.value.find(order => !state.value.collapsed[order.id] && !orderComplete(order, state.value.counts)))?.id || ''
}
function selectMap(map: OrderMap) {
  selectedMap.value = map
  pickDefault()
}
watch(ready, active => { if (active) pickDefault() }, { immediate: true })
const doneIn = (order: Order) => order.tasks.filter(done).length
const pageId = (chapter: Chapter) => `page-${chapter.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '')}`
const ordersDone = (chapter: Chapter) => chapter.orders.filter((order: Order) => doneIn(order) === order.tasks.length).length

function change(order: Order, task: Task, value: number) {
  const wasComplete = orderComplete(order, state.value.counts)
  setCount(task.id, value)
  if (wasComplete || !orderComplete(order, state.value.counts)) return
  toast.value = `Order complete: ${order.name}`
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toast.value = '' }, 4000)
  // Let the tick land before the finished order folds away.
  clearTimeout(collapseTimer)
  collapseTimer = setTimeout(() => {
    if (!orderComplete(order, state.value.counts)) return
    const row = document.getElementById(`order-${order.id}`)
    if (row?.contains(document.activeElement)) row.querySelector<HTMLButtonElement>('.ord-head')?.focus({ preventScroll: true })
    foldOrder(order, false)
  }, 700)
}
// A finished task resets on the next tap; counters also have a minus button.
const tap = (order: Order, task: Task) => change(order, task, done(task) ? 0 : count(task) + 1)
const taskLabel = (task: Task) => !task.max ? task.text
  : done(task) ? `${task.text}, done. Reset to 0` : `${task.text}, ${count(task)} of ${task.max}. Add one`
function resetAll() {
  if (!confirmReset.value) { confirmReset.value = true; return }
  reset()
  opened.value = {}
  searchOpened.value = {}
  pickDefault()
  confirmReset.value = false
}
// Links and site search open #order-<id>: unfold that Order and mark it. The
// router, or the DMZ shell on a first load, scrolls to it.
const target = ref('')
function markTarget(hash: string) {
  target.value = hash
  const order = dmzOrders.find(item => `#order-${item.id}` === hash)
  const chapter = chapters.find(item => `#${pageId(item)}` === hash)
  const map = order?.map || chapter?.map
  if (map && selectedMap.value !== 'all' && selectedMap.value !== map) selectMap(map === 'x01' ? 'x01' : 'hajin')
  if (order) {
    query.value = ''
    opened.value[order.id] = true
    if (state.value.collapsed[order.id]) setCollapsed(order.id, false)
  } else if (chapter) query.value = ''
}
onMounted(() => {
  pageDirectoryOpen.value = window.matchMedia('(min-width: 900px)').matches
  markTarget(route.hash)
})
watch(() => route.hash, markTarget)
onBeforeUnmount(() => { clearTimeout(toastTimer); clearTimeout(collapseTimer) })
</script>

<template>
  <div class="dmz-page">
    <DmzPageHead title="DMZ Orders" :icon="icon" :status="`${progress.done} of ${progress.total} tasks done`" />

    <div class="ord-layout">
      <div class="ord-directory">
        <p v-if="saveError" class="dmz-note" role="alert">This browser blocked saving, so ticks will reset when you leave the page.</p>
        <label class="ord-search">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 18a7.5 7.5 0 1 0 0-15a7.5 7.5 0 0 0 0 15z M16 16l5 5" /></svg>
          <span class="sr-only">Search DMZ Orders</span>
          <input v-model="query" type="search" placeholder="Find an Order, task, or place" autocomplete="off" spellcheck="false">
        </label>
        <div class="ord-maps" role="group" aria-label="Filter Orders by map">
          <button v-for="map in maps" :key="map.id" type="button" :aria-pressed="selectedMap === map.id" @click="selectMap(map.id)">{{ map.name }}</button>
        </div>
        <details v-if="!searching" class="ord-jump" :open="pageDirectoryOpen" @toggle="pageDirectoryOpen = ($event.currentTarget as HTMLDetailsElement).open">
          <summary>Jump to a page</summary>
          <nav class="ord-jump-grid" aria-label="Orders pages">
            <NuxtLink
              v-for="chapter in mapChapters" :key="chapter.title" :to="{ hash: `#${pageId(chapter)}` }" class="ord-jump-link"
              :class="{ 'is-complete': ordersDone(chapter) === chapter.orders.length }" :aria-label="`${chapter.title}: ${ordersDone(chapter)} of ${chapter.orders.length} Orders done`"
            >{{ chapter.title }}<span aria-hidden="true">{{ ordersDone(chapter) }}/{{ chapter.orders.length }}</span></NuxtLink>
          </nav>
        </details>
        <div v-else class="ord-search-state">
          <p role="status">{{ visibleOrders }} matching {{ visibleOrders === 1 ? 'Order' : 'Orders' }}</p>
          <button type="button" @click="query = ''">Clear search</button>
        </div>
      </div>
      <section class="ord-card" aria-label="Tracked DMZ Orders">
        <p v-if="visibleOrders === 0" class="ord-empty-state">No Orders match this search in {{ selectedMap === 'all' ? 'DMZ' : selectedMap === 'x01' ? 'X01' : 'Hajin' }}. Try a name or word from the task.</p>
        <section v-for="chapter in visibleChapters" :key="chapter.title" class="ord-page" :aria-labelledby="pageId(chapter)">
          <h2 :id="pageId(chapter)" class="ord-chapter">{{ chapter.title }}</h2>
          <p v-if="chapter.reward" class="ord-reward"><span class="ord-overline">Page reward</span>{{ chapter.reward }}</p>
          <p v-if="chapter.rewardNote" class="ord-note">{{ chapter.rewardNote }}</p>
          <div v-for="order in chapter.visibleOrders" :id="`order-${order.id}`" :key="order.id" class="ord" :class="{ 'is-complete': doneIn(order) === order.tasks.length, 'is-target': target === `#order-${order.id}` }">
            <h3>
              <button type="button" class="ord-head" :aria-expanded="isOpen(order)" :aria-controls="`ord-${order.id}`" @click="foldOrder(order, !isOpen(order))">
                <span class="ord-name">{{ order.name }}</span>
                <span v-if="doneIn(order) === order.tasks.length" class="ord-chip">Complete</span>
                <span v-else class="ord-progress dmz-mono" :aria-label="`${doneIn(order)} of ${order.tasks.length} tasks done`">{{ doneIn(order) }}/{{ order.tasks.length }}</span>
                <svg class="ord-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
              </button>
            </h3>
            <ul v-show="isOpen(order)" :id="`ord-${order.id}`" class="ord-tasks">
              <li v-for="task in order.tasks" :key="task.id" :class="{ 'is-done': done(task) }">
                <button type="button" class="ord-task" :aria-pressed="task.max ? undefined : done(task)" :aria-label="taskLabel(task)" @click="tap(order, task)">
                  <span class="ord-box" aria-hidden="true">
                    <svg v-if="done(task)" class="ord-tick" viewBox="0 0 24 24"><path d="M4 12.5l5 5L20 6" /></svg>
                    <span v-else class="ord-empty" />
                  </span>
                  <span class="ord-text w-semi">{{ task.text }}</span>
                  <span v-if="task.max" class="ord-num dmz-mono" aria-hidden="true">{{ count(task) }}/{{ task.max }}</span>
                </button>
                <button v-if="task.max" type="button" class="ord-minus" :disabled="count(task) === 0" :aria-label="`${task.text}: remove one`" @click="change(order, task, count(task) - 1)">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12" /></svg>
                </button>
              </li>
            </ul>
            <p v-if="order.note" v-show="isOpen(order)" class="ord-note ord-task-note">{{ order.note }}</p>
            <p v-if="areasFor(order).length || pointsFor(order).length" v-show="isOpen(order)" class="ord-named">
              <span class="dmz-mono">X01 map</span>
              <NuxtLink v-for="point in pointsFor(order)" :key="point.id" :to="x01PointLink(point)" class="ord-named-link">{{ point.name }}</NuxtLink>
              <NuxtLink v-for="area in areasFor(order)" :key="area.id" :to="{ path: '/dmz/x01', query: { area: area.id }, hash: '#areas' }" class="ord-named-link">{{ area.name }}</NuxtLink>
            </p>
            <p v-if="named[order.id]!.length" v-show="isOpen(order)" class="ord-named">
              <span class="dmz-mono">Intel</span>
              <DmzIntelLink v-for="entry in named[order.id]" :id="entry.id" :key="entry.id" class="ord-named-link">{{ entry.name }}</DmzIntelLink>
            </p>
          </div>
        </section>
      </section>

      <div class="ord-side">
        <details class="ord-help">
          <summary>How Orders work</summary>
          <div class="ord-help-body">
          <p>Find Orders at the FOB terminal or in the Orders panel on your Tac-Map. Complete all three Orders to collect a page reward. Follow any single-deployment or extraction condition on the task.</p>
          <p>Hajin has 24 pages. Early selectable chapters move with your choices, and later page numbers can vary. Search for your Order name if the page number differs.</p>
          <p>Hajin Orders are available in Neutral and Contested lobbies. Select Neutral to deploy into a Hajin Story Mission. X01 has five separate pages and every X01 deployment is Contested.</p>
          <p class="ord-more">
            <span class="dmz-mono">Other missions</span>
            <DmzIntelLink id="story-missions" class="ord-named-link">Story Missions</DmzIntelLink>
            <DmzIntelLink id="dynamic-operations" class="ord-named-link">Dynamic Ops</DmzIntelLink>
            <DmzIntelLink id="side-ops" class="ord-named-link">Side Ops</DmzIntelLink>
          </p>
          </div>
        </details>
        <details class="ord-help">
          <summary>Saved on this device</summary>
          <div class="ord-help-body">
          <p>Ticks stay in this browser between matches. They are not linked to your game account.</p>
          <div class="ord-reset">
            <button type="button" class="dmz-pill dmz-pill--ghost" @click="resetAll">{{ confirmReset ? 'Confirm: clear all ticks' : 'Clear all ticks' }}</button>
            <button v-if="confirmReset" type="button" class="dmz-pill dmz-pill--ghost" @click="confirmReset = false">Keep them</button>
          </div>
          </div>
        </details>
        <details class="ord-help">
          <summary>Sources</summary>
          <div class="ord-help-body">
            <p>Reviewed {{ DMZ_ORDERS_CHECKED }}. Infinity Ward documents deployment rules and patch changes. The remaining sources cover Order objectives and rewards from play.</p>
            <ul class="ord-sources">
              <li v-for="source in sources" :key="source.url"><a :href="source.url" target="_blank" rel="noopener noreferrer">{{ source.label }}</a> <span v-if="source.date">{{ source.date }}</span></li>
            </ul>
          </div>
        </details>
      </div>
    </div>

    <div class="ord-toast-region" role="status" aria-live="polite">
      <div v-if="toast" class="ord-toast">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5 5L20 6" /></svg>
        <span><strong>{{ toast }}</strong><small class="dmz-mono">Saved on this device</small></span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ord-layout { display: grid; grid-template-columns: minmax(0, 16rem) minmax(0, 1fr); align-items: start; column-gap: 1.5rem; row-gap: 0.75rem; margin-top: 1.5rem; }
.ord-directory, .ord-page, .ord-help { background: #151a18; border: 1px solid var(--dz-line); border-radius: 12px; }
.ord-directory { grid-column: 1; position: sticky; top: 1rem; padding: 0.625rem; }
.ord-card { grid-column: 2; grid-row: 1 / span 2; min-width: 0; display: grid; gap: 0.85rem; }
.ord-page { padding: 0.75rem 1rem 0.125rem; min-width: 0; }
.ord-chapter { margin: 0; font-size: 1.2rem; font-weight: 750; color: var(--dz-ink); scroll-margin-top: 1.5rem; }
.ord-overline { margin: 0; font-size: 0.73rem; font-weight: 700; color: var(--dz-muted); }
.ord-jump { margin-top: 0.4rem; }
.ord-jump summary { min-height: 2.75rem; padding: 0.65rem 0.25rem; color: var(--dz-ink-2); font-size: 0.875rem; font-weight: 650; cursor: pointer; }
.ord-jump-grid { display: grid; gap: 0.1rem; margin-top: 0.25rem; max-height: min(55vh, 30rem); overflow-y: auto; padding: 2px; }
.ord-jump-link { display: flex; align-items: center; justify-content: space-between; gap: 0.375rem; min-height: 2.75rem; padding: 0 0.5rem; border-radius: 6px; color: var(--dz-ink) !important; font: inherit; font-size: 0.9rem; text-decoration: none; }
.ord-jump-link span { color: var(--dz-muted); font-size: 0.75rem; white-space: nowrap; }
.ord-jump-link:hover { background: rgba(233, 230, 214, 0.07); }
.ord-jump-link.is-complete, .ord-jump-link.is-complete span { color: var(--dz-green-ink) !important; }
.ord-search { display: flex; align-items: center; gap: 0.4rem; min-height: 2.75rem; padding: 0 0.55rem; border: 1px solid var(--dz-line-strong); border-radius: 8px; background: #101412; }
.ord-search:focus-within { border-color: var(--dz-accent); }
.ord-search svg { width: 1.05rem; height: 1.05rem; flex: none; fill: none; stroke: var(--dz-muted); stroke-width: 2; stroke-linecap: round; }
.ord-search input { min-width: 0; width: 100%; border: 0; background: transparent; color: var(--dz-ink); font: inherit; outline: none; }
.ord-search input::placeholder { color: var(--dz-muted); }
.ord-maps { display: grid; grid-template-columns: minmax(0, 1.25fr) repeat(2, minmax(0, 1fr)); gap: 0.25rem; margin-top: 0.5rem; }
.ord-maps button { display: grid; place-items: center; min-height: 2.75rem; padding: 0.25rem 0.3rem; border: 1px solid var(--dz-line-strong); border-radius: 6px; color: var(--dz-ink); background: none; font: inherit; font-size: 0.85rem; cursor: pointer; }
.ord-maps button[aria-pressed='true'] { color: var(--dz-green-ink); background: rgba(209, 235, 194, 0.08); border-color: var(--dz-green); }
.ord-search-state { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.25rem; }
.ord-search-state p, .ord-empty-state { margin: 0; color: var(--dz-muted); font-size: 0.9rem; }
.ord-search-state button { min-height: 2.75rem; padding: 0 0.25rem; color: var(--dz-ink); background: none; border: 0; cursor: pointer; text-decoration: underline; }
.ord-reward { display: flex; flex-wrap: wrap; gap: 0.1rem 0.55rem; align-items: baseline; margin: 0.3rem 0 0.5rem; font-size: 0.875rem; color: var(--dz-ink-2); }
.ord-note { margin: 0.25rem 0 0.7rem; color: var(--dz-muted); font-size: 0.875rem; }
.ord-task-note { padding-left: 2.25rem; }
.ord { border-top: 1px solid var(--dz-line); scroll-margin-top: 1.5rem; }
.ord.is-target { margin: 0 -0.5rem; padding: 0 0.5rem; background: rgba(221, 179, 99, 0.11); box-shadow: inset 2px 0 var(--dz-accent); }
.ord h3 { margin: 0; font-size: 1rem; }
.ord-head { width: 100%; min-height: 3rem; display: flex; align-items: center; gap: 0.65rem; padding: 0.3rem 0; border: 0; background: none; color: var(--dz-ink); font-size: 1rem; font-weight: 700; text-align: left; cursor: pointer; }
.ord-head:hover { color: #fff; }
.ord-name { flex: 1 1 auto; min-width: 0; }
.is-complete .ord-head { color: var(--dz-green-ink); }
.ord-chip { color: var(--dz-green-ink); font-size: 0.75rem; font-weight: 700; }
.ord-progress { font-size: 0.8rem; color: var(--dz-muted); white-space: nowrap; }
.ord-chev { flex: none; width: 1.125rem; height: 1.125rem; fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; transition: transform 0.16s ease; }
.ord-head[aria-expanded='true'] .ord-chev { transform: rotate(180deg); }
.ord-tasks { list-style: none; margin: 0 0.2rem 0.25rem 0.75rem; padding: 0 0 0.25rem 0.625rem; border-left: 1px solid var(--dz-line); }
.ord-tasks li { display: flex; align-items: center; gap: 0.5rem; }
.ord-named { display: flex; flex-wrap: wrap; align-items: center; gap: 0.375rem; margin: 0 0 0.5rem; padding-left: 2.25rem; }
.ord-named > .dmz-mono { margin-right: 0.25rem; font-size: 0.625rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--dz-muted); }
.ord-named-link { display: inline-flex; align-items: center; min-height: 2.75rem; padding: 0 0.625rem; border: 1px solid var(--dz-line-strong); border-radius: 8px; color: var(--dz-ink-2) !important; font-size: 0.875rem; text-decoration: none; }
.ord-named-link:hover { border-color: var(--dz-ink); color: #fff !important; }
.ord-task { flex: 1 1 auto; min-width: 0; min-height: 3rem; display: flex; align-items: flex-start; gap: 0.625rem; padding: 0.5rem 0; border: 0; background: none; color: #f0eee2; font: inherit; text-align: left; cursor: pointer; }
.ord-task:hover .ord-text { color: #fff; }
.ord-box { flex: 0 0 1.375rem; height: 1.625rem; display: grid; place-items: center; }
.ord-empty { width: 0.9375rem; height: 0.9375rem; border: 1.5px solid #cfd2c4; background: rgba(233, 230, 214, 0.14); }
.ord-tick { width: 1.25rem; height: 1.25rem; fill: none; stroke: var(--dz-green); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; animation: ord-tick 0.28s steps(4, end) both; }
.ord-text { flex: 1 1 auto; font-size: 1rem; line-height: 1.5; }
.is-done .ord-text, .is-done .ord-num { color: var(--dz-green-ink); }
.is-done .ord-text { text-decoration: line-through; text-decoration-color: rgba(200, 230, 176, 0.75); }
.ord-num { flex: none; padding-top: 0.25rem; font-size: 0.9375rem; color: #f0eee2; }
.ord-minus { flex: none; display: grid; place-items: center; width: 2.75rem; height: 2.75rem; border: 1px solid rgba(233, 230, 214, 0.3); border-radius: 50%; background: rgba(10, 12, 11, 0.25); color: var(--dz-ink); cursor: pointer; }
.ord-minus svg { width: 1rem; height: 1rem; fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; }
.ord-minus:disabled { opacity: 0.35; cursor: default; }
.ord-side { grid-column: 1 / -1; display: grid; gap: 0.5rem; }
.ord-help summary { min-height: 2.75rem; padding: 0.65rem 0.85rem; color: var(--dz-ink); font-weight: 650; cursor: pointer; }
.ord-help-body { padding: 0 0.85rem 0.85rem; color: var(--dz-ink-2); font-size: 0.95rem; line-height: 1.6; }
.ord-help-body p { max-width: 65ch; padding-bottom: 0.4rem; }
.ord-sources { margin: 0; padding-left: 1.1rem; }
.ord-sources li { margin-top: 0.35rem; }
.ord-sources a { color: var(--dz-ink) !important; text-underline-offset: 0.2em; }
.ord-sources span { color: var(--dz-muted); font-size: 0.8rem; }
.ord-layout :is(button, a, summary):focus-visible { outline: 2px solid var(--dz-accent); outline-offset: 2px; }
.ord-more { display: flex; flex-wrap: wrap; align-items: center; gap: 0.375rem; margin: 0; }
.ord-more > .dmz-mono { margin-right: 0.25rem; font-size: 0.625rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--dz-muted); }
.ord-reset { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.ord-reset .dmz-pill { font-size: 0.95rem; min-height: 2.75rem; }
/* Under the open rail's scrim (39); on phones it sits above the dock instead. */
.ord-toast-region { position: fixed; right: 1.5rem; bottom: 1.5rem; z-index: 38; }
.ord-toast { display: flex; align-items: center; gap: 0.875rem; padding: 0.875rem 1.25rem; background: rgba(14, 16, 15, 0.9); border: 1px solid var(--dz-line); animation: ord-toast 0.3s ease-out both; }
.ord-toast svg { width: 1.375rem; height: 1.375rem; fill: none; stroke: var(--dz-green); stroke-width: 2.4; }
.ord-toast strong { display: block; font-style: italic; font-weight: 600; font-size: 1.125rem; }
.ord-toast small { display: block; font-size: 0.6875rem; letter-spacing: 0.1em; color: var(--dz-muted); }
@keyframes ord-tick { 0% { opacity: 0; transform: scale(0.4); } 60% { opacity: 1; transform: scale(1.2); } 100% { transform: scale(1); } }
@keyframes ord-toast { 0% { opacity: 0; transform: translateY(10px); } 100% { opacity: 1; transform: none; } }
@media (max-width: 899px) {
  .ord-layout { grid-template-columns: minmax(0, 1fr); gap: 0.75rem; margin-top: 1rem; }
  .ord-directory { position: static; }
  .ord-card { grid-column: 1; grid-row: auto; }
  .ord-jump-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .ord-jump-link { align-items: center; font-size: 0.82rem; }
  .ord-page { padding-inline: 0.75rem; }
  /* Clear the reading-settings button, which sits at the top on phones. */
  .ord, .ord-chapter { scroll-margin-top: 4.25rem; }
  .ord-tasks { margin-left: 0; }
  .ord-named, .ord-task-note { padding-left: 1rem; }
  .ord-toast-region { left: 1rem; right: 1rem; bottom: calc(var(--dz-dock) + 1.75rem + env(safe-area-inset-bottom)); }
}
@media (prefers-reduced-motion: reduce) {
  .ord-tick, .ord-toast { animation: none; }
  .ord-chev { transition: none; }
}
</style>
