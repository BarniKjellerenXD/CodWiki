<template>
  <div class="guide-page">
    <div class="guide-grid" :class="{ 'showing-map': view === 'map' }">
      <section class="min-w-0">
        <div class="guide-surface">
          <header class="guide-header">
            <div class="guide-heading"><span class="guide-map">{{ mapName }}</span><h1 class="guide-title">{{ title }}</h1></div>
            <NuxtLink class="guide-back" to="/">← Maps & tools</NuxtLink>
          </header>
          <div v-if="branches?.length" class="guide-branch"><label :for="branchInputId">Quest route <select :id="branchInputId" aria-label="Quest route" :value="selectedBranch" @change="chooseBranch(($event.target as HTMLSelectElement).value)"><option v-for="branch in branches" :key="branch.id" :value="branch.id">{{ branch.label }}</option></select></label><p>{{ branches.find(branch => branch.id === selectedBranch)?.description }}</p><p class="companion-muted">Each route keeps its own checkboxes. Switching routes preserves your observations.</p></div>
          <div class="guide-toolbar">
            <div class="reading-switch" role="group" aria-label="Guide view"><button class="companion-button" :aria-pressed="view === 'quick'" @click="switchView('quick')">Quick Parts</button><button class="companion-button" :aria-pressed="view === 'full'" @click="switchView('full')">Full Details</button><button v-if="hasMap" class="companion-button" :aria-pressed="view === 'map'" @click="switchView('map')">Map</button></div>
            <button v-if="view !== 'map'" class="companion-button mobile-sections" :aria-expanded="mobileOpen" :aria-controls="mobileOpen ? 'mobile-contents' : undefined" @click="mobileOpen = !mobileOpen">Sections {{ mobileOpen ? '−' : '+' }}</button>
            <button class="companion-button subtle" @click="confirmReset = !confirmReset">Start new run</button>
          </div>
          <div v-if="mobileOpen" id="mobile-contents" class="mobile-contents"><GuideContents :groups="groups" :pins="pinnedToc" :active="active" :closed="current.groups" @go="scrollTo" @pin="togglePin" @group="toggleGroup" /></div>
          <nav v-show="view !== 'map'" class="guide-shortcuts" aria-label="Map shortcuts"><button v-for="item in sectionLinks?.length ? sectionLinks : shortcuts" :key="item.id" class="companion-button subtle" @click="scrollTo(item.id)">{{ item.text }}</button><button v-if="mapTools.length" class="companion-button subtle" @click="scrollTo('map-tools')">Tools ↗</button></nav>
          <div v-if="confirmReset" class="companion-confirm" role="alert"><p>Start a fresh {{ title }} run? This clears its run checkboxes<template v-if="mapId.startsWith('bo4-')"> and checked map locations</template>. <template v-if="defaultView === 'full'">Pins and reading settings stay saved.</template><template v-else>Account milestones, tool observations, pins and reading settings stay saved. Use each tool’s reset when starting new observations.</template></p><button class="companion-button primary" @click="startNewRun">Start new run</button><button class="companion-button" @click="confirmReset = false">Keep this run</button></div>
          <p v-if="saveError" role="status" class="companion-muted">Your browser could not save progress. Keep this page open to retain this run.</p>
          <div v-if="$slots.intro" v-show="view !== 'map'" class="guide-introduction"><slot name="intro" /></div>
          <div v-show="view === 'quick'" ref="quickRef" @click="onArticleClick"><QuestSteps ref="partsRef" :map-id="mapId" :label="questLabel" :phases="phases" :map-links="quickMapLinks" :completed="current.done" :hide-completed="current.hideCompleted" @hide="current.hideCompleted = $event; save()" @toggle="current.done = togglePart(current.done, $event); save()" @details="scrollTo" @visit="remember" /></div>
          <article v-show="view === 'full'" ref="articleRef" class="prose guide-article" @click="onArticleClick" @change="saveCollapsed"><slot /><GuideSourceNote :map-id="mapId" /></article>
          <section v-if="mapActivated" v-show="view === 'map'" ref="mapRef" class="guide-map-view" aria-label="Interactive map" tabindex="-1">
            <LazyBo4Map v-if="mapData?.floorplan" :data="mapData" :completed="current.done" @mark="markOnMap" :target-id="selectedMapTarget" :active="view === 'map'" :can-return="true" @select="selectMapTarget" @back="returnToStep" @guide="openMapGuide" @ready="mapReady" />
            <LazyInteractiveMap v-else-if="mapData" :data="mapData" :target-id="selectedMapTarget" :active="view === 'map'" :can-return="true" @select="selectMapTarget" @back="returnToStep" @guide="openMapGuide" @ready="mapReady" />
            <div v-else class="guide-map-loading"><p v-if="mapLoading" role="status">Loading {{ title }} map…</p><p v-else role="alert">{{ mapError }}</p><button v-if="mapError" class="companion-button" @click="loadMap">Try again</button><button class="companion-button" @click="returnToStep">Back to guide</button></div>
          </section>
          <section v-if="mapTools.length" v-show="view !== 'map'" id="map-tools" class="map-tools"><span class="companion-label">Keep handy</span><h2>Tools for {{ title }}</h2><div><NuxtLink v-for="tool in mapTools" :key="tool.id" class="companion-button" :to="tool.route">{{ tool.name }} ↗</NuxtLink></div></section>
        </div>
      </section>
      <aside v-show="view !== 'map'" class="guide-aside"><div class="toc"><div class="toc-head">On this page</div><GuideContents :groups="groups" :pins="pinnedToc" :active="active" :closed="current.groups" @go="scrollTo" @pin="togglePin" @group="toggleGroup" /><p class="saved-note">Progress saved on this device</p></div></aside>
    </div>
    <ImageLightbox v-if="lightboxSrc" :src="lightboxSrc" :alt="lightboxAlt" @close="lightboxSrc = null" />
  </div>
</template>

