<template>
  <div class="bf-plane" :class="{ ship:data.cutaway, 'is-grabbed':dragging }">
    <div ref="canvas" class="bf-field" tabindex="0" role="region" :aria-label="fieldLabel"
      @wheel="wheel" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" @lostpointercapture="up"
      @click.capture="guard" @keydown="key" @dblclick="doubleClick">
      <svg class="bf-art" :viewBox="box" preserveAspectRatio="none" aria-hidden="true">
        <image :href="layer.image" :width="layer.width" :height="layer.height" />
        <path v-for="r in rooms" :key="r.id" :d="r.shape" class="bf-footprint" :class="{ chosen:emphasis.has(r.room!), match:high.has(r.id) }"
          @click="emit('choose',r)"><title>{{ r.label }}</title></path>
        <g v-for="(segment,i) in lines" :key="i" class="bf-route-line" :class="{ current:segment.active }">
          <path :d="segment.d" class="shadow"/><path :d="segment.d"/>
          <g v-if="segment.arrow" :transform="segment.arrow"><path class="shadow" d="M-4 -6L3 0L-4 6"/><path d="M-4 -6L3 0L-4 6"/></g>
        </g>
        <g v-if="endPoint" :transform="endPoint" pointer-events="none">
          <circle r="7" fill="#ffe19a" stroke="#151618" stroke-width="2"/>
        </g>
      </svg>
      <svg v-if="labels.length" class="bf-leads" aria-hidden="true">
        <line v-for="p in leaders" :key="p.loc.id" :x1="p.origin.x" :y1="p.origin.y" :x2="p.x" :y2="p.y" stroke="#f1e7cf" stroke-width="1.25"/>
      </svg>
      <svg v-if="jumps.length" class="bf-leads" aria-hidden="true">
        <g v-for="j in jumps" :key="j.id" :class="{ up:j.up }">
          <path :d="j.line"/><circle :cx="j.point.x" :cy="j.point.y" r="3.5"/>
        </g>
      </svg>
      <button v-for="j in jumps" :key="j.id" class="bf-jump" :class="{ up:j.up }" type="button" :style="place(j)" :title="j.title" :aria-label="j.title" @click.stop="emit('choose',j.to)">
        <span>{{ j.up?'↑':'↓' }}</span>{{ j.level }}
      </button>
      <button v-for="p in clusters" :key="p.main.id" class="bf-point" type="button" :data-pin="p.main.id" :data-size="p.members.length"
        :class="{ hot:p.hot, chosen:p.chosen }" :style="place(p)" :title="title(p)" :aria-label="title(p)"
        @click.stop="pick(p)">
        <Bo4Symbol :type="p.main.typeId!" />
        <span v-if="p.members.length>1" class="bf-stack">{{ p.members.length }}</span>
        <span v-else-if="checked.has(p.main.id)" class="bf-stack bf-checked"><Check/></span>
      </button>
      <button v-for="p in labels" :key="p.loc.id" class="bf-room" type="button" :data-label="p.loc.id" :title="p.loc.label" :aria-label="p.loc.label"
        :style="place(p)" :class="{ hot:p.hot }" @click.stop="emit('choose',p.loc)">{{ p.label }}</button>
    </div>
    <div class="bf-controls" aria-label="Zoom controls">
      <button type="button" aria-label="Zoom in" :disabled="zoom>=max" @click="magnify(1.38)"><Plus /></button>
      <button type="button" aria-label="Zoom out" :disabled="zoom<=1" @click="magnify(.72)"><Minus /></button>
      <button type="button" title="Fit entire plan" aria-label="Fit map" @click="fit()"><Scan /></button>
      <button type="button" :aria-label="expanded?'Reduce map':'Expand map'" @click="emit('expand')"><Minimize2 v-if="expanded"/><Maximize2 v-else/></button>
    </div>
    <button v-if="data.cutaway" type="button" class="bf-finder" title="Jump along the ship" aria-label="Ship locator. Press Enter to fit the whole deck." @click="locate">
      <svg viewBox="0 0 2000 430" preserveAspectRatio="none" aria-hidden="true">
        <image :href="layer.image" width="2000" height="430"/>
        <circle v-for="spot in track" :key="spot.id" :cx="spot.x*layer.width" :cy="spot.y*layer.height" r="25" fill="#ffe196" stroke="#131a1f" stroke-width="10"/>
        <rect :x="Math.max(0,cx-w/scale/2)" y="14" :width="Math.min(2000,cx+w/scale/2)-Math.max(0,cx-w/scale/2)" height="402" fill="#ffe2a62a" stroke="#f7c86e" stroke-width="2" vector-effect="non-scaling-stroke" rx="55" />
      </svg>
    </button>
    <div v-if="data.cutaway" class="bf-zones">
      <button v-for="zone in zones" :key="zone.label" type="button" @click="section(zone.center)">{{ zone.label }}</button>
    </div>
    <div class="bf-scale" aria-hidden="true">{{ Math.round(zoom*100) }}%</div>
  </div>
