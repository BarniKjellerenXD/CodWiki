<script setup lang="ts">
import { ArrowLeft, ArrowLeftRight, ArrowRight, Check, ChevronLeft, ChevronRight, ChevronDown, CircleHelp, ExternalLink, Layers, Link2, Map as MapIcon, Navigation, Route, Search, Ship, SlidersHorizontal, Tags, X } from '@lucide/vue'
import type { MapLocation, MapDataset, MapLayer, FloorRun, MapFilter } from '~/types/map'
import { groups, labelFor, searchPlan, type WalkStep, type Turn } from '~/utils/bo4Display'
import { exitsFrom, routeStops, optionalTravel } from '~/utils/bo4Routes.mjs'
import Bo4Plan from './Bo4Plan.vue'
import Bo4Symbol from './Bo4Symbol.vue'
import MapShipCutaway from './MapShipCutaway.vue'
import '~/assets/css/bo4-map.css'

const props=defineProps<{ data:MapDataset; targetId:string; active:boolean; canReturn?:boolean; completed:string[] }>()
const emit=defineEmits<{select:[target:string];mark:[id:string];back:[];guide:[anchor:string];ready:[]}>()
const {data}=props
const plan=data.floorplan!
const root=ref<HTMLElement>(), board=ref<InstanceType<typeof Bo4Plan>>(), search=ref<HTMLInputElement>(), panel=ref<HTMLElement>()
const roomList=data.locations.filter(l=>l.shape)
const rooms=new Map(roomList.map(r=>[r.room!,r]))
const byId=new Map(data.locations.map(l=>[l.id,l]))
const byFloor=new Map(data.layers.map(l=>[l.id,l]))
const items=data.locations.filter(l=>!l.shape)
const exits=(loc:MapLocation):Turn[]=>exitsFrom(plan.links,loc.room!)
const layerId=ref(data.defaultLayer)
const layer=computed(()=>byFloor.get(layerId.value)!)
const layerName=(loc:MapLocation)=>byFloor.get(loc.layerId)?.label || ''
const name=(l:MapLocation)=>l.short||l.label
const roomCaption=(l:MapLocation)=>data.cutaway && l.shape ? name(l) : l.label
const activeKey=ref('')
const target=computed(()=>data.targets.find(t=>t.id===activeKey.value))
const selected=computed(()=>byId.get(activeKey.value))
const selectedRoom=computed(()=>rooms.get(selected.value?.room||''))
const groupList=computed(()=>target.value?.locationIds.map(k=>byId.get(k)!)||[])
const cluster=shallowRef<MapLocation[]>([])
const sets=data.filterGroups?.find(g=>g.id==='sets')?.filters || []
const pinSet=shallowRef<MapFilter>()
const checked=computed(()=>new Set(props.completed.filter(id=>id.startsWith('check-pin-')).map(id=>id.slice(10))))
const hideChecked=ref(false)
const checkedTotal=computed(()=>pinSet.value?pinSet.value.locationIds.filter(id=>checked.value.has(id)).length:checked.value.size)
const query=ref(''), quick=ref('overview'), custom=ref<string[]>([]), status=ref(''), activity=ref('')
const expanded=ref(false), filters=ref(false), labelsOn=ref(true), showExits=ref(true), side=ref(false)
const mode=ref<'explore'|'route'>('explore')
const counts=new Map<string,number>()
for (const l of items) counts.set(l.typeId!,1+(counts.get(l.typeId!)||0))
const available=groups.map(g=>{
  const types=g.types.filter(t=>counts.has(t))
  return {...g,types,total:types.reduce((n,t)=>n+counts.get(t)!,0)}
}).filter(g=>g.total>0)
const types=[...counts.keys()]
const overviewTypes=types.filter(t=>items.some(l=>l.typeId===t && l.overview))
const enabled=computed(()=>quick.value==='overview'?overviewTypes:quick.value==='custom'?custom.value:available.find(g=>g.id===quick.value)?.types||[])
const results=computed(()=>searchPlan(data.locations,query.value,rooms))
const shown=computed(()=>query.value.trim()?results.value:items.filter(l=>{
  if (hideChecked.value && checked.value.has(l.id)) return false
  if (pinSet.value && !pinSet.value.locationIds.includes(l.id)) return false
  if (status.value && l.availability!==status.value) return false
  if (activity.value && !l.activityIds?.includes(activity.value)) return false
  return quick.value==='overview'?l.overview:enabled.value.includes(l.typeId!)
}))
const floorHits=(l:MapLayer)=>{
  const spots=highlights.value.length?highlights.value:quick.value!=='overview'?shown.value:[]
  return spots.filter(p=>p.layerId===l.id).length
}
const isLanding=(l:MapLocation)=>!!l.linkId
const roomItems=computed(()=>items.filter(l=>l.room===selectedRoom.value?.room && !isLanding(l)))
const neighbors=computed(()=>{
  if(!selected.value) return []
  const all=exits(selected.value)
  return selected.value.linkId ? all.filter(t=>t.edge.id===selected.value!.linkId || t.edge.alternateOf===selected.value!.linkId) : all
})
const selectedGuide=computed(()=>target.value?.guideAnchor || data.targets.find(t=>t.guideAnchor && t.locationIds.includes(activeKey.value))?.guideAnchor)
const isLink=(s?:string)=>!!s?.startsWith('https://')
function sourceName(s:string) {
  if(!s.includes('youtube.com')) return 'Reference'
  const t=Number(s.match(/[?&]t=(\d+)/)?.[1]||0)
  return `Video ${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`
}