<script setup lang="ts">
import { togglePart } from '~/utils/companion.mjs'
import { visibleGuidePhases, branchForGuideAnchor } from '~/utils/guideBranches.mjs'
import catalogue from '~/data/catalogue.json'
import quickQuests from '~/data/quickQuests.json'
import quickMapIndex from '~/data/mapQuickLinks.json'
import { GUIDE_MAP_NAVIGATION } from '~/utils/mapContext'
import { decodeGuideHash, mapAnchor, mapTargetFromAnchor, phaseForAnchor, readReaderContext } from '~/utils/mapNavigation.mjs'
export interface GuideTocItem { id: string; text: string; level: number }
const props = defineProps<{ title:string, mapName?:string, storageKey:string, defaultPins?:string[], bannerText?:string, bannerTarget?:string, bannerLabel?:string, questLabel?:string, defaultView?: 'quick' | 'full', sectionLinks?: { id:string, text:string }[], branches?: { id:string, label:string, description:string }[] }>()
const route = useRoute()
const router = useRouter()
const mapId = route.path.replace(/\/$/, '').split('/').pop()!
const parentMap = catalogue.guides?.find(g => g.id === mapId)?.map || mapId
function openMapGuide(anchor: string, guideId = mapId) {
  if (guideId === mapId) return scrollTo(anchor)
  if (!/^[a-z0-9-]+$/.test(guideId) || !/^[a-z0-9_-]+$/.test(anchor)) return
  return navigateTo(`/guides/${guideId}#${anchor}`)
}
const hasMap = catalogue.maps.find(m => m.id === parentMap)?.interactiveMap === true
const { progress, run, visit, save, reset, init, saveError } = useProgress()
const current = computed(() => run(mapId))
const allPhases = (quickQuests as Record<string, any[]>)[mapId] || []
const branchInputId = useId()
const selectedBranch = ref(props.branches?.some(branch => branch.id === route.query.branch) ? String(route.query.branch) : props.branches?.[0]?.id || '')
provide('guide-branch', selectedBranch)
const phases = computed<typeof allPhases>(() => visibleGuidePhases(allPhases, selectedBranch.value))
const quickMapLinks = (quickMapIndex as Record<string, Record<string, string>>)[mapId] || {}
const { data: mapData, loading: mapLoading, error: mapError, load: loadMap } = useGuideMap(parentMap)
const mapTools = catalogue.tools.filter(t => t.map === parentMap)
const view = ref<string>(props.defaultView || 'quick')
const active = ref('')
const mobileOpen = ref(false)
const confirmReset = ref(false)
const articleRef = ref<HTMLElement | null>(null)
const partsRef = ref<{ reveal: (id: string) => void } | null>(null)
const quickRef = ref<HTMLElement | null>(null)
const mapRef = ref<HTMLElement | null>(null)
const mapActivated = ref(false)
const selectedMapTarget = ref('')
const mapReturn = shallowRef<{ view: string; section: string; scrollY: number; focus?: HTMLElement } | null>(null)
let ignoreHash: string | null = null
let navigationVersion = 0
let mounted = false
let returnFrame = 0
const toc = ref<GuideTocItem[]>([])
const pins = ref<string[]>([])
const lightboxSrc = ref<string | null>(null)
const lightboxAlt = ref('')
const pinnedToc = computed(() => pins.value.map(id => [...toc.value,...phases.value.map(p=>({id:'quick-'+p.id,text:p.title,level:2}))].find(t=>t.id===id)).filter(Boolean))
const shortcuts = computed(() => toc.value.filter(t => t.level===1 && /Main Quest|Key Features|Side Quests|Relics/.test(t.text)).map(t=>({...t, text:t.text==='Key Features'?'Setup':t.text})))
const groups = computed(() => {
  if (view.value === 'quick') return [{ id:'quick-'+phases.value[0]?.id, text:props.questLabel || 'Main quest', items:phases.value.map(p=>({id:'quick-'+p.id,text:p.title})) }, ...shortcuts.value.filter(t=>!/Main Quest/.test(t.text)).map(t=>({...t,items:[]})), ...(mapTools.length?[{id:'map-tools',text:'Tools',items:[]}]:[])]
  const result: any[] = []
  for (const item of toc.value) {
    if (item.level===1 || !result.length) result.push({...item,items:[]})
    else result[result.length-1].items.push(item)
  }
  if(mapTools.length) result.push({id:'map-tools',text:'Tools',items:[]})
  return result
})
function slugify(text:string) { return text.toLowerCase().replace(/[^a-z0-9\s-]/g,'').trim().replace(/\s+/g,'-') }
function buildTocAndIds(root:HTMLElement) {
  toc.value = Array.from(root.querySelectorAll('h1,h2,h3')).filter(h => !h.closest('.puzzle') && (h.closest<HTMLElement>('[data-guide-branches]')?.style.display !== 'none')).map(h => {
    const original = h.textContent?.trim() || ''
    if (!h.id) h.id = h.tagName.toLowerCase()+'-'+slugify(original)
    const copy = h.cloneNode(true) as HTMLElement
    copy.querySelectorAll('.g-tag,.g-chev').forEach(n=>n.remove())
    return {id:h.id,text:copy.textContent?.trim() || original,level:Number(h.tagName[1]), hidden:!!h.closest('.cheat-grid,.quest-grid')}
  }).filter(h=>h.text && !h.hidden)
}
function loadPins() {
  try { const raw=localStorage.getItem(props.storageKey); if(raw) { const value=JSON.parse(raw); if(Array.isArray(value)) { pins.value=value.filter(v=>typeof v==='string'); return } } } catch {}
  pins.value=[...(props.defaultPins || [])]
}
function togglePin(id:string) {
  pins.value=pins.value.includes(id)?pins.value.filter(v=>v!==id):[...pins.value,id]
  try { localStorage.setItem(props.storageKey,JSON.stringify(pins.value)) } catch {}
}
function toggleGroup(id:string) { current.value.groups=current.value.groups.includes(id)?current.value.groups.filter((v:string)=>v!==id):[...current.value.groups,id]; save() }
function remember(id:string) { active.value=id; visit(mapId,props.title,id,view.value) }
function captureReading(source?: HTMLElement) {
  if (view.value === 'map') return
  const element = source?.closest<HTMLElement>('[data-guide-step], [id^="guide-step-"], li[id], p[id], .quest-phase[id]')
  const section = element?.id || active.value || (view.value === 'quick' ? 'quick-'+phases.value[0]?.id : shortcuts.value[0]?.id || '')
  current.value.reader = { view: view.value, section }
  mapReturn.value = { view: view.value, section, scrollY: window.scrollY, focus: source }
  save()
}
function showOnMap(target = '', source?: HTMLElement) {
  if (!hasMap) return
  captureReading(source)
  scrollTo(mapAnchor(target))
}
provide(GUIDE_MAP_NAVIGATION, { open: showOnMap })
function selectMapTarget(target: string) { scrollTo(mapAnchor(target)) }
function mapReady() {
  // Lazy component loading can finish after the initial hash scroll, when the
  // document was still shorter than the viewport. Scroll once its layout exists.
  if (mounted && view.value === 'map') mapRef.value?.scrollIntoView({ behavior: 'auto', block: 'start' })
}
function markOnMap(id: string) {
  // Map checks share the lifetime of the guide run. A separate prefix keeps
  // them independent of quest progress, including multi-part quick steps.
  current.value.done = togglePart(current.value.done, [{ id: 'check-pin-' + id }])
  save()
}
function startNewRun() {
  const accountSteps = new Set(allPhases.filter(phase => phase.stateScope === 'account').flatMap(phase => phase.steps.map((step:any) => step.id)))
  const accountDone = current.value.done.filter((id:string) => accountSteps.has(id))
  reset(mapId)
  current.value.done = accountDone
  save()
  confirmReset.value = false
  mapReturn.value = null
  selectedMapTarget.value = ''
  scrollTo('quick-'+phases.value[0]?.id)
}
async function returnToStep() {
  const savedReader = readReaderContext(current.value)
  if (mapReturn.value && (mapReturn.value.view !== savedReader.view || mapReturn.value.section !== savedReader.section)) mapReturn.value = null
  const reader = mapReturn.value || savedReader
  const section = reader.section || (reader.view === 'full' ? shortcuts.value.find(t=>/Main Quest/.test(t.text))?.id : 'quick-'+phases.value[0]?.id)
  await scrollTo(section)
  await nextTick()
  // Finish after the router's hash scrolling so returning to a small inline
  // button restores the original reading position, including on mobile.
  cancelAnimationFrame(returnFrame)
  returnFrame = requestAnimationFrame(() => {
    if (!mounted || view.value === 'map' || !mapReturn.value) return
    mapReturn.value.focus?.focus({ preventScroll: true })
    window.scrollTo({ top: mapReturn.value.scrollY, behavior: 'instant' })
  })
}
function switchView(next:string) {
  if (next === view.value) return
  if (next === 'map') { showOnMap(selectedMapTarget.value); return }
  const reader = readReaderContext(current.value)
  if (view.value === 'map' && reader.view === next && reader.section) { returnToStep(); return }
  const previous=view.value === 'map' ? reader.section : active.value
  const element = document.getElementById(previous)
  const headings = element ? Array.from(articleRef.value?.querySelectorAll<HTMLElement>('h1,h2,h3') || [])
    .filter(heading => !heading.closest('.puzzle, .cheat-grid, .quest-grid') && (heading === element || !!(heading.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING)))
    .map(heading => ({ id: heading.id, level: Number(heading.tagName[1]) })) : []
  const phase=phaseForAnchor(phases.value, previous, headings)
  const target=phase?(next==='quick'?'quick-'+phase.id:phase.detail):(next==='quick'?'quick-'+phases.value[0]?.id:shortcuts.value.find(t=>/Main Quest/.test(t.text))?.id)
  if(target) scrollTo(target)
}
// A step or section reached through the address, from a link or the site
// search, glows for a moment so the reader sees where they landed.
let landedEl:HTMLElement|null=null
let landTimer:ReturnType<typeof setTimeout>|undefined
let lastScroll=0
const noteScroll=()=>{ lastScroll=performance.now() }
function markLanding(el:HTMLElement) {
  clearTimeout(landTimer)
  landedEl?.classList.remove('guide-landed')
  landedEl=el
  lastScroll=performance.now()
  window.addEventListener('scroll',noteScroll,{passive:true})
  // Smooth scrolling may still be under way, so the glow waits until it settles.
  const glow=()=>{
    if(landedEl!==el) return
    if(performance.now()-lastScroll<120) { landTimer=setTimeout(glow,60); return }
    window.removeEventListener('scroll',noteScroll)
    el.classList.add('guide-landed')
    landTimer=setTimeout(()=>{ el.classList.remove('guide-landed'); if(landedEl===el) landedEl=null },2600)
  }
  landTimer=setTimeout(glow,120)
}
async function scrollTo(id?:string, updateUrl=true, landing=false) {
  if(!id) return
  const branch = branchForGuideAnchor(allPhases, id, selectedBranch.value)
  const sectionBranches = document.getElementById(id)?.closest<HTMLElement>('[data-guide-branches]')?.dataset.guideBranches?.split(',')
  if (branch !== selectedBranch.value) selectedBranch.value = branch
  else if (sectionBranches?.length && !sectionBranches.includes(selectedBranch.value)) selectedBranch.value = sectionBranches[0]!
  await nextTick()
  if (!hasMap && mapTargetFromAnchor(id) !== null) id = 'quick-'+phases.value[0]?.id
  const version = ++navigationVersion
  const legacy = phases.value.find(p=>p.legacy===id && p.legacy!==p.detail)
  if(legacy) id='quick-'+legacy.id
  if(id==='wiki_main_quest_cheat_sheet') id='quick-'+phases.value[0]?.id
  // The router encodes the hash. Pre-encoding it here double-escapes map colons.
  const hash = '#'+id
  if(updateUrl && decodeGuideHash(route.hash) !== id) {
    ignoreHash = hash
    try { await router.push({ path: route.path, query: props.branches?.length ? { ...route.query, branch: selectedBranch.value } : route.query, hash }) } finally { ignoreHash = null }
    if (version !== navigationVersion) return
  }
  mobileOpen.value=false
  const mapTarget = mapTargetFromAnchor(id)
  if (mapTarget !== null) {
    const enteringMap = view.value !== 'map' || !mapActivated.value
    view.value='map'
    mapActivated.value=true
    selectedMapTarget.value=mapTarget
    visit(mapId,props.title,id,'map')
    await nextTick()
    if (version !== navigationVersion || !mounted) return
    if (enteringMap) {
      mapRef.value?.focus({ preventScroll: true })
      mapRef.value?.scrollIntoView({ behavior:'auto', block:'start' })
    }
    await loadMap()
    await nextTick()
    if (enteringMap && mounted && version === navigationVersion) mapRef.value?.scrollIntoView({ behavior:'auto', block:'start' })
    return
  }
  if(id!=='map-tools') view.value=id.startsWith('quick-')?'quick':'full'
  else if(view.value==='map') view.value=readReaderContext(current.value).view
  if (mapReturn.value && (mapReturn.value.section !== id || mapReturn.value.view !== view.value)) mapReturn.value = null
  partsRef.value?.reveal(id)
  await nextTick()
  if (version !== navigationVersion || !mounted) return
  const el=document.getElementById(id)
  if(!el) return
  let ancestor:HTMLElement|null=el
  while(ancestor && ancestor!==articleRef.value) {
    if(ancestor.matches('.glass-card, .evidence-card, h2, h3')) {
      const input=ancestor.querySelector('.g-cb') as HTMLInputElement|null
      if(input) input.checked=false
    }
    if(ancestor.tagName==='DETAILS') (ancestor as HTMLDetailsElement).open=true
    if (ancestor.classList.contains('rex-panel')) {
      const radio = articleRef.value?.querySelector<HTMLInputElement>('#rextab-'+ancestor.id.replace('rexp-', ''))
      if (radio) radio.checked=true
    }
    ancestor=ancestor.parentElement
  }
  saveCollapsed()
  remember(id)
  el.scrollIntoView({behavior:'auto',block:'start'})
  if(landing) markLanding(el)
}
function saveCollapsed() {
  articleRef.value?.querySelectorAll<HTMLInputElement>('.g-cb').forEach(input=>{
    const id=input.closest('h2,h3')?.id
    if(id) current.value.collapsed[id]=input.checked
  })
  save()
}
function onArticleClick(e:MouseEvent) {
  if(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return
  const target=e.target as HTMLElement
  const link=target.closest('a')
  if(link) {
    const href=link.getAttribute('href') || ''
    if(href.startsWith('#')) { e.preventDefault(); const anchor=decodeGuideHash(href); const mapTarget=mapTargetFromAnchor(anchor); if(mapTarget !== null) showOnMap(mapTarget,link); else scrollTo(anchor) }
    else if(href.startsWith('/tools/')) { e.preventDefault(); remember(target.closest('.quest-phase')?.id || active.value); navigateTo(href) }
  }
  if(target.tagName==='IMG' && !target.closest('.puzzle')) { lightboxSrc.value=(target as HTMLImageElement).src; lightboxAlt.value=(target as HTMLImageElement).alt }
}
let scrollTimer:ReturnType<typeof setTimeout>
function trackPosition() {
  clearTimeout(scrollTimer)
  scrollTimer=setTimeout(()=>{
    if(mobileOpen.value || view.value==='map') return
    const root=view.value==='quick'?quickRef.value:articleRef.value
    const nodes=Array.from(root?.querySelectorAll<HTMLElement>(view.value==='quick'?'.quest-phase':'h1,h2,h3') || [])
    const visible=nodes.filter(n=>n.getClientRects().length && !n.closest('.puzzle'))
    const item=visible.filter(n=>n.getBoundingClientRect().top<180).pop() || visible[0]
    if(item?.id && active.value!==item.id) remember(item.id)
  },180)
}
onMounted(async()=>{
  init()
  const saved = progress.value.runs[mapId]
  view.value = saved?.reader || saved?.section || saved?.done?.length ? saved.view : props.defaultView || 'quick'
  loadPins()
  if (props.branches?.length && !route.query.branch) try { const saved = localStorage.getItem(`guide-branch-${mapId}`); if (props.branches.some(branch => branch.id === saved)) selectedBranch.value = saved! } catch {}
  await nextTick()
  if(articleRef.value) buildTocAndIds(articleRef.value)
  articleRef.value?.querySelectorAll<HTMLInputElement>('.g-cb').forEach(input=>{
    const id=input.closest('h2,h3')?.id
    if(id && typeof current.value.collapsed[id]==='boolean') input.checked=current.value.collapsed[id]
  })
  mounted=true
  const anchor=route.hash?decodeGuideHash(route.hash):current.value.section || (view.value==='map'?'map':'')
  if(anchor) await scrollTo(anchor,false,!!route.hash)
  else remember(view.value==='quick'?'quick-'+phases.value[0]?.id:'')
  if (!mounted) return
  window.addEventListener('scroll',trackPosition,{passive:true})
})
watch(()=>route.hash,hash=>{
  if(!mounted || (ignoreHash !== null && decodeGuideHash(hash)===decodeGuideHash(ignoreHash))) return
  const anchor=decodeGuideHash(hash)
  if(anchor) scrollTo(anchor,false,true)
  else scrollTo(props.defaultView === 'full' ? phases.value[0]?.detail : 'quick-'+phases.value[0]?.id,false)
})
watch(selectedBranch, async branch => {
  await nextTick()
  if (articleRef.value) buildTocAndIds(articleRef.value)
  if (!mounted) return
  try { localStorage.setItem(`guide-branch-${mapId}`, branch) } catch {}
})
async function chooseBranch(branch:string) {
  if (!props.branches?.some(item => item.id === branch)) return
  selectedBranch.value = branch
  await router.replace({ path: route.path, query: { ...route.query, branch }, hash: '' })
}
watch(() => route.query.branch, branch => { if (props.branches?.some(item => item.id === branch)) selectedBranch.value = String(branch) })
onBeforeUnmount(()=>{ mounted=false; navigationVersion++; window.removeEventListener('scroll',trackPosition); clearTimeout(scrollTimer); clearTimeout(landTimer); window.removeEventListener('scroll',noteScroll); cancelAnimationFrame(returnFrame) })
defineExpose({scrollTo})
</script>
<style scoped>
@font-face{font-family:PigpenCipher;src:local("PigpenCipher Regular"),local("PigpenCipher"),url(/fonts/pigpen-cipher.otf) format(opentype);font-display:swap;font-weight:400;font-style:normal}

/* ---------------------------------------------------------- Page chrome --- */

.guide-page {
  min-height: 100vh;
  padding: 2rem 1.25rem 4rem;
}

.guide-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 2rem;
  max-width: 82rem;
  margin: 0 auto;
}

