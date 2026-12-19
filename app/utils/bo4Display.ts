import type { FloorLink, MapLocation } from '~/types/map'
import { typeInfo } from './mapFilters.mjs'

export type Turn = { edge:FloorLink, from:string, to:string, reverse:boolean }
export type WalkStep = {room: MapLocation, stop?:MapLocation, turn?:Turn}

export const groups = [
  { id:'setup', name:'Power & PaP', types:['power-switch','generator','pack-a-punch','spawn-area','upgrade-station','armor-station'] },
  { id:'perks', name:'Perks', types:['perk-machine','perk-reward'] },
  { id:'weapons', name:'Weapons', types:['wall-buy','mystery-box','weapon-crate','ammo-cache','power-up'] },
  { id:'craft', name:'Crafting', types:['workbench','buildable-part','crafting-table'] },
  { id:'travel', name:'Travel', types:['portal','teleporter','zipline','fast-travel','launch-pad','entry-point','door-buy'] },
  { id:'quest', name:'Quests', types:['quest-item','quest-mechanism','ritual-site','code-symbol','clue','spectral-bird','ice-block','perk-fish','challenge-starter','music-item','boss-arena','key','doghouse','radio','collectible','orb','trap','npc','reference-landmark'] },
]
const custom: Record<string, string> = {
  'entry-point':'Stairs & crossings', 'perk-machine':'Perk locations', 'spawn-area':'Starting locations',
  'collectible':'Skulls', 'workbench':'Workbenches', 'boss-arena':'Boss entrances', 'quest-mechanism':'Mechanisms',
}
export const labelFor = (type:string) => custom[type] || typeInfo(type).label
export const styleFor:Record<string,[string,string]> = {
  'named-area':['#e6edf5','disc'], 'spawn-area':['#ffffff','shield'],
  'power-switch':['#71eda2','disc'], 'pack-a-punch':['#ffca50','badge'], generator:['#71eda2','tile'],
  'perk-machine':['#52ceff','shield'], 'perk-reward':['#52ceff','disc'],
  'wall-buy':['#ffa258','tile'], 'mystery-box':['#d29aff','badge'], 'weapon-crate':['#ffbc78','badge'],
  workbench:['#6ff1cc','tile'], 'buildable-part':['#90efae','disc'],
  'fast-travel':['#73e5fa','arrow'], 'entry-point':['#e8eef3','tile'], portal:['#ed97ff','disc'],
  teleporter:['#78ddff','disc'], zipline:['#72ebed','arrow'], 'launch-pad':['#75e7ea','arrow'],
  'quest-mechanism':['#ffd76d','tile'], 'quest-item':['#ff8ac5','badge'], 'ritual-site':['#ff9477','shield'],
  'spectral-bird':['#82c8ff','badge'], key:['#ffdc63','tile'], orb:['#fa8899','disc'], 'door-buy':['#ffb783','tile'],
  'ice-block':['#9edfff','tile'], 'perk-fish':['#78e2f3','disc'], collectible:['#b6e5fd','shield'], npc:['#ace1eb','disc'], doghouse:['#ff9275','tile'], 'power-up':['#a8f0a1','badge'],
  'code-symbol':['#ffa1da','disc'], 'music-item':['#d6a4ff','disc'], clue:['#d4beff','tile'],
  'challenge-starter':['#ffe07b','shield'], trap:['#ff7766','badge'], 'boss-arena':['#ff766b','shield'],
}

export function fold(s:string) {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/pack[\s-]?a[\s-]?punch/g,'pap').replace(/[^a-z0-9]+/g,'')
}

// Rank exact HUD names before items in the room, and descriptions last.
export function searchPlan(locations:MapLocation[],text:string,rooms:Map<string,MapLocation>) {
  const level=locations.some(l=>l.footprintIds) && text.trim().match(/^(?:(?:level|deck)\s*)?([+\-−]?\d)(?:\s+|$)/i)
  if(level) {
    const number=Number(level[1]!.replace('−','-'))
    locations=locations.filter(l=>l.layerId==='level-'+(number<0?'minus-':'')+Math.abs(number))
    text=text.trim().slice(level[0].length)
    if(!text) return locations.slice().sort((a,b)=>Number(!!b.shape)-Number(!!a.shape))
  }
  const full=fold(text)
  const terms=text.trim().split(/\s+/).map(fold).filter(Boolean)
  if (!full || !terms.length) return []
  // A HUD room name means “here”. Exclude other rooms that simply mention
  // this one in their exit instructions, including the far end of portals.
  const exact=locations.filter(l=>l.shape && fold(l.label)===full)
  if (exact.length) {
    const inRoom=new Set(exact.map(l=>l.room))
    locations=locations.filter(l=>inRoom.has(l.room))
  }
  return locations.map(l=>{
    const name=fold(l.label), room=rooms.get(l.room!)
    const subject=fold([l.label,l.short,l.aliases,room?.label,room?.short,room?.aliases,labelFor(l.typeId!)].join(' '))
    const index=subject+fold(l.floor||'')+fold(l.description)
    const rank=name===full ? 0 : name.includes(full) ? 1 : subject.includes(full) ? 2 : terms.every(t=>subject.includes(t)) ? 3 : terms.every(t=>index.includes(t)) ? 4 : 5
    return {l,rank}
  }).filter(o=>o.rank<5).sort((a,b)=>a.rank-b.rank || Number(!!b.l.shape)-Number(!!a.l.shape)).map(o=>o.l)
}
