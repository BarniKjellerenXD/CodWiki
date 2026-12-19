import assert from 'node:assert/strict'
import { mapTypes } from '../../../app/utils/mapFilters.mjs'
import { renderDeck } from './draw.mjs'

const slugs = ['ix', 'voyage-of-despair', 'blood-of-the-dead', 'classified', 'dead-of-the-night', 'ancient-evil', 'alpha-omega', 'tag-der-toten']
const videos = ['dy3DHzd885o','8hGYETQ89hw','zcpc4crEyzc','OVKxASPJQII','P6OHnXQIwCM','8jovR3YeNng','bt3loRgocIk','fBugCQVMZb4','T1W2yltkGSc','zaZ_W8f99rE','V8WESajFbF4','r0lxoMyWAEM']
const youtube = n => 'https://www.youtube.com/watch?v=' + videos[n - 1]
const list = s => Array.isArray(s) ? s : s.split(' ').filter(Boolean)
const normalized = (v, size) => Number((v / size).toFixed(6))
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/,'')
const main = new Set(['power-switch','pack-a-punch','perk-machine','workbench','spawn-area','challenge-starter','mystery-box','generator'])
const methods = { stairs:'entry-point', ladder:'entry-point', drop:'entry-point', lift:'fast-travel', gondola:'fast-travel', bridge:'entry-point', passage:'entry-point', ramp:'entry-point', portal:'portal', teleporter:'teleporter', zipline:'zipline', launch:'launch-pad', ride:'fast-travel', tunnel:'fast-travel' }
const typeGroups = { area:['named-area'], upgrade:['power-switch','pack-a-punch','generator'], equipment:['workbench','buildable-part'], perk:['perk-machine','perk-reward'], weapon:['mystery-box','weapon-crate','wall-buy'], travel:[...Object.values(methods),'door-buy'] }
const category = type => Object.keys(typeGroups).find(k => typeGroups[k].includes(type)) || 'quest'