.guide-surface {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  padding: 2rem 2.25rem 2.75rem;
  box-shadow: var(--shadow);
}

.guide-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1.5rem;
  flex-wrap: wrap;
  padding-bottom: 1.1rem;
  margin-bottom: 1.5rem;
  border-bottom: 1px solid var(--line);
}

.guide-heading {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.guide-map {
  display: inline-block;
  align-self: flex-start;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--gold);
  padding-bottom: 0.2rem;
}

.guide-title {
  margin: 0;
  font-size: clamp(1.6rem, 3vw, 2.1rem);
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--text);
}

.guide-back {
  font-size: 0.85rem;
  font-weight: 500;
  color: var(--muted);
  text-decoration: none;
  white-space: nowrap;
  padding-top: 0.35rem;
}

.guide-back:hover {
  color: var(--gold-bright);
}

/* ------------------------------------------------------------- Sidebar ---- */

.guide-aside {
  position: sticky;
  top: 2rem;
  align-self: start;
  height: calc(100vh - 4rem);
  height: calc(100dvh - 4rem);
}

.toc {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 1rem;
  box-shadow: var(--shadow);
}

.toc-head {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--gold);
  padding: 0 0.35rem 0.75rem;
}

.toc-group-label {
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--faint);
  padding: 0 0.35rem 0.4rem;
}