</template>

<script setup lang="ts">
import { Check, Maximize2, Minimize2, Minus, Plus, Scan } from '@lucide/vue'
import type { MapDataset, MapLayer, MapLocation } from '~/types/map'
import type { WalkStep } from '~/utils/bo4Display'

const props=defineProps<{
  data:MapDataset; layer:MapLayer; pins:MapLocation[]; highlights:MapLocation[]; selected?:MapLocation
  steps:WalkStep[]; index:number; expanded:boolean; labelsOn:boolean; checked:Set<string>; showExits:boolean
}>()
const emit=defineEmits<{ choose:[item:MapLocation]; cluster:[items:MapLocation[]]; expand:[] }>()
const fieldLabel=computed(()=>`${props.layer.label}. Drag to pan. Use plus and minus to zoom, arrow keys to pan, and Home to reset.`)
const canvas=ref<HTMLDivElement>()
const w=ref(0), h=ref(0), zoom=ref(1), cx=ref(props.layer.width/2), cy=ref(props.layer.height/2)
const allRooms=new Map(props.data.locations.filter(l=>l.shape).map(l=>[l.room!,l]))
const rooms=computed(()=>props.data.locations.filter(l=>l.shape && l.layerId===props.layer.id))
// Frame the rooms that exist at each height. The lowest machinery decks
// occupy one short section. Empty stretches of hull have no jump buttons.
const zones=computed(()=>{
  if(!props.data.cutaway) return []
  const xs=rooms.value.map(l=>l.x)
  const lo=Math.min(...xs),hi=Math.max(...xs)
  if(hi-lo<.296) return [{label:'Midships',center:(lo+hi)/2}]
  return [
    {label:'Bow',center:.178},
    {label:'Midships',center:.5},
    {label:'Stern',center:.822},
  ].filter(z=>xs.some(x=>Math.abs(z.center-x)<.187))
})
const track=computed(()=>{
  const matches=props.highlights.filter(l=>l.layerId===props.layer.id)
  return matches.length?matches:props.pins.filter(l=>!l.overview)
})
const fitScale=computed(()=>Math.max(.01,Math.min((w.value-(w.value>550 && !props.data.cutaway?100:32))/props.layer.width,(h.value-(props.data.cutaway?72:w.value<550?95:32))/props.layer.height)))
const scale=computed(()=>fitScale.value*zoom.value)
const max=computed(()=>Math.max(6,Math.min(20,3.4/fitScale.value)))
const box=computed(()=>[cx.value-w.value/scale.value/2,cy.value-h.value/scale.value/2,w.value/scale.value,h.value/scale.value].join(' '))
const high=computed(()=>new Set(props.highlights.map(l=>l.id)))
const emphasis=computed(()=>new Set([props.selected?.room,props.steps[props.index]?.room.room].filter(Boolean)))
type Point={x:number;y:number}
const scene=(l:MapLocation)=>({x:l.x*props.layer.width,y:l.y*props.layer.height})
function screen(l:MapLocation) {
  const p=scene(l)
  return project(p)
}
function project(p:Point) {
  return {x:w.value/2+(p.x-cx.value)*scale.value, y:h.value/2+(p.y-cy.value)*scale.value}
}
const place=(p:Point)=>({left:`${p.x}px`,top:`${p.y}px`})
const clamp=(v:number,low:number,high:number)=>Math.max(low,Math.min(high,v))
function constrain() {
  const range=(v:number,size:number,space:number)=>{
    const half=Math.min(size/2,Math.max(0,(space/2-54)/scale.value))
    return clamp(v,half,size-half)
  }
  cx.value=range(cx.value,props.layer.width,w.value)
  cy.value=range(cy.value,props.layer.height,h.value)
}
function fit() {
  zoom.value=1
  cx.value=props.layer.width/2
  cy.value=props.layer.height/2
}
function magnify(factor:number,x=w.value/2,y=h.value/2) {
  const prev=scale.value
  zoom.value=clamp(zoom.value*factor,1,max.value)
  if(zoom.value===1) { fit(); return }
  cx.value+=(x-w.value/2)*(1/prev-1/scale.value)
  cy.value+=(y-h.value/2)*(1/prev-1/scale.value)
  constrain()
}
function locate(e:MouseEvent) {
  if(!e.detail) {fit();return}
  const rect=(e.currentTarget as HTMLElement).getBoundingClientRect()
  section(clamp((e.clientX-rect.left)/rect.width,.07,.93))
}
function section(fraction:number) {
  zoom.value=clamp(w.value<560?3.15:2.45,1,max.value)
  cx.value=fraction*props.layer.width
  cy.value=props.layer.height/2
  constrain()
}
function reveal(l:MapLocation,close=true) {
  if(!canvas.value || l.layerId!==props.layer.id) return
  measure()
  zoom.value=clamp(Math.max(zoom.value, (close?1.6:(w.value<540?.70:.94))/fitScale.value),1,max.value)
  cx.value=scene(l).x
  cy.value=scene(l).y
  constrain()
}
// Keep a whole turn in frame on a narrow screen. On a crossing, show
// the takeoff point and wait to show the far landing until the next step.
function frameTurn() {
  const step=props.steps[props.index], after=props.steps[props.index+1]
  if(!step || step.room.layerId!==props.layer.id || !canvas.value) return
  measure()
  const points=[scene(step.room)]
  if(step.stop) points.push(scene(step.stop))
  const {edge,reverse}=step.turn || {}
  const endpoint=reverse ? edge?.end : edge?.start
  if(endpoint) points.push({x:endpoint[0]!,y:endpoint[1]!})
  else if(after) {
    points.push(scene(after.room))
    if(!step.turn && after.stop) points.push(scene(after.stop))
    const path=edge?.via||[]
    for(let i=0;i<path.length;i+=2) points.push({x:path[i]!,y:path[i+1]!})
  }
  const xs=points.map(p=>p.x),ys=points.map(p=>p.y)
  const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys)
  const width=(w.value-(w.value>550?154:104))/Math.max(1,x1-x0)
  const height=(h.value-134)/Math.max(1,y1-y0)
  const ideal=after ? (w.value<540?.83:1.06) : (step.stop?.shape?1.1:1.55)
  zoom.value=clamp(Math.min(width,height,ideal)/fitScale.value,1,max.value)
  cx.value=(x0+x1)/2
  cy.value=(y0+y1)/2
  constrain()
}
function overview() {
  fit()
  if(props.data.cutaway && w.value<580) {
    const first=props.pins.find(p=>p.typeId==='spawn-area') || props.pins.find(p=>p.typeId==='pack-a-punch') || props.pins[0] || rooms.value[0]
    if(first) section(zones.value.length===1 ? zones.value[0]!.center : first.x)
  }
}
function measure() {
  if(!canvas.value?.clientWidth || !canvas.value.clientHeight) return
  w.value=canvas.value.clientWidth
  h.value=canvas.value.clientHeight
  zoom.value=Math.min(zoom.value,max.value)
  if(zoom.value<=1) fit()
  else constrain()
}
let observer:ResizeObserver
onMounted(()=>{
  measure()
  overview()
  observer=new ResizeObserver(measure)
  observer.observe(canvas.value!)
})
onBeforeUnmount(()=>observer?.disconnect())
watch(()=>props.layer.id,overview,{flush:'sync'})
defineExpose({fit,overview,reveal,frameTurn})