// All coordinates use the same viewBox as the floor artwork. Anchors inside
// rooms are for picking and routing. They are not surveyed object positions.
export function atlas(guide, { start, width=1100, height=800, orientation, note, theme='stone', cutaway }) {
  const { id, name } = guide
  const index = slugs.indexOf(id.slice(4)) + 1
  assert(index, id)
  const rooms = new Map(), layers = [], locations = [], links = [], runs = [], targets = [], quickLinks = {}
  const steps = new Map([...guide.phases, ...guide.sidePhases].flatMap(phase => phase.steps.map(step => [step.id, {step, phase}])))
  const sources = [
    {name: index === 8 ? 'Ace RayZ · Tag der Toten' : 'Doughnuts · Zombies 101', url:youtube(index)},
    {name:`CodZMWiki · ${name} guide`,url:`/guides/${id}`},
  ]
  if (index===8) sources.push({name:'SirBroski · Map tour',url:youtube(9)},{name:'NoobeyGaming · Facility access',url:youtube(10)},
    {name:'Hectic Kebabs · Going Green',url:youtube(11)},{name:'MrRoflWaffles · Main quest',url:youtube(12)})
  const cite = (title,url) => { sources.push({name:title,url}); return url }
  const ref = value => {
    if (typeof value === 'number') return `${youtube(index)}&t=${value}s`
    if (Array.isArray(value)) return `${youtube(value[0])}&t=${value[1]}s`
    if (value?.startsWith('https:') || value?.startsWith('/guides/')) return value
    assert(steps.has(value), `${id} unknown source ${value}`)
    return `/guides/${id}#guide-step-${value}`
  }
  const get = key => { assert(rooms.has(key), `${id} unknown room ${key}`); return rooms.get(key) }
  const find = key => locations.find(l => l.id === key)
  const art = new Map()
  let layer
  function level(key,label,help,options={}) {
    layer = {id:key,label,width,height,note:help,...options}
    layers.push(layer)
    art.set(key, {underlay:[],details:[],rooms:[]})
  }
  function detail(svg,behind=false) {
    art.get(layer.id)[behind?'underlay':'details'].push(svg)
  }
  function position(key,x,y) {
    const {floor,profile} = get(key)
    assert(x>0 && y>0 && x<floor.width && y<floor.height,`${id}/${key}: ${x},${y} outside floor`)
    return {room:key,layerId:floor.id,floor:floor.label,x:normalized(x,floor.width),y:normalized(y,floor.height),...profile}
  }
  function room(key,label,x,y,shape,description,source,options={}) {
    assert(!rooms.has(key), `duplicate room ${id}/${key}`)
    const {tone, short, aliases, slice, priority, anchor} = options
    const roomId = `area-${key}`
    const profile = {}
    if(cutaway) {
      const f = cutaway.footprints.find(f=>f.id===slice)
      assert(f,`missing profile match ${key}/${slice}`)
      profile.roomIds = [f.roomId]
      profile.footprintIds = [f.id]
    }
    rooms.set(key,{key, label, x, y, floor:layer, profile, source:ref(source)})
    art.get(layer.id).rooms.push({shape,tone})
    locations.push({id:roomId,label,...position(key,x,y),shape,short,aliases,priority,anchor,
      typeId:'named-area',category:'area',precision:'area',description,source:ref(source),activityIds:['navigation']})
  }
  function pin(key,typeId,r,x,y,label,description,source,options={}) {
    assert(Object.hasOwn(mapTypes,typeId),`${id}/${key} unknown pin type ${typeId}`)
    const opts = typeof options==='string' ? {availability:options} : options
    const loc = {id:key,label,...position(r,x,y),category:category(typeId),typeId,
      availability:'fixed',precision:'area',description,source:ref(source),
      overview:main.has(typeId),...opts}
    if (loc.roomWide) { delete loc.footprintIds; delete loc.roomWide }
    locations.push(loc)
    return key
  }
  function pack(type, rows) { return rows.map(([key,...args])=>pin(key,type,...args)) }
  function wall(rows, fallback) {
    return rows.map(([weapon,r,x,y,source=fallback,hint,key])=>
      pin(key||'wall-'+slug(weapon),'wall-buy',r,x,y,weapon,hint||`Look for the ${weapon} wall outline in ${get(r).label}.`,source))
  }
  function boxes(rows,fallback) {
    return rows.map(([r,x,y,source=fallback,hint,key])=>
      pin(key||`box-${r}`,'mystery-box',r,x,y,`Mystery Box · ${get(r).label}`,hint||'Possible box site. Check the beam for the active location.',source,'candidate'))
  }
  function perks(rows,fallback) {
    return rows.map(([slot,r,x,y,source=fallback,hint])=>
      pin('perk-'+slug(slot),'perk-machine',r,x,y,slot,hint||`The ${slot} slot serves the perk assigned in your loadout.`,source))
  }
  function way(from,to,via=[],note='',options={}) {
    const a=get(from),b=get(to)
    assert(a.floor===b.floor,`Use a transition between levels ${from} → ${to}`)
    const {source=b.source,kind='walk',...opts}=options
    links.push({id:`${from}-${to}`,from,to,kind,via,note,source:ref(source),...opts})
  }
  function join(names,notes='',options={}) {
    const path = list(names)
    for (let i=1;i<path.length;i++) way(path[i-1],path[i],[],notes,options)
  }
  // Unlike a regular walkway this ends at two explicit, independently placed
  // landings. The space between the landings is never painted as a corridor.
  function link(from,to,kind,start,end,note,source,options={}) {
    const a=get(from), b=get(to)
    const {title=kind[0].toUpperCase()+kind.slice(1), key=`${from}-${to}`, noPin, ...opts}=options
    const edge = {id:key,from,to,kind,start,end,note,title,source:ref(source),...opts}
    links.push(edge)
    if (!noPin) {
      const mark = (r,other,xy,reverse) => {
        const same = a.floor===b.floor
        const destination = same ? other.label : `${other.label} · ${other.floor.label}`
        pin(`via-${key}${reverse?'-return':''}`,methods[kind],r.key,...xy,`${title} → ${destination}`,note||`Continue to ${destination}.`,source,
          {linkId:key,availability:opts.requires?'conditional':'fixed',overview:!['stairs','ladder','ramp','drop','passage','bridge'].includes(kind)})
      }
      mark(a,b,start,false)
      if(!opts.oneWay) mark(b,a,end,true)
    }
    return key
  }
  // Some landmarks and instructions depend on which end you enter from.
  function reverseNotes(notes) {
    for(const [ids,description] of Object.entries(notes)) for(const key of list(ids)) {
      const e=links.find(edge=>edge.id===key)
      assert(e && !e.oneWay && !e.reverseNote, `Unknown or directed link ${key} in ${id}`)
      e.reverseNote=description
      const landing=find('via-'+key+'-return')
      if(landing) landing.description=description
    }
  }
  function run(title,stops,note,options={}) {
    runs.push({title,stops:list(stops),note,...options})
  }
  function group(key,title,members,kind='area') {
    const locationIds=[...new Set(list(members))]
    targets.push({id:key,title,kind,locationIds})
    return locationIds
  }
  function bind(stepNames,members,kind='area') {
    for (const stepName of list(stepNames)) {
      assert(steps.has(stepName),`unknown guide step ${id}/${stepName}`)
      const {step,phase}=steps.get(stepName)
      const target=`guide-${stepName}`
      const locs=group(target,step.quick || phase.title,members,kind)
      targets.at(-1).guideAnchor=`guide-step-${stepName}`
      quickLinks[stepName]=target
      const activity = guide.phases.includes(phase)?'main-quest':'side-quests'
      for(const key of locs) {
        const l=find(key)
        assert(l,`unknown guide pin ${id}/${stepName}/${key}`)
        l.activityIds=[...new Set([...(l.activityIds||[]),activity])]
      }
    }
  }
  // Shortcuts cut across the physical type filters. For example, a shield
  // search needs all the part candidates plus the right workbench.
  const filters=[]
  function set(label,patterns) {
    const locationIds=new Set()
    for(const pattern of list(patterns)) {
      const matched=locations.filter(l=>pattern.endsWith('*') ? l.id.startsWith(pattern.slice(0,-1)) : l.id===pattern)
      assert(matched.length && matched.every(l=>!l.shape),`${id}: invalid pin set ${label} / ${pattern}`)
      matched.forEach(l=>locationIds.add(l.id))
    }
    filters.push({id:slug(label),label,locationIds:[...locationIds]})
  }
  function finish() {
    const defaultLayer=get(start).floor.id
    const floorplan={start,orientation,links,runs}
    const images={}
    for (const l of layers) {
      l.image=`/maps/${id}/${l.id===defaultLayer?'overview':l.id}.svg`
      images[l.image]=renderDeck({name,layer:l,theme,art:art.get(l.id),rooms,links})
    }
    for(const set of [layers,links,[...locations,...targets]]) {
      const keys = new Set()
      for (const obj of set) {
        assert(/^[a-z0-9-]+$/.test(obj.id) && !keys.has(obj.id),`${id} check id: ${obj.id}`)
        keys.add(obj.id)
      }
    }
    for (const {stops} of runs) for(const stop of stops) assert(find(stop),`${id} run stop ${stop}`)
    for (const t of targets) for(const key of t.locationIds) assert(find(key),`${id} target ${key}`)
    const filterGroups=filters.length?[{id:'sets',label:'Pin sets',defaultFilter:filters[0].id,filters}]:undefined
    const data = {id,name,defaultLayer,coverage:{kind:'schematic',note},sources,layers,locations,targets,quickLinks,floorplan,cutaway,filterGroups}
    return {data,images}
  }
  return {level, room, way, link, join, detail, pin, pack, wall, boxes, perks, run, bind, group, cite, reverseNotes, set, finish}
}
