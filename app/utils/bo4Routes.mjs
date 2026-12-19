/**
 * Routes describe room order, never measured distances. A new game may need
 * doors opened. Do not assume a reversed drop or an uncertain portal arrival.
 * @typedef {import('../types/map').FloorLink} FloorLink
 * @typedef {{fast?:boolean,gates?:boolean,amplified?:boolean,machinery?:boolean,cargo?:boolean,preferred?:string[],walkingOnly?:boolean,scripted?:boolean}} RouteOptions
 * @typedef {{edge:FloorLink, from:string, to:string, reverse:boolean}} Turn
 */
export const optionalTravel = edge => ['portal','teleporter','ride','tunnel','launch','zipline','gondola'].includes(edge.kind)

/** @param {FloorLink[]} links @param {string} room @returns {Turn[]} */
export function exitsFrom(links, room) {
  return links.flatMap(edge=>{
    if (edge.from===room) return [{edge,from:room,to:edge.to,reverse:false}]
    if (edge.to===room && !edge.oneWay) return [{edge,from:room,to:edge.from,reverse:true}]
    return []
  })
}

/** @param {FloorLink[]} links @param {string} start @param {string} end
 * @param {RouteOptions} [options] @returns {Turn[] | null} */
export function routeBetween(links,start,end,{fast=false,gates=false,amplified=false,machinery=false,cargo=false}={}) {
  const scores=new Map([[start,0]])
  /** @type {Map<string,Turn>} */
  const parents=new Map()
  const queue=new Set([start])
  while(queue.size) {
    const here=[...queue].sort((a,b)=>scores.get(a)-scores.get(b))[0]
    if(here===end) {
      const result=[]
      let cursor=end
      while(cursor!==start) {
        const turn=parents.get(cursor)
        result.unshift(turn)
        cursor=turn.from
      }
      return result
    }
    queue.delete(here)
    for(const turn of exitsFrom(links,here)) {
      const {edge,to}=turn
      // Special destinations such as the offshore machine have a timed
      // return. Never send a player there as a shortcut across the ship.
      if (edge.destinationOnly===true && to!==end) continue
      if (Array.isArray(edge.destinationOnly) && !edge.destinationOnly.includes(end)) continue
      if (edge.drain && (!machinery || (edge.drain==='both' && !cargo))) continue
      if (edge.when && edge.when!==(amplified?'after':'before')) continue
      if (edge.arrivals?.length || (!fast && optionalTravel(edge) && !edge.essential)) continue
      if (!gates && edge.requires && edge.gate && !edge.essential) continue
      // Break ties in favor of walking, then ordinary stairs over drops.
      const score=scores.get(here)+1+(optionalTravel(edge) ? .6 : edge.kind==='drop' ? .35 : edge.start ? .15 : 0)
      if (score >= (scores.get(to)??Infinity)) continue
      scores.set(to,score)
      parents.set(to,turn)
      queue.add(to)
    }
  }
  return null
}

/** @param {import('../types/map').MapDataset} data @param {string[]} ids
 * @param {RouteOptions} options */
export function routeStops(data,ids,options={}) {
  const locations=new Map(data.locations.map(item=>[item.id,item]))
  const rooms=new Map(data.locations.filter(l=>l.shape).map(l=>[l.room,l]))
  const requested=ids.map(id=>locations.get(id))
  if (requested.length<2 || requested.some(l=>!l?.room || !rooms.has(l.room))) return null
  /** @type {{room:import('../types/map').MapLocation,stop?:import('../types/map').MapLocation,turn?:Turn}[]} */
  const steps=[]
  if(options.scripted) {
    for(const stop of requested) steps.push({room:rooms.get(stop.room),stop})
    return steps
  }
  // Stable order breaks ties between parallel stairs without changing any
  // other route or making a locked door usable.
  const preferred=new Set(options.preferred)
  const links=preferred.size?[...data.floorplan.links].sort((a,b)=>Number(preferred.has(b.id))-Number(preferred.has(a.id))):data.floorplan.links
  if(options.walkingOnly) options={...options,fast:false}
  steps.push({room:rooms.get(requested[0].room),stop:requested[0]})
  for(let i=1;i<requested.length;i++) {
    const stop=requested[i]
    const path=routeBetween(links,requested[i-1].room,stop.room,options)
    if(!path) return null
    if(path.length===0) steps.push({room:rooms.get(stop.room)})
    for (const turn of path) {
      steps.at(-1).turn=turn
      steps.push({room:rooms.get(turn.to)})
    }
    steps.at(-1).stop=stop
  }
  return steps
}