const pointers=new Map<number,Point>()
const dragging=ref(false)
let previous={x:0,y:0,span:0}, origin={x:0,y:0}, ignoreClick=false
function pos(e:MouseEvent) {
  const r=canvas.value!.getBoundingClientRect()
  return {x:e.clientX-r.left,y:e.clientY-r.top}
}
function gesture() {
  const [a,b]=[...pointers.values()]
  return a && b ? {x:(a.x+b.x)/2,y:(a.y+b.y)/2,span:Math.hypot(a.x-b.x,a.y-b.y)} : {x:a?.x||0,y:a?.y||0,span:0}
}
function down(e:PointerEvent) {
  if(e.button!==0 || pointers.size>=2) return
  if(!pointers.size) {ignoreClick=false;origin=pos(e)}
  pointers.set(e.pointerId,pos(e))
  previous=gesture()
}
function move(e:PointerEvent) {
  if(!pointers.has(e.pointerId)) return
  if(e.pointerType==='mouse' && !e.buttons) {up(e);return}
  pointers.set(e.pointerId,pos(e))
  const next=gesture()
  if(!dragging.value && !next.span && Math.hypot(next.x-origin.x,next.y-origin.y)<5) return
  dragging.value=true
  ignoreClick=true
  if(!canvas.value?.hasPointerCapture(e.pointerId)) canvas.value?.setPointerCapture(e.pointerId)
  if(next.span && previous.span) magnify(next.span/previous.span,next.x,next.y)
  cx.value-=(next.x-previous.x)/scale.value
  cy.value-=(next.y-previous.y)/scale.value
  constrain()
  previous=next
}
function up(e:PointerEvent) {
  pointers.delete(e.pointerId)
  previous=gesture()
  if(!pointers.size) dragging.value=false
}
function guard(e:MouseEvent) {
  if(ignoreClick && e.detail) {e.stopPropagation();e.preventDefault()}
}
function wheel(e:WheelEvent) {
  if(!props.expanded && !e.ctrlKey && !canvas.value?.contains(document.activeElement)) return
  e.preventDefault()
  const p=pos(e)
  magnify(e.deltaY<0?1.2:1/1.2,p.x,p.y)
}
function doubleClick(e:MouseEvent) {
  const p=pos(e)
  magnify(1.7,p.x,p.y)
}
function key(e:KeyboardEvent) {
  const d=56/scale.value
  switch(e.key) {
    case 'Home':fit();break
    case '+':case '=':magnify(1.3);break
    case '-':magnify(.77);break
    case 'ArrowUp':cy.value-=d;break
    case 'ArrowDown':cy.value+=d;break
    case 'ArrowLeft':cx.value-=d;break
    case 'ArrowRight':cx.value+=d;break
    default:return
  }
  constrain()
  e.preventDefault()
}
type Cluster=Point & {main:MapLocation;members:MapLocation[];chosen:boolean;hot:boolean}
const title=(p:Cluster)=>p.members.length===1?p.main.label:`${p.members.length} nearby pins including ${p.main.label}`
function pick(p:Cluster) {
  if(p.members.length>1) emit('cluster',p.members)
  else emit('choose',p.main)
}
const clusters=computed(()=>{
  const covered:Cluster[]=[]
  const rank=(l:MapLocation)=>l.id===props.selected?.id?0:high.value.has(l.id)?1:l.overview?2:3
  for(const l of [...props.pins].sort((a,b)=>rank(a)-rank(b))) {
    const p=screen(l)
    if(p.x<4 || p.x>w.value-4 || p.y<4 || p.y>h.value-4) continue
    const near=covered.find(c=>Math.hypot(p.x-c.x,p.y-c.y)<(w.value<530?35:32))
    if (near) near.members.push(l)
    else covered.push({...p,main:l,members:[l],chosen:rank(l)===0, hot:high.value.has(l.id)})
  }
  return covered
})