const start=ref('area-'+plan.start), finish=ref(''), preset=shallowRef<FloorRun>()
const fast=ref(false), gates=ref(false), amplified=ref(false), step=ref(0)
const machinery=ref(false), cargo=ref(false)
const hasAmplifier=plan.links.some(e=>e.when)
const hasGates=plan.links.some(e=>!!e.gate && !!e.requires && !e.essential)
const hasTravel=plan.links.some(e=>optionalTravel(e) && !e.essential)
const requested=computed(()=>preset.value?.stops||[start.value,finish.value])
const leavesEncounter=computed(()=>{
  const from=byId.get(start.value)?.layerId
  const to=byId.get(finish.value)?.layerId
  return from && byFloor.get(from)?.encounter && to!==from
})
const steps=computed<WalkStep[]>(()=>mode.value==='route' && finish.value ? routeStops(data,requested.value,{...preset.value,fast:fast.value,gates:gates.value,amplified:amplified.value,machinery:machinery.value,cargo:cargo.value})||[] : [])
const current=computed(()=>steps.value[step.value])
const nextStep=computed(()=>steps.value[step.value+1])
const stepLocation=computed(()=>current.value?.stop||current.value?.room)
const instruction=(t:Turn)=>t.reverse && t.edge.reverseNote ? t.edge.reverseNote : t.edge.note
const travelCost=computed(()=>steps.value.reduce((n,s)=>n+(s.turn?.edge.cost||0),0))
const highlights=computed(()=>{
  if(steps.value.length) return steps.value.map(s=>s.stop||s.room)
  if(cluster.value.length) return cluster.value
  if(selected.value) return [selected.value]
  if(target.value) return groupList.value
  if(query.value.trim()) return results.value
  return []
})
const visible=computed(()=>{
  const at=layerId.value
  const pins=(steps.value.length ? [] : shown.value).filter(l=>l.layerId===at && !l.shape)
  const extra=highlights.value.filter(l=>l.layerId===at && !l.shape)
  const local=selectedRoom.value && !steps.value.length && !data.cutaway && showExits.value
    ?items.filter(l=>l.room===selectedRoom.value!.room && isLanding(l)): []
  return [...new Set([...extra,...pins,...local])]
})
const list=computed(()=>{
  if(cluster.value.length) return cluster.value
  if(target.value) return groupList.value
  if(query.value.trim()) return results.value
  if(quick.value==='overview') return roomList.filter(r=>r.layerId===layerId.value)
  return shown.value
})
const listTitle=computed(()=>{
  if(cluster.value.length) return 'Nearby pins'
  if(target.value) return 'Guide locations'
  if(query.value.trim()) return 'All floors'
  return pinSet.value?.label || (quick.value==='overview'?'Rooms on this floor':'Matching pins')
})
const sortedRooms=roomList.slice().sort((a,b)=>a.label.localeCompare(b.label))
const sortedPins=items.filter(l=>!l.linkId).sort((a,b)=>a.label.localeCompare(b.label))
const sortedCrossings=items.filter(isLanding).sort((a,b)=>a.label.localeCompare(b.label))
const copied=ref('')
const focused=computed(()=>!!(selected.value || target.value || cluster.value.length || current.value))
const picker=computed(()=>!!query.value.trim() || (mode.value==='route' && !current.value))
const workspace=ref<HTMLElement>()
const profile=ref<InstanceType<typeof MapShipCutaway>>()
const preferPanel=()=>window.matchMedia('(max-width:940px)').matches
function revealMap() {
  if(!props.active || side.value || !preferPanel()) return
  if (search.value===document.activeElement) search.value?.blur()
  nextTick(()=>workspace.value?.scrollIntoView({block:'start',behavior:'instant'}))
}
function scrollFloor() {
  const btn=root.value?.querySelector<HTMLButtonElement>('.bf-floors [aria-pressed="true"]')
  if(btn?.parentElement) {
    const el=btn.parentElement
    const frame=el.getBoundingClientRect(), box=btn.getBoundingClientRect()
    if(box.left<frame.left || box.right>frame.right) el.scrollLeft+=box.left-frame.left-(frame.width-box.width)/2
  }
}
watch(layerId,()=>nextTick(scrollFloor))