.toc-nav {
  display: flex;
  flex-direction: column;
  gap: 1px;
  padding: 0.25rem 0;
}

.toc-scroll {
  overflow-y: auto;
  flex: 1;
  min-height: 0;
  scrollbar-width: none;
}

.toc-scroll::-webkit-scrollbar {
  width: 0;
  height: 0;
}

.toc-row {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.toc-link {
  flex: 1;
  min-width: 0;
  text-align: left;
  background: none;
  border: 0;
  border-left: 2px solid transparent;
  border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
  color: var(--muted);
  font-size: 0.84rem;
  line-height: 1.35;
  padding: 0.4rem 0.55rem;
  cursor: pointer;
  transition: color 0.14s ease, background-color 0.14s ease, border-color 0.14s ease;
}

.toc-link:hover {
  background: var(--surface-2);
  color: var(--text);
}

.toc-link.lvl-1 {
  color: var(--text);
  font-weight: 650;
}

.toc-link.lvl-2 {
  padding-left: 1rem;
}

.toc-link.lvl-3 {
  padding-left: 1.75rem;
  font-size: 0.8rem;
}

.toc-link.is-pinned {
  border-left-color: var(--gold);
  color: var(--text);
  font-weight: 600;
}

.toc-pin {
  flex: none;
  background: none;
  border: 1px solid transparent;
  border-radius: 6px;
  color: var(--faint);
  font-size: 0.66rem;
  font-weight: 600;
  padding: 0.25rem 0.4rem;
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.14s ease, color 0.14s ease, border-color 0.14s ease;
}

.toc-row:hover .toc-pin,
.toc-pin:focus-visible {
  opacity: 1;
}

.toc-pin:hover {
  color: var(--gold-bright);
  border-color: var(--gold-border);
}

.divider {
  height: 1px;
  border: 0;
  background: var(--line);
  margin: 0.65rem 0;
}

/* ------------------------------------------------------- Curse banner ----- */

.curse-banner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
  padding: 0.8rem 1rem;
  margin: 0 0 1.5rem;
  border: 1px solid var(--gold-border);
  border-left: 3px solid var(--gold);
  border-radius: var(--radius-sm);
  background: var(--gold-dim);
}

.banner-text {
  flex: 1;
  min-width: 12rem;
  font-size: 0.88rem;
  line-height: 1.55;
  color: var(--text);
}

.banner-btn {
  border: 1px solid var(--gold-border);
  border-radius: var(--radius-sm);
  background: var(--gold);
  color: var(--on-gold);
  font-size: 0.82rem;
  font-weight: 650;
  padding: 0.45rem 0.85rem;
  cursor: pointer;
}

.banner-btn:hover {
  background: var(--gold-bright);
}

/* ----------------------------------------------------- Guide components --- */

.prose :where(.g-hint) {
  border: 1px dashed var(--line-strong);
  border-radius: var(--radius-sm);
  background: var(--surface-2);
  color: var(--muted);
  font-size: 0.82rem;
  line-height: 1.55;
  padding: 0.55rem 0.8rem;
  margin: 0 0 1.5rem;
}

/* Cards replace the old glass surfaces: flat, hairline, warm. */
.prose :where(.glass-card) {
  --glass-accent: var(--gold);
  position: relative;
  border: 1px solid var(--line);
  border-left: 3px solid var(--glass-accent);
  border-radius: var(--radius);
  background: var(--surface-2);
  padding: 1.2rem 1.35rem 1.35rem;
  margin: 1.5rem 0;
}