type Jump=Point & {id:string; up:boolean; point:Point; level:string; to:MapLocation; title:string; line:string}
// The leaders end on the actual starting step. Keep their buttons outside
// the walkable part of the hull. Never extend one across an unknown arrival.
const jumps=computed<Jump[]>(()=>{
  if (!props.data.cutaway || !props.showExits || props.steps.length || !w.value) return []
  const floor=props.layer.index!
  const available:Jump[]=[]
  for (const edge of props.data.floorplan!.links) {
    if (!edge.start || !edge.end || !['stairs','ramp','drop'].includes(edge.kind)) continue
    const a=allRooms.get(edge.from)!, b=allRooms.get(edge.to)!
    const reverse=props.layer.id===b.layerId
    const from=reverse?b:a, to=reverse?a:b
    if (from.layerId!==props.layer.id || (edge.oneWay && reverse)) continue
    const destination=props.data.layers.find(l=>l.id===to.layerId)!
    const up=destination.index!>floor
    const at=reverse?edge.end:edge.start
    const point=project({x:at[0]!,y:at[1]!})
    if (point.x<7 || point.x>w.value-7 || point.y<6 || point.y>h.value-6) continue
    const y=up?clamp(project({x:0,y:50}).y-32,66,h.value/2-55):clamp(project({x:0,y:380}).y+32,h.value/2+55,h.value-64)
    if (up ? point.y<y+13 : point.y>y-13) continue
    const level=destination.label.split(' · ')[0]!
    const title=(edge.title||'Stairs')+' from '+(from.short||from.label)+' to '+(to.short||to.label)+' · '+destination.label+(edge.oneWay?' · one way':'')
    const key=edge.id
    // Equal left and right flights may share a callout when zoomed out.
    if(available.some(j=>j.to.room===to.room && Math.abs(j.point.x-point.x)<25)) continue
    available.push({x:point.x,y,id:key,point,up,level,title,to,line:''})
  }
  const placed:Jump[]=[]
  for(const up of [true,false]){
    const row=available.filter(j=>j.up===up).sort((a,b)=>a.x-b.x)
    const end=w.value-(up && w.value>550 && row.some(j=>j.y<184)?76:27)
    const dist=49
    let prev=27-dist
    for (const [i,j] of row.entries()) {
      if (prev+dist>end) break
      const last=end-dist*Math.min(row.length-i-1,Math.floor((end-prev-dist)/dist))
      j.x=clamp(j.x,prev+dist,last)
      prev=j.x
      const {x,y,point:p}=j
      j.line='M'+x+' '+y+'L'+p.x+' '+p.y
      placed.push(j)
    }
  }
  return placed
})