function resetPanel() {
  nextTick(()=>{ if(panel.value) panel.value.scrollTop=0 })
}
function resetTarget() {
  cluster.value=[]
  copied.value=''
  if(activeKey.value) {
    activeKey.value=''
    emit('select','')
  }
}
function clearChoice() {
  resetTarget()
  mode.value='explore'
  resetPanel()
}
function browse(id:string) {
  clearChoice()
  pinSet.value=undefined
  side.value=false
  filters.value=false
  query.value=''
  status.value=''
  activity.value=''
  quick.value=(id===quick.value?'overview':id)
  if(quick.value!=='overview' && !shown.value.some(p=>p.layerId===layerId.value) && shown.value.length) layerId.value=shown.value[0]!.layerId
  nextTick(()=>board.value?.overview())
}
function changeFilters(ids:string[],set?:MapFilter) {
  clearChoice()
  pinSet.value=set
  query.value=''
  custom.value=ids
  quick.value='custom'
}
function applyFilters() {
  filters.value=false
  if(quick.value!=='custom' || !shown.value.length || selected.value || mode.value==='route' || target.value || query.value) return
  const first=shown.value.find(p=>p.layerId===layerId.value) || shown.value[0]!
  layerId.value=first.layerId
  nextTick(()=>{
    board.value?.fit()
    if(shown.value.filter(p=>p.layerId===first.layerId).length===1) board.value?.reveal(first,false)
  })
}
function chooseSet(set:MapFilter) {
  if(pinSet.value===set) { browse('overview'); return }
  const ids=[...new Set(set.locationIds.map(id=>byId.get(id)!.typeId!))]
  changeFilters(ids,set)
  side.value=false
  status.value=''
  activity.value=''
  applyFilters()
  revealMap()
}
function only(t:string) {
  changeFilters([t])
  status.value=''
  activity.value=''
  applyFilters()
  revealMap()
}
function toggleGroup(members:string[]) {
  const set=new Set(enabled.value)
  const all=members.every(t=>set.has(t))
  for(const t of members) { if(all) set.delete(t); else set.add(t) }
  changeFilters([...set])
}
function toggleType(t:string) {
  const values=new Set(enabled.value)
  if(values.has(t)) values.delete(t)
  else values.add(t)
  changeFilters([...values])
}
function showLayer(l:MapLayer) {
  side.value=false
  if((selected.value && selected.value.layerId!==l.id) || cluster.value.length) resetTarget()
  layerId.value=l.id
  nextTick(()=>board.value?.overview())
  resetPanel()
}
async function present(key:string) {
  mode.value='explore'
  cluster.value=[]
  side.value=false
  filters.value=false
  copied.value=''
  activeKey.value=key
  query.value=''
  const first=selected.value || groupList.value[0]
  if(!first) return
  layerId.value=first.layerId
  await nextTick()
  if (selected.value || groupList.value.length===1) board.value?.reveal(first,!first.shape)
  else board.value?.overview()
  resetPanel()
}
function choose(l:MapLocation) {
  present(l.id)
  emit('select',l.id)
  revealMap()
}
function chooseFromBoard(l:MapLocation) {
  if(mode.value==='route' && !finish.value) {
    finish.value=l.id
    newEndpoint()
    return
  }
  if(steps.value.length) {
    const numbers=steps.value.map((s,i)=>[s,i] as const).filter(([s])=>s.stop?.id===l.id || (l.shape && s.room.id===l.id)).map(([,i])=>i)
    if(numbers.length) {
      goToStep(numbers.find(i=>i>step.value)??numbers[0]!)
      return
    }
  }
  choose(l)
}
function showCluster(pins:MapLocation[]) {
  clearChoice()
  cluster.value=pins
  revealMap()
}
function searchAll() {
  clearChoice()
  filters.value=false
  if(!side.value && results.value.length && !results.value.some(r=>r.layerId===layerId.value)) layerId.value=results.value[0]!.layerId
  nextTick(()=>board.value?.overview())
}
function goToLanding(footprint:string) {
  const found=roomList.find(l=>l.footprintIds?.includes(footprint))
  const focus=stepLocation.value || selected.value
  if(focus?.footprintIds?.includes(footprint)) {
    side.value=false
    if(current.value) goToStep(step.value)
    else nextTick(()=>board.value?.reveal(focus,!focus.shape))
    revealMap()
  } else if(found) choose(found)
}
function overhead() {
  if(!side.value) return
  const selectedLevel=profile.value?.selectedLevel
  if(profile.value?.selectedFootprint && !query.value && !target.value && !current.value) {
    goToLanding(profile.value.selectedFootprint)
    return
  }
  side.value=false
  if(current.value) goToStep(step.value)
  else if(selectedLevel && !target.value && !query.value) showLayer(byFloor.get(selectedLevel)!)
}
function goToStep(i:number) {
  step.value=Math.max(0,Math.min(steps.value.length-1,i))
  const l=stepLocation.value
  if(l) {
    layerId.value=l.layerId
    nextTick(()=>{
      board.value?.frameTurn()
      const active=panel.value?.querySelector<HTMLElement>('[aria-current=step]')
      if (step.value>0 && !preferPanel() && panel.value && active) {
        const frame=panel.value.getBoundingClientRect(), box=active.getBoundingClientRect()
        if(box.top<frame.top || box.bottom>frame.bottom) panel.value.scrollTop+=box.top-frame.top-90
      }
    })
  }
}
function follow(p?:FloorRun,from?:MapLocation,to?:MapLocation) {
  resetTarget()
  query.value=''
  filters.value=false
  side.value=false
  preset.value=p
  start.value=p?.stops[0]||from?.id||'area-'+plan.start
  finish.value=p?.stops.at(-1)||to?.id||''
  if(p) {fast.value=!!p.fast; gates.value=false}
  if(hasAmplifier) amplified.value=!!p?.amplified || to?.layerId==='lake' || from?.layerId==='lake'
  mode.value='route'
  step.value=0
  resetPanel()
  goToStep(0)
  revealMap()
}
function reverse() {
  const value=start.value
  start.value=finish.value
  finish.value=value
  preset.value=undefined
  goToStep(0)
}
function newEndpoint() {
  preset.value=undefined
  if(hasAmplifier && [start.value,finish.value].some(id=>byId.get(id)?.layerId==='lake')) amplified.value=true
  goToStep(0)
  if(current.value) revealMap()
}
async function copyLink() {
  try {
    await navigator.clipboard.writeText(location.origin+location.pathname+location.search+'#map:'+activeKey.value)
    copied.value='Copied'
  } catch { copied.value='Use address bar' }
}
function toGuide(anchor?:string) {
  expanded.value=false
  if(anchor) emit('guide',anchor)
  else emit('back')
}
function hotkeys(e:KeyboardEvent) {
  if(!props.active || !root.value || e.isComposing || e.defaultPrevented) return
  if(document.querySelector('dialog[open], [aria-modal="true"]:not(.bf)')) return
  if(expanded.value && e.key==='Tab') {
    const focusable=[...root.value.querySelectorAll<HTMLElement>('button:not([disabled]),select,input,a[href],summary,[tabindex="0"]')].filter(el=>el.offsetParent!==null)
    const first=focusable[0], last=focusable.at(-1)
    if(first && last && (document.activeElement===(e.shiftKey?first:last) || !root.value.contains(document.activeElement))) {
      e.preventDefault()
      const destination=e.shiftKey?last:first
      destination.focus()
    }
  }
  if(e.key==='Escape') {
    if(filters.value) applyFilters()
    else if(expanded.value) expanded.value=false
    else if(side.value) side.value=false
    else if(root.value.contains(document.activeElement)) {clearChoice();query.value=''}
  }
  if(e.key==='/' && !e.ctrlKey && !e.metaKey && !e.altKey && !['INPUT','TEXTAREA','SELECT'].includes((e.target as HTMLElement)?.tagName) && root.value.getBoundingClientRect().top<window.innerHeight && root.value.getBoundingClientRect().bottom>0) {
    e.preventDefault()
    search.value?.focus()
  }
}
let previousLock:string|undefined
function unlock() {
  if(previousLock!==undefined) document.body.style.overflow=previousLock
  previousLock=undefined
}
watch(expanded,on=>{
  if(on) {
    previousLock=document.body.style.overflow
    document.body.style.overflow='hidden'
  } else unlock()
})
watch(()=>props.targetId,key=>{
  if(key!==activeKey.value) present(key)
})
watch(()=>props.active,on=>{ if(!on) expanded.value=false })
const savedKey='codwiki-bo4-v1:'+props.data.id
function restorePrefs() {
  try {
    const prefs=JSON.parse(localStorage.getItem(savedKey)||'null')
    if(!prefs || typeof prefs!=='object') return
    labelsOn.value=prefs.labels!==false
    showExits.value=prefs.exits!==false
    hideChecked.value=prefs.hideChecked===true
    if(prefs.custom && Array.isArray(prefs.custom)) {
      const valid=prefs.custom.filter((t:unknown)=>typeof t==='string' && types.includes(t))
      if (prefs.custom.length && !valid.length) return
      custom.value=[...new Set<string>(valid)]
      quick.value='custom'
      pinSet.value=sets.find(s=>s.id===prefs.set)
      if(['fixed','candidate','conditional'].includes(prefs.status)) status.value=prefs.status
      if(['main-quest','side-quests'].includes(prefs.activity)) activity.value=prefs.activity
    }
  } catch { /* Private browsing still supports in-memory filters. */ }
}
watch([labelsOn,showExits,quick,custom,status,activity,pinSet,hideChecked],()=>{
  try {
    localStorage.setItem(savedKey,JSON.stringify({
      labels:labelsOn.value,exits:showExits.value,set:pinSet.value?.id,hideChecked:hideChecked.value,
      custom:quick.value==='custom'?custom.value:undefined,status:status.value,activity:activity.value,
    }))
  } catch { /* Preferences are optional. */ }
})
onMounted(()=>{
  restorePrefs()
  document.addEventListener('keydown',hotkeys)
  if(props.targetId) present(props.targetId)
  emit('ready')
})
onBeforeUnmount(()=>{document.removeEventListener('keydown',hotkeys);unlock()})
</script>
<template>
  <section ref="root" class="bf" :role="expanded?'dialog':undefined" :aria-modal="expanded||undefined" :class="{ 'bf-expanded': expanded, 'bf-ship':data.cutaway }" :aria-label="`${data.name} interactive map`">
    <header class="bf-head">
      <div class="bf-title"><h2>{{ data.name }}</h2><span>{{ data.layers.length }} {{ data.cutaway?'levels':'floors' }} · {{ items.length }} pins</span></div>
      <div class="bf-mini">
        <div v-if="data.cutaway" class="bf-tabs">
          <button type="button" :aria-pressed="!side" @click="overhead"><MapIcon/>Overhead</button>
          <button type="button" :aria-pressed="side" @click="side=true;filters=false"><Ship/>Side view</button>
        </div>
        <button type="button" class="bf-action" :aria-pressed="mode==='route' && !side" @click="mode==='route' && !side ? clearChoice():follow(undefined,undefined,selected)">
          <Route/>Directions
        </button>
        <button v-if="expanded" type="button" class="bf-action" @click="expanded=false"><X/>Close</button>
        <button v-else-if="canReturn" type="button" class="bf-action bf-return" aria-label="Back to guide" @click="toGuide()"><ArrowLeft/><span>Guide</span></button>
      </div>
    </header>
    <div class="bf-top">
      <label class="bf-search">
        <Search/><input ref="search" v-model="query" type="search" :placeholder="data.cutaway?'Room, pin or deck':'Room, weapon or item'" aria-label="Search all rooms and pins" autocomplete="off" @input="searchAll" @keydown.enter="results[0] && choose(results[0])"/>
        <kbd v-if="!query">/</kbd>
      </label>
      <div class="bf-quick" aria-label="Pin groups">
        <button type="button" :aria-pressed="quick==='overview'" @click="browse('overview')"><MapIcon/><span class="bf-label">Overview</span></button>
        <button v-for="g in available" :key="g.id" type="button" :aria-pressed="quick===g.id" @click="browse(g.id)">
          <Bo4Symbol :type="g.types[0]!"/><span class="bf-label">{{ g.name }}</span> <span class="bf-total">{{ g.total }}</span>
        </button>
      </div>
      <button type="button" class="bf-action bf-filter" :aria-pressed="quick==='custom' || filters" :aria-expanded="filters" @click="filters?applyFilters():filters=true"><SlidersHorizontal/>Filters<span v-if="quick==='custom'">{{ enabled.length }}</span></button>
    </div>
    <section v-if="filters" class="bf-filters" aria-label="Filter pins">
      <div class="bf-row">
        <h3>Filter pins</h3>
        <button type="button" @click="changeFilters(types);status='';activity='';hideChecked=false">Show all</button>
        <button type="button" @click="changeFilters([])">Hide all</button>
        <button type="button" @click="browse('overview');labelsOn=true;showExits=true;hideChecked=false">Reset</button>
        <button type="button" class="bf-push" aria-label="Close filters" @click="applyFilters"><X/></button>
      </div>
      <div class="bf-sets" role="group" aria-label="Pin sets">
        <button v-for="set in sets" :key="set.id" type="button" :data-set="set.id" :aria-pressed="pinSet===set" @click="chooseSet(set)">
          <Bo4Symbol :type="byId.get(set.locationIds[0]!)!.typeId!"/>{{ set.label }} <span>{{ set.locationIds.length }}</span>
        </button>
      </div>
      <p class="bf-note" aria-live="polite">{{ shown.length }} matching pins across all floors. Choose <b>Only</b> to isolate one type.</p>
      <div class="bf-options">
        <fieldset v-for="g in available" :key="g.id"><legend><button type="button" :aria-pressed="g.types.every(t=>enabled.includes(t))" @click="toggleGroup(g.types)">{{ g.name }} <span>{{ g.types.filter(t=>enabled.includes(t)).length }}/{{ g.types.length }}</span></button></legend>
          <div v-for="t in g.types" :key="t" class="bf-option" :class="{ 'bf-enabled':enabled.includes(t) }">
            <label>
              <input type="checkbox" :aria-label="labelFor(t)" :checked="enabled.includes(t)" @change="toggleType(t)"/>
              <Bo4Symbol :type="t"/>{{ labelFor(t) }} <span>{{ counts.get(t) }}</span>
            </label>
            <button type="button" :aria-label="'Only '+labelFor(t)" :data-only="t" @click="only(t)">Only</button>
          </div>
        </fieldset>
      </div>
      <div class="bf-row bf-narrow">
        <select v-model="status" aria-label="Pin availability" @change="changeFilters(quick==='overview'?types:enabled,pinSet)">
          <option value="">Any availability</option><option value="fixed">Fixed only</option><option value="candidate">Possible spawns</option><option value="conditional">Requires an unlock</option>
        </select>
        <select v-model="activity" aria-label="Quest type" @change="changeFilters(quick==='overview'?types:enabled,pinSet)">
          <option value="">All activities</option><option value="main-quest">Main quest</option><option value="side-quests">Side quests</option>
        </select>
        <label><input v-model="hideChecked" type="checkbox" /> Hide checked</label>
        <label><input v-model="labelsOn" type="checkbox" /> Room names</label>
        <label><input v-model="showExits" type="checkbox" /> {{ data.cutaway ? 'Deck arrows' : 'Selected room exits' }}</label>
        <button type="button" class="bf-solid bf-push" @click="applyFilters">Done · {{ shown.length }} results</button>
      </div>
    </section>
    <div v-if="!filters && mode==='explore' && (pinSet || checked.size) && !query && !target" class="bf-row bf-checks">
      <button v-if="pinSet" type="button" :aria-label="'Clear '+pinSet.label" @click="browse('overview')">{{ pinSet.label }}<X/></button>
      <span aria-live="polite">{{ checkedTotal }}<template v-if="pinSet"> / {{ pinSet.locationIds.length }}</template> checked</span>
      <label class="bf-check"><input v-model="hideChecked" type="checkbox"/>Hide checked</label>
    </div>
    <p v-if="activeKey && !selected && !target" role="status">This pin is unavailable. Try searching for the room.</p>
    <MapShipCutaway ref="profile" v-if="side && data.cutaway" :data="data" :visible-locations="shown" :highlights="highlights"
      :focus-id="stepLocation?.id || selected?.id || ''" :query="query" @select="choose" @landing="goToLanding"/>
    <div v-else ref="workspace" class="bf-workspace" :class="{ 'bf-focused':focused, 'bf-picker':picker }">
      <div class="bf-main">
        <nav class="bf-floors" aria-label="Map floors">
          <button v-for="l in data.layers" :key="l.id" type="button" :aria-pressed="layerId===l.id" :aria-label="l.label" :title="l.label" :data-floor="l.id" @click="showLayer(l)">
            {{ data.cutaway ? l.label.split(' · ')[0] : l.label }}
            <i v-if="floorHits(l)" :title="`${floorHits(l)} matches`" />
          </button>
          <button type="button" class="bf-names" :aria-pressed="labelsOn" title="Toggle room names" aria-label="Room names" @click="labelsOn=!labelsOn"><Tags/></button>
        </nav>
        <div v-if="data.cutaway" class="bf-deck-name"><Ship/>{{ layer.label }} <small>{{ visible.length }} pins</small></div>
        <Bo4Plan ref="board" :data="data" :layer="layer" :pins="visible" :highlights="highlights" :selected="stepLocation || selected" :steps="steps" :index="step" :expanded="expanded" :labels-on="labelsOn" :checked="checked" :show-exits="showExits && quick!=='travel'"
          @expand="expanded=!expanded" @cluster="showCluster" @choose="chooseFromBoard"/>
        <div v-if="current" class="bf-run" aria-live="polite">
          <div class="bf-row">
            <button type="button" aria-label="Previous step" :disabled="!step" @click="goToStep(step-1)"><ChevronLeft/></button>
            <div class="bf-instruction">
              <span><template v-if="preset?.scripted">Wave </template>{{ step+1 }} / {{ steps.length }} · {{ layerName(current.room) }}</span>
              <strong v-if="preset?.scripted">{{ name(current.room) }} · {{ step<2?'Survive':step===4?'Stop the charge':'Damage the Eye' }}</strong>
              <strong v-else>{{ name(current.room) }} <template v-if="nextStep && current.room!==nextStep.room">→ {{ name(nextStep.room) }}</template><template v-else-if="nextStep"> · Stay here</template><template v-else> · Arrived</template></strong>
            </div>
            <button v-if="nextStep" type="button" class="bf-solid" aria-label="Next step" @click="goToStep(step+1)">Next<ChevronRight/></button>
            <button v-else type="button" class="bf-solid" @click="clearChoice()"><Check/>Done</button>
          </div>
          <button v-if="layerId!==current.room.layerId" type="button" class="bf-link" @click="goToStep(step)"><Navigation/>Return to {{ layerName(current.room) }}</button>
          <p v-if="preset?.scripted">{{ current.stop?.description }}</p>
          <p v-else-if="current.stop && !current.stop.shape"><strong>{{ current.stop.label }}</strong> · {{ current.stop.description }}</p>
          <p v-if="!preset?.scripted && !current.turn && nextStep?.stop">In the same room, look for {{ nextStep.stop.label }}.</p>
          <p v-if="current.turn">
            <strong v-if="current.turn.edge.start">{{ current.turn.edge.title }} · {{ layerName(nextStep!.room) }}<template v-if="current.turn.edge.cost"> · {{ current.turn.edge.cost }} pts</template>. </strong>
            {{ instruction(current.turn) || `Continue to ${nextStep!.room.label}.` }}
            <strong v-if="current.turn.edge.requires" class="bf-required"> · {{ current.turn.edge.requires }}</strong>
          </p>
        </div>
        <div v-else class="bf-hint">
          <p><Navigation/>{{ layer.note }}</p><small>{{ layer.orientation || plan.orientation }}</small>
        </div>
        <div class="bf-key">
          <span><i class="bf-count">3</i>Nearby pins</span><span><i class="bf-dot"/>Highlighted</span>
          <span v-if="hasGates"><i class="bf-dash"/>Locked gate</span>
          <span v-if="data.cutaway && showExits && !current && quick!=='travel'"><b class="bf-up">↑</b><b class="bf-down">↓</b>Tap an arrow to change decks</span>
          <span>Approximate positions</span>
        </div>
      </div>
      <aside ref="panel" class="bf-panel" :aria-label="mode==='route'?'Route planner':'Location details'">
        <template v-if="mode==='route'">
          <div class="bf-row"><h3>Directions</h3><button type="button" class="bf-push" aria-label="Close directions" @click="clearChoice()"><X/></button></div>
          <div v-if="!preset?.scripted" class="bf-planner">
            <label>From
              <select v-model="start" @change="newEndpoint">
                <optgroup label="Rooms"><option v-for="r in sortedRooms" :key="r.id" :value="r.id">{{ name(r) }} · {{ layerName(r) }}</option></optgroup>
                <optgroup label="Pins"><option v-for="p in sortedPins" :key="p.id" :value="p.id">{{ p.label }} · {{ rooms.get(p.room!)?.label }}</option></optgroup>
                <optgroup v-if="sortedCrossings.length" label="Crossings"><option v-for="p in sortedCrossings" :key="p.id" :value="p.id">{{ name(rooms.get(p.room!)!) }} · {{ p.label }}</option></optgroup>
              </select>
            </label>
            <button type="button" aria-label="Reverse directions" :disabled="!finish" @click="reverse"><ArrowLeftRight/></button>
            <label>To
              <select v-model="finish" @change="newEndpoint">
                <option value="">Choose a destination</option>
                <optgroup label="Rooms"><option v-for="r in sortedRooms" :key="r.id" :value="r.id">{{ name(r) }} · {{ layerName(r) }}</option></optgroup>
                <optgroup label="Pins"><option v-for="p in sortedPins" :key="p.id" :value="p.id">{{ p.label }} · {{ rooms.get(p.room!)?.label }}</option></optgroup>
                <optgroup v-if="sortedCrossings.length" label="Crossings"><option v-for="p in sortedCrossings" :key="p.id" :value="p.id">{{ name(rooms.get(p.room!)!) }} · {{ p.label }}</option></optgroup>
              </select>
            </label>
          </div>
          <label v-if="hasTravel && !preset?.scripted && !preset?.walkingOnly" class="bf-check"><input v-model="fast" type="checkbox" @change="goToStep(0)"/>Allow fast travel{{ data.cutaway?' after Artifact':'' }}</label>
          <div v-if="fast && data.cutaway && !preset?.scripted && !preset?.walkingOnly" class="bf-drains">
            <label class="bf-check"><input v-model="machinery" type="checkbox" @change="goToStep(0)"/>Machinery drained</label>
            <label class="bf-check"><input v-model="cargo" type="checkbox" @change="goToStep(0)"/>Cargo Hold drained</label>
          </div>
          <label v-if="hasAmplifier" class="bf-check"><input v-model="amplified" type="checkbox" @change="goToStep(0)"/>Amplifier installed</label>
          <label v-if="hasGates" class="bf-check"><input v-model="gates" type="checkbox" @change="goToStep(0)"/>Include unlocked gates</label>
          <p v-if="!finish" class="bf-note">Choose a destination above, tap a room on the map, or try a route below.</p>
          <p v-if="fast && data.cutaway" class="bf-note">Only dry portals are included. Watch for Drop Down on the two cross-ship rides.</p>
          <template v-if="steps.length">
            <h4 v-if="preset">{{ preset.title }}</h4>
            <p class="bf-note">{{ preset?.note || 'Open the doors along the way. Check the requirements at each crossing.' }}</p>
            <div class="bf-sub">{{ steps.length }} {{ preset?.scripted?'waves':'stops' }} <span v-if="travelCost">{{ travelCost.toLocaleString('en-US') }} pts for travel</span></div>
            <button v-for="(s,i) in steps" :key="i" type="button" class="bf-item" :aria-current="i===step?'step':undefined" @click="goToStep(i);revealMap()">
              <span class="bf-number">{{ i+1 }}</span><span><strong>{{ s.stop?.label || name(s.room) }}</strong><small>{{ layerName(s.room) }}{{ s.turn?.edge.title?' · '+s.turn.edge.title:'' }}</small></span><ChevronRight/>
            </button>
          </template>
          <p v-else-if="finish && leavesEncounter" role="status" class="bf-note">The boss fight has no exit back to the main map. Choose another starting point.</p>
          <p v-else-if="finish" role="status" class="bf-note">No confirmed route with these settings. {{ hasAmplifier ? 'Install the amplifier for Groom Lake, then check Amplifier installed.' : 'Check fast travel and unlocks, or choose a different start.' }}</p>
        </template>
        <template v-else-if="selected && selectedRoom">
          <div class="bf-row"><h3>{{ labelFor(selected.typeId!) }}</h3><button type="button" class="bf-push" aria-label="Close details" @click="clearChoice()"><X/></button></div>
          <div class="bf-picked">
            <Bo4Symbol :type="selected.typeId!"/>
            <div><h4>{{ selected.label }}</h4><small>{{ layer.label }}</small></div>
          </div>
          <button v-if="!selected.shape" type="button" class="bf-link" @click="choose(selectedRoom)"><Layers/>{{ selectedRoom.label }}<ChevronRight/></button>
          <p v-if="!selected.shape" class="bf-status">{{ selected.availability==='candidate'?'Possible spawn':selected.availability==='conditional'?'Conditional':'Fixed location' }} · {{ selected.roomIds && !selected.footprintIds?'Room-wide search':'Approximate spot' }}</p>
          <p class="bf-description">{{ selected.description }}</p>
          <div class="bf-row bf-actions">
            <button type="button" class="bf-solid" @click="follow(undefined,undefined,selected)"><Route/>Route here</button>
            <button type="button" @click="follow(undefined,selected)"><Navigation/>Start here</button>
          </div>
          <button v-if="!selected.shape && !selected.linkId" type="button" class="bf-mark" :aria-pressed="checked.has(selected.id)" @click="emit('mark',selected.id)">
            <Check/>{{ checked.has(selected.id)?'Checked this run':'Mark as checked' }}
          </button>
          <div class="bf-row bf-tools">
            <button v-if="selectedGuide" type="button" @click="toGuide(selectedGuide)">Guide step<ChevronRight/></button>
            <a v-if="isLink(selected.source)" :href="selected.source" target="_blank" rel="noopener noreferrer">{{ sourceName(selected.source!) }}<ExternalLink/></a>
            <button type="button" @click="copyLink"><Link2/>{{ copied||'Copy link' }}</button>
          </div>
          <p v-if="layer.encounter" class="bf-note">Boss fight only · No exit back to the main map.</p>
          <div v-if="neighbors.length" class="bf-sub">{{ selected.linkId?'Destination':'Connected rooms' }} <span>{{ neighbors.length }}</span></div>
          <template v-for="turn in neighbors" :key="turn.edge.id">
            <div v-if="turn.edge.arrivals" class="bf-subtle">Arrival deck uncertain · choose the matching landing</div>
            <button v-for="roomId in turn.edge.arrivals||[turn.to]" :key="roomId" type="button" class="bf-item" @click="choose(rooms.get(roomId)!)">
              <ArrowRight/><span>
                <strong>{{ name(rooms.get(roomId)!) }}</strong>
                <small>{{ turn.edge.title || 'Walk' }}{{ turn.edge.oneWay?' · one way':'' }} · {{ layerName(rooms.get(roomId)!) }}</small>
                <small v-if="instruction(turn) && selected.shape">{{ instruction(turn) }}</small>
                <small v-if="turn.edge.requires" class="bf-required">{{ turn.edge.requires }}{{ turn.edge.cost?' · '+turn.edge.cost+' pts':'' }}</small>
              </span><ChevronRight/>
            </button>
          </template>
          <div v-if="roomItems.length" class="bf-sub">In this room <span>{{ roomItems.length }}</span></div>
          <button v-for="p in roomItems" :key="p.id" type="button" class="bf-item" :aria-pressed="p.id===selected.id" @click="choose(p)">
            <Bo4Symbol :type="p.typeId!"/><span>{{ p.label }}<small v-if="p.availability==='candidate'">Possible spawn</small></span><ChevronRight/>
          </button>
        </template>
        <template v-else>
          <div v-if="target" class="bf-group">
            <h4>{{ target.title }}</h4>
            <button v-if="target.guideAnchor" type="button" class="bf-link" @click="toGuide(target.guideAnchor)">Read this step<ChevronRight/></button>
          </div>
          <div class="bf-row">
            <h3>{{ listTitle }} · {{ list.length }}</h3>
            <button v-if="activeKey || cluster.length || query" type="button" class="bf-push" aria-label="Close results" @click="clearChoice();query=''"><X/></button>
          </div>
          <p v-if="!list.length" class="bf-note">{{ hideChecked && pinSet && checkedTotal===pinSet.locationIds.length ? 'All locations in this set are checked.' : 'No matches. Try another room name or reset the filters.' }}</p>
          <button v-for="p in list" :key="p.id" type="button" class="bf-item" :data-result="p.id" @click="choose(p)">
            <Bo4Symbol :type="p.typeId!"/>
            <span><strong>{{ roomCaption(p) }} <Check v-if="checked.has(p.id)" class="bf-tick" aria-label="Checked"/></strong><small>{{ p.shape?layerName(p):`${name(rooms.get(p.room!)!)} · ${layerName(p)}` }}</small></span>
            <ChevronRight/>
          </button>
        </template>
        <div v-if="!current && !selected && !query && !target && !cluster.length && plan.runs.length && (quick==='overview'||mode==='route')" class="bf-runs">
          <div class="bf-sub"><Route/>Suggested routes <span>{{ plan.runs.length }}</span></div>
          <button v-for="r in plan.runs" :key="r.title" type="button" class="bf-item" @click="follow(r)">
            <Route/><span><strong>{{ r.title }}</strong><small>{{ r.stops.length }} {{ r.scripted?'waves · automatic transitions':'waypoints' }}</small></span><ChevronRight/>
          </button>
        </div>
      </aside>
    </div>
    <details class="bf-help">
      <summary><CircleHelp/>Map controls, accuracy & sources<ChevronDown/></summary>
      <p>Drag to move. Pinch, use the zoom buttons, or focus the plan and scroll. Use the arrow keys to pan, + and − to zoom, and Home to reset. Press / to find any room or item. A numbered pin opens a list of nearby markers.</p>
      <p>Custom filters and label preferences are saved on this device for this map. Use Reset in Filters to restore the overview. Mark a pin as checked to track your search. Start new run resets checked pins and guide progress.</p>
      <p>Click a room to inspect its exits. Use Directions to follow one room at a time. The line shows the room sequence. Walk around furniture and open the doors you need. A bright ring keeps guide pins visible outside the current filters.</p>
      <p>{{ data.coverage?.note }}</p>
      <div class="bf-legend"><span v-for="t in types" :key="t"><Bo4Symbol :type="t"/>{{ labelFor(t) }}</span></div>
      <ul><li v-for="s in data.sources" :key="s.url"><a :href="s.url" target="_blank" rel="noopener noreferrer">{{ s.name }}<ExternalLink/></a></li></ul>
    </details>
  </section>
</template>