.prose :where(.glass-card h2) {
  border: none;
  margin: 0 0 0.75rem;
  padding: 0;
  font-size: 1.25rem;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  flex-wrap: wrap;
}

.prose :where(.glass-card h2 .g-tag) {
  border: 1px solid var(--glass-accent);
  border-radius: 6px;
  background: var(--gold-dim);
  color: var(--gold-bright);
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  line-height: 1;
  padding: 0.3rem 0.5rem;
  text-transform: uppercase;
  white-space: nowrap;
}

.prose :where(.glass-card h3) {
  border: none;
  border-left: 2px solid var(--line-strong);
  background: none;
  border-radius: 0;
  padding: 0 0 0 0.65rem;
  margin: 1.25rem 0 0.5rem;
  color: var(--text);
}

.prose :where(.glass-card > ul) {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 0.35rem 1.25rem;
}

.prose :where(.glass-card ul ul) {
  display: block;
}

.prose :where(.glass-card ol) {
  margin: 0.6rem 0 0.3rem;
}

.prose :where(.glass-card li) {
  margin: 0.35rem 0;
}

/* Accent variants: keep a single accent, vary only the label hue. */
.prose :where(.glass-amber) { --glass-accent: var(--gold-bright); }
.prose :where(.glass-orange) { --glass-accent: var(--orange); }
.prose :where(.glass-green) { --glass-accent: var(--green); }
.prose :where(.glass-violet) { --glass-accent: #a98bc4; }
.prose :where(.glass-red),
.prose :where(.glass-boss) { --glass-accent: var(--red); }

.prose :where(.glass-boss) {
  border-color: var(--line);
  border-left-color: var(--red);
}

.prose :where(.glass-quest) {
  padding: 1.35rem 1.45rem 1.45rem;
}

.prose :where(.glass-quest ol > li) {
  margin: 0.7rem 0;
}

/* Cheat sheet grid */
.prose :where(.cheat-grid) {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  margin: 1.25rem 0 1.75rem;
}

.prose :where(.cheat-block) {
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface-2);
  padding: 1rem 1.1rem 1.15rem;
}

.prose :where(.cheat-block h2) {
  border: none;
  font-size: 1rem;
  margin: 0 0 0.5rem;
  padding: 0;
}

.prose :where(.cheat-block ol) {
  margin: 0;
  padding-left: 1.2rem;
}

.prose :where(.cheat-block li) {
  font-size: 0.88rem;
  line-height: 1.5;
  margin: 0.3rem 0;
}

.prose :where(.cheat-block ul) {
  margin: 0.25rem 0 0;
  padding-left: 1rem;
}

.prose :where(.cheat-block ul li) {
  font-size: 0.82rem;
  color: var(--muted);
}

.prose :where(.cheat-note) {
  font-size: 0.8rem;
  color: var(--muted);
  margin: 0.5rem 0 0;
}

.prose :where(.cheat-chip) {
  border: 1px solid var(--gold-border);
  border-radius: 6px;
  background: var(--gold-dim);
  color: var(--gold-bright);
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 650;
  letter-spacing: 0.04em;
  margin-left: 0.2rem;
  padding: 0.12rem 0.4rem;
  vertical-align: middle;
}

/* Relic + effect cards */
.prose :where(.relic-grid) {
  display: grid;
  gap: 1rem;
  margin-top: 1.25rem;
}

.prose :where(.relic-heading) {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--line);
  background: var(--surface-2);
  font-size: 1rem;
  font-weight: 650;
  margin: 0 0 0.7rem;
  padding: 0.4rem 0.7rem;
}