// Reserve space for controls and markers first. Prefer a nearby label over
// obscuring a selectable pin. Zooming in reveals the remaining room names.
const labels=computed(()=>{
  const result:(Point & {label:string;loc:MapLocation;origin:Point;hot:boolean})[]=[]
  if(!props.labelsOn) return result
  const boxes:(Point & {a:number;b:number})[]=clusters.value.map(p=>({x:p.x,y:p.y,a:p.members.length>1?21:17,b:18}))
  boxes.push(...jumps.value.map(j=>({x:j.x,y:j.y,a:25,b:17})))
  if(w.value<=550) boxes.push({x:w.value-86,y:25,a:86,b:23})
  else boxes.push({x:w.value-26,y:90,a:25,b:90})
  if(props.data.cutaway) boxes.push({x:w.value<=550?110:w.value/2,y:26,a:110,b:24})
  if(props.data.cutaway) boxes.push({x:w.value/2,y:h.value-27,a:120,b:22})
  const score=(r:MapLocation)=>emphasis.value.has(r.room!)?0:high.value.has(r.id)?1:r.priority?2:3
  for(const loc of [...rooms.value].sort((a,b)=>score(a)-score(b))) {
    const label=loc.short||loc.label
    const a=Math.ceil(label.length*3.25+9), b=12
    const center=screen(loc)
    if(center.x<0 || center.y<0 || center.x>w.value || center.y>h.value) continue
    // Try a short leader when a pin covers the label position. On narrow
    // decks a name can also sit beside the room or just outside the hull.
    const side=a+23
    const positions=[ [0,0],[0,32],[0,-32],[-16,0],[16,0],[-18,32],[18,32],[-18,-32],[18,-32],
      [0,54],[0,-54],[-34,32],[34,32],[-34,-32],[34,-32],[-side,0],[side,0],
      [-28,54],[28,54],[-28,-54],[28,-54],[0,76],[0,-76],[-48,35],[48,35],[-48,-35],[48,-35] ] as const
    for (const [dx,dy] of positions) {
      const x=center.x+dx,y=center.y+dy
      if(x<a+3 || x>w.value-a-3 || y<b+3 || y>h.value-b-3) continue
      if(boxes.some(box=>Math.abs(box.x-x)<a+box.a && Math.abs(box.y-y)<b+box.b)) continue
      boxes.push({x,y,a,b})
      result.push({x,y,loc,label,origin:center,hot:score(loc)<=1})
      break
    }
  }
  return result
})

const leaders=computed(()=>labels.value.filter(p=>Math.hypot(p.x-p.origin.x,p.y-p.origin.y)>23))

const lines=computed(()=>{
  const result:{active:boolean;d:string;arrow:string}[]=[]
  const coord=(l:MapLocation)=>[l.x*props.layer.width,l.y*props.layer.height]
  for(let i=0;i<props.steps.length;i++) {
    const step=props.steps[i]!, after=props.steps[i+1], turn=step.turn
    const draw=(path:number[],direction=false)=>{
      const active=i===props.index
      let arrow='', longest=36/scale.value
      if(direction && active) for(let j=2;j<path.length;j+=2) {
        const x=path[j-2]!,y=path[j-1]!,dx=path[j]!-x,dy=path[j+1]!-y
        const length=Math.hypot(dx,dy)
        if(length<=longest) continue
        longest=length
        arrow='translate('+(x+dx*.55)+' '+(y+dy*.55)+') rotate('+(Math.atan2(dy,dx)*180/Math.PI)+') scale('+(1/scale.value)+')'
      }
      result.push({active,d:'M'+path.join(' '),arrow})
    }
    if(step.room.layerId===props.layer.id && step.stop && !step.stop.shape) draw([...coord(step.room),...coord(step.stop)])
    if(!turn || !after) continue
    const {edge,reverse}=turn
    if(edge.start && edge.end) {
      if(step.room.layerId===props.layer.id) draw([...coord(step.room),...(reverse?edge.end:edge.start)],true)
      if(after.room.layerId===props.layer.id) draw([...(reverse?edge.start:edge.end),...coord(after.room)])
    } else if(step.room.layerId===props.layer.id) {
      const via=edge.via || []
      const bends:number[]=[]
      if(reverse) for(let j=via.length-2;j>=0;j-=2) bends.push(via[j]!,via[j+1]!)
      else bends.push(...via)
      draw([...coord(step.room),...bends,...coord(after.room)],true)
    }
  }
  return result.sort((a,b)=>Number(a.active)-Number(b.active))
})
const endPoint=computed(()=>{
  const step=props.steps[props.index]
  if(!step?.turn || step.room.layerId!==props.layer.id) return ''
  const xy=step.turn.reverse?step.turn.edge.end:step.turn.edge.start
  return xy?`translate(${xy.join(' ')})`:''
})
</script>