.prose :where(.relic-heading.grim) { border-color: var(--gold-border); color: var(--gold-bright); }
.prose :where(.relic-heading.sinister) { border-color: rgba(251,191,36,.4); color: #e8c56a; }
.prose :where(.relic-heading.wicked) { border-color: rgba(201,118,106,.45); color: #d9887c; }

.prose :where(.relic-cards) {
  display: grid;
  gap: 1rem;
}

.prose :where(.relic-card) {
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface-2);
  padding: 0.9rem 1rem 1rem;
}

.prose :where(.relic-card.grim) { border-left: 3px solid var(--gold); }
.prose :where(.relic-card.sinister) { border-left: 3px solid #e8c56a; }
.prose :where(.relic-card.wicked) { border-left: 3px solid #d9887c; }

.prose :where(.relic-title) {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  font-size: 0.98rem;
  font-weight: 650;
  margin-bottom: 0.45rem;
}

.prose :where(.mini-tag) {
  border: 1px solid var(--line-strong);
  border-radius: 6px;
  background: var(--surface-3);
  color: var(--muted);
  font-size: 0.66rem;
  font-weight: 650;
  letter-spacing: 0.05em;
  padding: 0.18rem 0.42rem;
}

.prose :where(.relic-card.grim .mini-tag) { border-color: var(--gold-border); color: var(--gold-bright); }
.prose :where(.relic-card.sinister .mini-tag) { border-color: rgba(251,191,36,.4); color: #e8c56a; }
.prose :where(.relic-card.wicked .mini-tag) { border-color: rgba(201,118,106,.45); color: #d9887c; }

.prose :where(.steps) {
  font-size: 0.86rem;
  line-height: 1.6;
  margin: 0;
  padding-left: 1.15rem;
}

.prose :where(.steps li) { margin: 0.25rem 0; }
.prose :where(.placeholder) { font-size: 0.8rem; margin: 0; color: var(--faint); }

.prose :where(.relic-chip) {
  border-radius: 6px;
  display: inline-block;
  font-size: 0.66rem;
  font-weight: 650;
  letter-spacing: 0.04em;
  padding: 0.15rem 0.45rem;
}

.prose :where(.relic-chip.grim) { background: var(--gold-dim); border: 1px solid var(--gold-border); color: var(--gold-bright); }
.prose :where(.relic-chip.sinister) { background: rgba(251,191,36,.1); border: 1px solid rgba(251,191,36,.4); color: #e8c56a; }
.prose :where(.relic-chip.wicked) { background: rgba(201,118,106,.12); border: 1px solid rgba(201,118,106,.45); color: #d9887c; }

.prose :where(.relic-tiers) { font-size: 0.86rem; margin: 0.7rem 0 0.5rem; padding-left: 1.3rem; }
.prose :where(.relic-tiers li) { margin: 0.3rem 0; }
.prose :where(.relic-note) { font-size: 0.78rem; margin: 0.25rem 0; color: var(--faint); }

.prose :where(.relic-ok) {
  border: 1px solid rgba(127,180,122,.4);
  border-radius: var(--radius-sm);
  background: rgba(127,180,122,.1);
  color: #c5e0c1;
  font-size: 0.78rem;
  font-weight: 650;
  padding: 0.4rem 0.65rem;
  margin: 0.45rem 0 0.55rem;
}

.prose :where(.relic-warn) {
  border: 1px solid rgba(201,118,106,.5);
  border-radius: var(--radius-sm);
  background: rgba(201,118,106,.1);
  color: #e6b3aa;
  font-size: 0.8rem;
  font-weight: 650;
  line-height: 1.5;
  padding: 0.5rem 0.7rem;
  margin: 0.45rem 0 0.55rem;
}

.prose :where(.relic-meta) { font-size: 0.82rem; color: var(--muted); line-height: 1.6; margin: 0.45rem 0 0; }
.prose :where(.relic-meta b) { color: var(--gold-bright); }
.prose :where(.relic-meta.dim) { color: var(--faint); }

/* Quest cheat-sheet blocks (used by Astra / Ashes) */
.prose :where(.quest-grid) {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  margin: 1.25rem 0 1.75rem;
}

.prose :where(.quest-block) {
  border: 1px solid var(--line);
  border-left: 3px solid var(--gold);
  border-radius: var(--radius);
  background: var(--surface-2);
  padding: 1rem 1.1rem 1.15rem;
}

.prose :where(.quest-block.phase1) { border-left-color: var(--gold); }
.prose :where(.quest-block.phase2) { border-left-color: var(--orange); }
.prose :where(.quest-block.phase3) { border-left-color: var(--gold-bright); }
.prose :where(.quest-block.phase4) { border-left-color: var(--red); }

.prose :where(.quest-block h2) {
  border: none;
  margin: 0 0 0.55rem;
  padding: 0;
  font-size: 1rem;
  color: var(--text);
}

.prose :where(.quest-block ol) {
  margin: 0;
  padding-left: 1.2rem;
}

.prose :where(.quest-block li) {
  font-size: 0.87rem;
  line-height: 1.55;
  margin: 0.3rem 0;
}

.prose :where(.relic-order) { display: inline-flex; gap: 0.35rem; flex-wrap: wrap; }
.prose :where(.relic-order b) {
  border: 1px solid var(--gold-border);
  border-radius: 6px;
  background: var(--gold-dim);
  color: #f0d9a8;
  font-size: 0.82rem;
  padding: 0.15rem 0.5rem;
}

.prose :where(.relic-trial) { margin: 0.45rem 0 0 1.3rem; padding: 0; }
.prose :where(.relic-trial li) { font-size: 0.8rem; margin: 0.25rem 0; color: var(--muted); }

/* Boss + perk cards */
.prose :where(.boss-phases) { display: grid; gap: 1rem; margin: 0.9rem 0 1.25rem; }
.prose :where(.boss-card) {
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface-2);
  padding: 0.85rem 1rem 1rem;
}

.prose :where(.boss-card.phase1) { border-left: 3px solid var(--gold); }
.prose :where(.boss-card.phase2) { border-left: 3px solid #e8c56a; }
.prose :where(.boss-card.phase3) { border-left: 3px solid var(--red); }

.prose :where(.boss-title) { font-size: 0.95rem; font-weight: 650; letter-spacing: 0.02em; margin: 0 0 0.45rem; }
.prose :where(.boss-points) { font-size: 0.82rem; line-height: 1.55; margin: 0; padding-left: 1.15rem; }
.prose :where(.boss-points li) { margin: 0.25rem 0; }
.prose :where(.boss-tip) { font-size: 0.72rem; font-weight: 650; letter-spacing: 0.04em; margin: 0.5rem 0 0; color: var(--muted); }

.prose :where(.mixologist-grid) { display: grid; gap: 1rem; margin: 0.9rem 0 1.2rem; }
.prose :where(.perk-card) {
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface-2);
  padding: 0.8rem 0.9rem 0.9rem;
}

.prose :where(.perk-card.quick) { border-left: 3px solid #7d9fc4; }
.prose :where(.perk-card.stamin) { border-left: 3px solid #e8c56a; }
.prose :where(.perk-card.speed) { border-left: 3px solid var(--green); }
.prose :where(.perk-card.jugger) { border-left: 3px solid var(--red); }

.prose :where(.perk-title) { display: inline-block; border-radius: 6px; font-size: 0.92rem; font-weight: 650; letter-spacing: 0.02em; margin: 0 0 0.4rem; padding: 0.3rem 0.55rem; }
.prose :where(.perk-card.quick .perk-title) { background: rgba(125,159,196,.12); border: 1px solid rgba(125,159,196,.4); color: #a9c4e0; }
.prose :where(.perk-card.stamin .perk-title) { background: var(--gold-dim); border: 1px solid var(--gold-border); color: var(--gold-bright); }
.prose :where(.perk-card.speed .perk-title) { background: rgba(127,180,122,.12); border: 1px solid rgba(127,180,122,.4); color: #b7d9b3; }
.prose :where(.perk-card.jugger .perk-title) { background: rgba(201,118,106,.12); border: 1px solid rgba(201,118,106,.45); color: #e0a99f; }

.prose :where(.perk-ingredients) { font-size: 0.8rem; line-height: 1.5; margin: 0 0 0.45rem; padding-left: 1.15rem; }
.prose :where(.perk-ingredients li) { margin: 0.2rem 0; }
.prose :where(.perk-action) { font-size: 0.76rem; font-weight: 650; letter-spacing: 0.04em; margin: 0.25rem 0 0.3rem; color: var(--muted); }
.prose :where(.perk-tip) { font-size: 0.68rem; letter-spacing: 0.04em; color: var(--faint); }

/* Evidence cards (murder mystery) */
.prose :where(.evidence-card) {
  border: 1px solid var(--line);
  border-radius: var(--radius);
  margin: 1.25rem 0;
  padding: 0.95rem 1.1rem 1.15rem;
  background: var(--surface-2);
}

.prose :where(.evidence-card h3) {
  border: none;
  display: flex;
  align-items: center;
  gap: 0.55rem;
  font-size: 1.08rem;
  margin: 0 0 0.55rem;
  padding: 0;
  flex-wrap: wrap;
}

.prose :where(.evidence-card h3)::before { content: none; }

.prose :where(.evidence-card h3 .ev-chip) {
  border-radius: 6px;
  border: 1px solid var(--line-strong);
  background: var(--surface-3);
  font-size: 0.7rem;
  font-weight: 650;
  letter-spacing: 0.06em;
  padding: 0.2rem 0.5rem;
  white-space: nowrap;
}

.prose :where(.evidence-card.ev-suspect) { border-left: 3px solid var(--gold); }
.prose :where(.evidence-card.ev-accomplice) { border-left: 3px solid var(--orange); }
.prose :where(.evidence-card.ev-poison) { border-left: 3px solid var(--green); }
.prose :where(.evidence-card.ev-location) { border-left: 3px solid #a98bc4; }
.prose :where(.evidence-card.ev-motive) { border-left: 3px solid var(--red); }

.prose :where(.evidence-card ul, .evidence-card ol) { margin: 0.45rem 0 0.25rem; }
.prose :where(.evidence-card > p) { margin: 0.5rem 0; }
.prose :where(.evidence-sub) {
  border-left: 3px solid var(--line-strong);
  border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
  margin: 0.8rem 0;
  padding: 0.5rem 0.75rem 0.6rem;
  background: var(--surface-3);
}

.prose :where(.evidence-sub .ev-tag) { display: inline-block; color: var(--gold-bright); font-size: 0.88rem; font-weight: 650; letter-spacing: 0.03em; margin: 0 0 0.35rem; }
.prose :where(.evidence-sub ol) { margin: 0.2rem 0 0; }

/* Foldable sections */
.prose :where(details.glass-fold) {
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface-2);
  margin: 0.8rem 0 1rem;
  overflow: hidden;
}

.prose :where(details.glass-fold > summary) {
  list-style: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.7rem 0.9rem;
  font-weight: 650;
  color: var(--gold-bright);
  font-size: 0.9rem;
  user-select: none;
}

.prose :where(details.glass-fold > summary::-webkit-details-marker) { display: none; }
.prose :where(details.glass-fold > summary:hover) { background: var(--surface-3); }
.prose :where(details.glass-fold .fold-note) { margin-left: auto; font-size: 0.7rem; color: var(--faint); font-weight: 600; }
.prose :where(details.glass-fold .fold-arrow) { color: var(--gold); font-size: 0.8rem; transition: transform 0.2s; }
.prose :where(details.glass-fold[open] .fold-arrow) { transform: rotate(90deg); }
.prose :where(details.glass-fold ol) { margin: 0.2rem 0; padding: 0.2rem 1.4rem 1rem 2.2rem; }
.prose :where(details.glass-fold li) { margin: 0.3rem 0; }

/* Collapsible card headers */
.prose :where(.g-toggle) { display: flex; align-items: center; gap: 0.55rem; flex-wrap: wrap; cursor: pointer; flex: 1; min-width: 0; width: 100%; }
.prose :where(.g-cb) { position: absolute; opacity: 0; pointer-events: none; width: 0; height: 0; }
.prose :where(.g-title) { display: contents; }

.prose :where(.g-chev) {
  margin-left: auto;
  color: var(--gold);
  font-size: 0.75rem;
  transition: transform 0.2s;
  flex: none;
  opacity: 0.8;
}

.prose :where(.g-chev)::after { content: "\25BE"; }
.prose :where(.g-cb:checked ~ .g-chev)::after { content: "\25B8"; }

.prose :where(.glass-card:has(> h2 .g-cb:checked) > *:not(h2),
.evidence-card:has(> h3 .g-cb:checked) > *:not(h3)) { display: none; }

/* Shared helper blocks */
.prose :where(.helper-row) { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); margin: 1.25rem 0 1.75rem; }

.prose :where(.book-helper),
.prose :where(.planet-helper) {
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface-2);
  padding: 1.15rem 1.25rem 1.25rem;
  margin: 1.25rem 0 1.5rem;
}

.prose :where(.book-helper h3),
.prose :where(.planet-helper h3) { color: var(--text); font-size: 1.05rem; margin: 0 0 0.4rem; }
.prose :where(.book-helper p),
.prose :where(.planet-helper p) { color: var(--muted); margin: 0 0 0.75rem; }

.prose :where(.book-grid) { display: grid; gap: 0.85rem; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); margin-bottom: 0.6rem; }
.prose :where(.book-grid div) { background: var(--surface-3); border: 1px solid var(--line); border-radius: var(--radius-sm); padding: 0.75rem 0.85rem; }
.prose :where(.book-header) { color: var(--text); font-weight: 650; margin-bottom: 0.4rem; }
.prose :where(.book-grid label) { display: flex; align-items: center; gap: 0.5rem; color: var(--text); font-size: 0.95rem; margin: 0.3rem 0; }

.prose :where(.bust-output, #bust-output) {
  background: var(--surface-3);
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  color: var(--gold-bright);
  padding: 0.75rem 0.85rem;
}

.prose :where(.planet-list) { display: grid; gap: 0.6rem; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); }
.prose :where(.planet-list button) {
  width: 100%;
  text-align: left;
  background: var(--surface-3);
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  color: var(--text);
  cursor: pointer;
  padding: 0.6rem 0.7rem;
  transition: border-color 0.14s ease, background-color 0.14s ease;
}

.prose :where(.planet-list button:hover) { border-color: var(--gold-border); background: var(--surface-2); }
.prose :where(.planet-output) { background: var(--surface-3); border: 1px solid var(--line); border-radius: var(--radius-sm); color: var(--text); font-weight: 650; letter-spacing: 0.08em; margin-top: 0.7rem; padding: 0.7rem 0.8rem; }
.prose :where(.planet-actions) { display: flex; gap: 0.5rem; margin-top: 0.6rem; }
.prose :where(.planet-actions button) {
  flex: 1;
  background: var(--surface-3);
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  color: var(--text);
  cursor: pointer;
  padding: 0.5rem 0.65rem;
  transition: border-color 0.14s ease, background-color 0.14s ease;
}

.prose :where(.planet-actions button:hover) { border-color: var(--gold-border); background: var(--surface-2); }

/* Pigpen helper */
.prose :where(.pigpen-helper .helper-card) {
  background: var(--surface-2);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  margin-top: 0.9rem;
  padding: 0.9rem 1.1rem;
}

.prose :where(.pigpen-helper .helper-header) { color: var(--text); font-size: 0.98rem; font-weight: 650; margin-bottom: 0.6rem; }
.prose :where(.pigpen-helper .helper-options) { display: grid; gap: 0.55rem; grid-template-columns: repeat(2, minmax(0, 1fr)); }
.prose :where(.pigpen-helper .helper-option) { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; background: var(--surface-3); border: 1px solid var(--line); border-radius: var(--radius-sm); color: var(--text); padding: 0.55rem 0.65rem; }
.prose :where(.pigpen-helper .helper-option:hover) { border-color: var(--line-strong); }
.prose :where(.pigpen-helper .helper-option.active) { border-color: var(--gold); background: var(--gold-dim); }
.prose :where(.pigpen-helper .helper-results) { margin-top: 0.6rem; }
.prose :where(.pigpen-helper .helper-numbers) { display: none; background: var(--surface-3); border: 1px solid var(--line); border-radius: var(--radius-sm); padding: 0.45rem 0.55rem; }
.prose :where(.pigpen-helper .helper-numbers.active) { display: block; }
.prose :where(.pigpen-helper .helper-note) { color: var(--muted); font-size: 0.85rem; margin-top: 0.55rem; }
.prose :where(.pigpen-helper .helper-label) { font-weight: 650; }
.prose :where(.pigpen) { font-family: PigpenCipher, ui-sans-serif, system-ui; letter-spacing: 0.06em; }

/* Rex Infernus tabs + quote picker (flat segmented controls) */
.prose :where(.rex-tools) { display: flex; flex-wrap: wrap; align-items: center; gap: 0.6rem; margin: 1rem 0 1.25rem; border: 1px solid var(--line); border-left: 3px solid var(--gold); background: var(--surface-2); border-radius: var(--radius-sm); padding: 0.7rem 0.85rem; }
.prose :where(.rex-tools-label) { color: var(--muted); font-size: 0.85rem; }
.prose :where(.rex-tool-link) {
  display: inline-flex;
  padding: 0.45rem 0.7rem;
  border: 1px solid var(--gold-border);
  border-radius: var(--radius-sm);
  color: var(--gold-bright) !important;
  text-decoration: none !important;
  background: var(--gold-dim);
  font-weight: 650;
  font-size: 0.82rem;
}

.prose :where(.rex-tool-link:hover) { background: rgba(212,162,74,.22); }

.prose :where(.rex-tabs) { display: flex; gap: 0.4rem; flex-wrap: wrap; margin: 0.9rem 0 0.25rem; }
.prose :where(.rex-tabs h3) { border: none !important; background: none !important; padding: 0 !important; margin: 0 !important; font-size: 1rem; }
.prose :where(.rex-tab) { display: inline-block; padding: 0.5rem 0.9rem; border: 1px solid var(--line); border-radius: var(--radius-sm); font-size: 0.88rem; font-weight: 650; color: var(--muted); cursor: pointer; background: var(--surface-2); }
.prose :where(.rex-panel) { display: none; border: 1px solid var(--line); border-radius: var(--radius-sm); padding: 0.2rem 0.85rem 0.65rem; margin-top: 0.6rem; background: var(--surface-2); }

.prose :deep(#rextab-d:checked ~ #rexp-d),
.prose :deep(#rextab-n:checked ~ #rexp-n),
.prose :deep(#rextab-c:checked ~ #rexp-c),
.prose :deep(#rextab-v:checked ~ #rexp-v) { display: block; }

.prose :deep(#rextab-d:checked ~ .rex-tabs label[for="rextab-d"]),
.prose :deep(#rextab-n:checked ~ .rex-tabs label[for="rextab-n"]),
.prose :deep(#rextab-c:checked ~ .rex-tabs label[for="rextab-c"]),
.prose :deep(#rextab-v:checked ~ .rex-tabs label[for="rextab-v"]) { background: var(--gold); color: var(--on-gold); border-color: var(--gold); }

.prose :where(.rex-phase) { border-left: 3px solid var(--gold); background: var(--surface-3); border-radius: var(--radius-sm); padding: 0.6rem 0.85rem 0.65rem; margin: 0.8rem 0; }
.prose :where(.rex-phase-head) { color: var(--gold-bright); font-weight: 700; font-size: 0.78rem; letter-spacing: 0.06em; text-transform: uppercase; margin: 0 0 0.4rem; }
.prose :where(.rex-phase ol) { margin: 0.2rem 0 0.1rem; }
.prose :where(.rex-ph-note) { font-size: 0.82rem; color: var(--muted); margin: 0.25rem 0 0.4rem; }

.prose :where(.rex-qsolver) { border: 1px solid var(--line); border-left: 3px solid var(--gold); background: var(--surface-2); border-radius: var(--radius-sm); padding: 0.7rem 0.85rem; margin: 0.6rem 0 0.8rem; }
.prose :where(.rex-q-tabs) { display: flex; gap: 0.4rem; flex-wrap: wrap; margin-bottom: 0.6rem; }
.prose :where(.rex-q-tabs label) { padding: 0.35rem 0.75rem; border: 1px solid var(--line); border-radius: var(--radius-sm); font-weight: 650; color: var(--muted); cursor: pointer; background: var(--surface-3); font-size: 0.84rem; }
.prose :where(.rex-q-res) { display: none; }

.prose :deep(#rexq-1:checked ~ #rexq-r1),
.prose :deep(#rexq-2:checked ~ #rexq-r2),
.prose :deep(#rexq-3:checked ~ #rexq-r3),
.prose :deep(#rexq-4:checked ~ #rexq-r4) { display: block; }

.prose :deep(#rexq-1:checked ~ .rex-q-tabs label[for="rexq-1"]),
.prose :deep(#rexq-2:checked ~ .rex-q-tabs label[for="rexq-2"]),
.prose :deep(#rexq-3:checked ~ .rex-q-tabs label[for="rexq-3"]),
.prose :deep(#rexq-4:checked ~ .rex-q-tabs label[for="rexq-4"]) { background: var(--gold); color: var(--on-gold); border-color: var(--gold); }

.prose :where(.rex-q-quote) { font-style: italic; color: var(--text); margin: 0.1rem 0 0.55rem; font-size: 0.92rem; }
.prose :where(.rex-q-chips) { display: flex; gap: 0.45rem; flex-wrap: wrap; }
.prose :where(.rex-q-chip) { padding: 0.32rem 0.6rem; border: 1px solid var(--gold-border); border-radius: var(--radius-sm); color: var(--gold-bright); background: var(--gold-dim); font-weight: 650; font-size: 0.8rem; }
.prose :where(.rex-q-chip.zero) { opacity: 0.5; border-color: var(--line); color: var(--faint); }

/* ----------------------------------------------------------- Responsive --- */

@media (max-width: 1023px) {
  .guide-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .guide-aside {
    display: none;
  }
}

@media (max-width: 640px) {
  .guide-page {
    padding: 1.1rem 0.85rem 3rem;
  }

  .guide-surface {
    padding: 1.35rem 1.15rem 2rem;
  }

  .guide-header {
    gap: 0.75rem;
  }

  .toc-link.lvl-2,
  .toc-link.lvl-3 {
    padding-left: 0.9rem;
  }
}
</style>

<style scoped>
.guide-toolbar { display:flex; align-items:center; flex-wrap:wrap; gap:.6rem; position:sticky; top:0; z-index:15; background:var(--surface); padding:.75rem 0; border-bottom:1px solid var(--line); }
.guide-branch{margin:1rem 0}.guide-branch label{display:flex;gap:.6rem;align-items:center;flex-wrap:wrap}.guide-branch select{min-height:44px;padding:.65rem;border:1px solid var(--line);border-radius:6px;background:var(--surface-2);color:var(--text)}.guide-branch p{font-size:.9rem;line-height:1.6;margin:.6rem 0}.guide-branch select:focus-visible{outline:2px solid var(--gold);outline-offset:3px}
.reading-switch { display:flex; gap:.3rem; }
.guide-grid.showing-map { grid-template-columns:minmax(0,1fr); }
.guide-map-view { margin-top:.85rem; scroll-margin-top:5.5rem; outline:none; }
.guide-surface :deep([id^="guide-step-"]), .guide-surface :deep([data-guide-step]) { scroll-margin-top:6rem; }
/* The landing glow holds, then fades back to the element's own look. */
.guide-surface :deep(.guide-landed) { border-radius:var(--radius-sm); animation:guide-landed 2.6s ease-out; }
@keyframes guide-landed {
  0%, 45% { background-color:var(--gold-dim); background-color:color-mix(in srgb, var(--gold) 18%, transparent); box-shadow:0 0 0 2px var(--gold); }
}
@media(prefers-reduced-motion:reduce) { .guide-surface :deep(.guide-landed) { animation:none; background-color:var(--gold-dim); background-color:color-mix(in srgb, var(--gold) 18%, transparent); box-shadow:0 0 0 2px var(--gold); } }
@media(max-width:600px) { .guide-surface :deep([id^="guide-step-"]), .guide-surface :deep([data-guide-step]), .guide-map-view { scroll-margin-top:9rem; } }
.guide-map-loading { min-height:25rem; display:flex; flex-wrap:wrap; justify-content:center; align-content:center; gap:.7rem; border:1px solid var(--line); border-radius:var(--radius); background:var(--surface-2); }
.guide-map-loading p { width:100%; text-align:center; }
.guide-shortcuts { display:flex; flex-wrap:wrap; gap:.2rem; margin:.5rem 0 1.4rem; }
.mobile-sections, .mobile-contents { display:none; }
.map-tools { margin-top:2.5rem; border-top:1px solid var(--line); padding:1.5rem 0; scroll-margin-top:6rem; }
.map-tools h2 { font-size:1.25rem; margin:.5rem 0 1rem; }
.map-tools > div { display:flex; gap:.6rem; flex-wrap:wrap; }
.saved-note { flex:none; font-size:.72rem; color:var(--faint); padding-top:.7rem; margin:0; }
.toc-head { flex:none; }
.toc { overflow:hidden; }
@media(max-width:1023px) {
  .mobile-sections { display:inline-flex; }
  .mobile-contents { display:flex; flex-direction:column; height:55vh; height:55dvh; overflow:hidden; border:1px solid var(--line); padding:.8rem; background:var(--surface); position:sticky; top:116px; z-index:14; border-radius:var(--radius); }
  .guide-toolbar > .subtle { margin-left:auto; font-size:.75rem; }
}
@media(max-width:600px) { .guide-surface { padding:1rem; } .guide-toolbar { gap:.3rem; } .guide-toolbar .companion-button { padding:.5rem .6rem; font-size:.8rem; } .guide-grid { gap:0; } }
</style>