<style scoped>
.bf-plane { position:relative; isolation:isolate; container-type:inline-size; height:clamp(450px,67vh,710px); background-color:#10171e; background-image:linear-gradient(#b0d8ee0c 1px,transparent 1px),linear-gradient(90deg,#b0d8ee0c 1px,transparent 1px),radial-gradient(#859fbc33 .75px,transparent .85px); background-size:72px 72px,72px 72px,12px 12px; background-position:center; overflow:hidden; border-radius:8px; border:1px solid var(--line-strong); color:#f3f6fa }
.bf-plane.ship { height:clamp(310px,43vh,465px); }
.bf-field,.bf-art { position:absolute; inset:0; width:100%; height:100%; touch-action:none; user-select:none; cursor:grab; }
.bf-field:focus-visible { outline:2px solid #efb251; outline-offset:-3px }
.bf-footprint { cursor:pointer; fill:transparent; stroke:transparent; stroke-width:2; vector-effect:non-scaling-stroke }
.bf-footprint:hover { fill:#fff2; stroke:#f2e7c989 }
.bf-footprint.match { fill:#ffce6e1c; stroke:#ffd575; stroke-dasharray:5 4 }
.bf-footprint.chosen { fill:#ffc95b39; stroke:#ffdb80; stroke-dasharray:none; }
.is-grabbed .bf-field * { cursor:grabbing; }
.bf-route-line { fill:none; stroke:#7bf7dc; stroke-opacity:.85; pointer-events:none; }
.bf-route-line path { vector-effect:non-scaling-stroke; stroke-width:3.5; stroke-linejoin:round; stroke-linecap:round; stroke-dasharray:6 6 }
.bf-route-line .shadow { stroke:#09151c; stroke-width:7; stroke-dasharray:none; }
.bf-route-line.current { stroke:#ffdc83; stroke-opacity:1 }
.bf-route-line.current path { stroke-dasharray:none; }
.bf-field button { position:absolute; transform:translate(-50%,-50%); padding:0; display:grid; place-items:center; cursor:pointer; color:inherit; }
.bf-field button:is(:hover,:focus-visible) { z-index:4; outline:2px solid #fff; outline-offset:2px; }
.bf-point { --pin:29px; background:none; border:0; border-radius:50%; width:32px; height:32px; z-index:2; }
.bf-point:is(.chosen,.hot) { outline:2px solid #ffc649; outline-offset:1px; background:#161d24; }
.bf-point.chosen { box-shadow:0 0 0 6px #ffe58b46; }
.bf-point .bf-stack { position:absolute; right:-6px; top:-4px; color:#131820; background:#fff; font:bold 11px/16px "IBM Plex Mono",monospace; padding:0 4px; min-width:18px; border-radius:15px; border:1px solid #090f14; }
.bf-point .bf-stack.bf-checked { background:#7bf7bd; padding:2px; min-width:0; }
.bf-point .bf-checked svg { display:block; width:12px; height:12px; stroke-width:3.5; }
.bf-plane .bf-leads { position:absolute; inset:0; height:100%; width:100%; pointer-events:none; --down:#ffcd75; --up:#87e2ff; }
.bf-leads g { color:var(--down); }
.bf-leads g.up { color:var(--up); }
.bf-leads path { stroke:currentColor; fill:none; stroke-width:1.5; stroke-dasharray:4 3; }
.bf-leads circle { fill:currentColor; stroke:#0e1419; stroke-width:1.5; }
.bf-field .bf-jump { display:flex; align-items:center; justify-content:center; width:44px; height:28px; gap:3px; font:650 12px/1 "IBM Plex Mono",monospace; background:#17202b; border:1px solid currentColor; border-radius:6px; color:#ffcd75; z-index:1; }
.bf-field .bf-jump.up { color:#87e2ff; }
.bf-field .bf-jump span { font-family:system-ui,sans-serif; font-size:15px; }
.bf-field .bf-room { font:600 14px/1.18 "Barlow Condensed",sans-serif; background:#10161be8; border:1px solid #78848d; border-radius:4px; white-space:nowrap; padding:2px 6px; box-shadow:0 2px 5px #0007; }
.bf-room.hot { color:#ffda86; border-color:#ffbf56; }
.bf-controls { position:absolute; display:grid; top:10px; right:10px; gap:4px; z-index:5; }
.bf-controls button,.bf-zones button { display:grid; place-items:center; width:36px; height:36px; border:1px solid #53606a; border-radius:5px; background:#131b21f2; color:#f9fafc; cursor:pointer; }
.bf-controls button:disabled { opacity:.53; cursor:default; }
.bf-controls button:hover,.bf-zones button:hover { color:#ffca69; border-color:currentColor; }
.bf-controls svg { width:17px; height:17px; }
.bf-plane .bf-finder { position:absolute; top:11px; left:50%; transform:translateX(-50%); background:#0b1119dd; border-radius:8px; padding:3px 5px; width:min(206px,65%); cursor:crosshair; }
.bf-finder svg { width:100%; height:32px; display:block; }
.bf-zones { position:absolute; bottom:10px; left:50%; transform:translateX(-50%); display:flex; z-index:5; gap:3px; }
.bf-zones button { width:auto; padding:0 .8rem; height:32px; font-weight:600; font-size:.78rem; }
.bf-scale { position:absolute; left:10px; bottom:12px; pointer-events:none; font:500 11px/1.2 "IBM Plex Mono",monospace; color:#a6bac9; }
@container(max-width:550px) {
  .bf-controls { grid-auto-flow:column; }
  .bf-plane .bf-finder { left:7px; top:7px; transform:none; width:min(206px,100% - 188px); height:36px; padding:2px 3px; }
}
@media(max-width:740px) {
  .bf-plane { height:clamp(310px,51svh,460px) }
  .bf-plane.ship { height:clamp(289px,41svh,410px) }
  .bf-controls { top:6px; right:6px; }
  .bf-scale { display:none; }
  .bf-point { --pin:27px; }
  .bf-field .bf-room { font-size:13px; }
}
</style>
