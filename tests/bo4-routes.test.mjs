import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { expansionGuides } from '../shared/expansion-guides.mjs'
import { routeBetween, routeStops, exitsFrom, optionalTravel } from '../app/utils/bo4Routes.mjs'

const read = path => fs.readFileSync(new URL('../'+path,import.meta.url),'utf8').replaceAll('\r\n','\n')
const maps = [
  ['ix','ix'],['voyage-of-despair','voyage'],['blood-of-the-dead','blood'],['classified','classified'],
  ['dead-of-the-night','night'],['ancient-evil','ancient'],['alpha-omega','alpha'],['tag-der-toten','tag'],
]
const data = Object.fromEntries(maps.map(([slug,key])=>[key,JSON.parse(read(`app/data/maps/bo4-${slug}.json`))]))
const walk = (map,from,to,options) => routeBetween(map.floorplan.links,from,to,options)?.map(s=>s.to)
const reference = /^https:\/\/|^\/guides\/bo4-/
for (const [slug,key] of maps) {
  const d=data[key]
  const {links,runs,start}=d.floorplan
  const guide=expansionGuides.find(g=>g.id===d.id)
  const rooms=new Map(d.locations.filter(l=>l.shape).map(l=>[l.room,l]))
  const layers=new Map(d.layers.map(l=>[l.id,l]))

  test(`${slug} generator reproduces the public dataset and every overhead`, async()=>{
    const result=(await import(`../scripts/lib/bo4/${key}.mjs`)).default(guide)
    assert.deepEqual(JSON.parse(JSON.stringify(result.data)),d)
    assert.equal(Object.keys(result.images).length,d.layers.length)
    for(const floor of d.layers) {
      const svg=read('public'+floor.image)
      assert.equal(svg,result.images[floor.image])
      assert.ok(svg.includes(`viewBox="0 0 ${floor.width} ${floor.height}"`))
      assert.doesNotMatch(svg,/NaN|undefined|<script|<image|<foreignObject/)
      assert.ok(d.locations.some(l=>l.shape && l.layerId===floor.id))
    }
    assert.equal(rooms.get(start).layerId,d.defaultLayer)
    for (const source of d.sources) assert.ok(read(`public/maps/${d.id}/SOURCE.txt`).includes(source.url))
  })

  test(`${slug} searchable pins, room landings and guide links resolve`,()=>{
    const byId=new Map(d.locations.map(l=>[l.id,l]))
    const linksById=new Map(links.map(e=>[e.id,e]))
    for(const l of d.locations) {
      assert.ok(rooms.has(l.room),l.id)
      assert.equal(l.layerId,rooms.get(l.room).layerId,l.id)
      assert.match(l.source,reference,l.id)
      assert.equal(l.precision,'area',l.id)
      if(l.linkId) {
        const e=linksById.get(l.linkId)
        assert.ok(e,l.id)
        assert.ok(e.from===l.room || (e.to===l.room&&!e.oneWay),l.id)
        const pt=e.from===l.room?e.start:e.end
        const layer=layers.get(l.layerId)
        assert.ok(Math.abs(pt[0]-l.x*layer.width)<.01 && Math.abs(pt[1]-l.y*layer.height)<.01,l.id)
      }
    }
    const authored=[...guide.phases,...guide.sidePhases].flatMap(p=>p.steps.map(s=>s.id))
    assert.deepEqual(Object.keys(d.quickLinks).sort(),authored.sort())
    for(const id of authored) {
      const target=d.targets.find(t=>t.id===d.quickLinks[id])
      assert.equal(target.guideAnchor,'guide-step-'+id)
      assert.ok(target.locationIds.length && target.locationIds.every(ref=>byId.has(ref)),id)
    }
  })

  test(`${slug} pin sets isolate actual items from the map and group the matching workbenches`,()=>{
    const sets=d.filterGroups.find(g=>g.id==='sets')
    assert.ok(sets.filters.length>=7)
    assert.equal(new Set(sets.filters.map(f=>f.id)).size,sets.filters.length)
    assert.ok(sets.filters.some(f=>f.id===sets.defaultFilter))
    const pins=new Map(d.locations.filter(l=>!l.shape&&!l.linkId).map(l=>[l.id,l]))
    for(const f of sets.filters) {
      assert.ok(f.label&&f.locationIds.length>1)
      assert.equal(new Set(f.locationIds).size,f.locationIds.length)
      assert.ok(f.locationIds.every(id=>pins.has(id)),f.id)
    }
    const shield=sets.filters[0].locationIds.map(id=>pins.get(id).typeId)
    assert.ok(shield.includes('workbench')&&shield.includes('buildable-part'))
  })

  test(`${slug} doors, directed travel and presets are traversable`,()=>{
    for(const e of links) {
      assert.match(e.source,reference,e.id)
      assert.ok(rooms.has(e.from)&&rooms.has(e.to)&&e.from!==e.to,e.id)
      const a=rooms.get(e.from),b=rooms.get(e.to)
      assert.equal(exitsFrom(links,e.to).some(t=>t.edge===e),!e.oneWay,e.id)
      if(e.start) {
        for(const [r,[x,y]] of [[a,e.start],[b,e.end]]) {
          const l=layers.get(r.layerId)
          assert.ok(x>0 && x<l.width && y>0 && y<l.height,e.id)
        }
      } else {
        assert.equal(a.layerId,b.layerId,e.id)
        assert.ok(e.via.length%2===0 && e.via.every(Number.isFinite),e.id)
      }
      for(const dest of e.arrivals||[]) assert.ok(rooms.has(dest))
    }
    for(const [room,l] of rooms) {
      const forwards=routeBetween(links,start,room,{amplified:l.layerId==='lake'})
      assert.ok(forwards,`${start} to ${room}`)
      assert.ok(forwards.every(t=>!t.edge.arrivals && (!optionalTravel(t.edge)||t.edge.essential)))
      if(layers.get(l.layerId).encounter) {
        assert.equal(walk(d,room,start,{fast:true,gates:true}),undefined,`No ordinary exit from ${room}`)
        continue
      }
      assert.ok(walk(d,room,start,{amplified:true}),`${room} to ${start}`)
    }
    for(const p of runs) {
      for(const fast of [false,true]) {
        const steps=routeStops(d,p.stops,{...p,fast})
        assert.ok(steps?.length,p.title)
        assert.deepEqual(steps.flatMap(s=>s.stop?[s.stop.id]:[]),p.stops,p.title)
        for(const [i,s] of steps.entries()) {
          const next=steps[i+1]
          if(!s.turn) {
            assert.ok(!next||s.room===next.room||p.scripted,p.title)
            continue
          }
          assert.equal(s.turn.from,s.room.room)
          assert.equal(s.turn.to,next.room.room)
          assert.ok(!s.turn.edge.oneWay||!s.turn.reverse,p.title)
          assert.ok(!s.turn.edge.arrivals?.length,p.title)
        }
      }
    }
  })
}

test('Voyage keeps drops directed and separates the two flooded branches',()=>{
  const d=data.voyage
  assert.equal(d.layers.length,9)
  const portals=d.floorplan.links.filter(e=>e.kind==='portal')
  assert.equal(portals.filter(e=>!e.alternateOf).length,8)
  assert.equal(portals.filter(e=>e.alternateOf).length,2)
  assert.equal(d.floorplan.links.filter(e=>e.arrivals).length,0)
  const dry={fast:true,cargo:true,machinery:true}
  for(const e of portals) {
    const arrow=d.cutaway.connections.find(c=>c.id===e.id)
    assert.deepEqual(arrow.from,d.locations.find(l=>l.shape&&l.room===e.from).footprintIds)
    assert.deepEqual(arrow.to,d.locations.find(l=>l.shape&&l.room===e.to).footprintIds)
    assert.equal(arrow.direction,'forward')
    assert.equal(arrow.cost,500)
    if(e.alternateOf) assert.deepEqual(e.start,portals.find(p=>p.id===e.alternateOf).start)
  }
  assert.deepEqual(walk(d,'forecastle','poop-deck',{fast:true}),['poop-deck'])
  assert.deepEqual(walk(d,'sentinel-deck','boat-deck',{fast:true}),['boat-deck'])
  assert.deepEqual(walk(d,'mid-deck','engine-floor',dry),['engine-floor'])
  assert.deepEqual(walk(d,'cargo-hold','boiler-room',dry),['boiler-room'])
  assert.deepEqual(walk(d,'boiler-room','lower-grand-staircase-cabins',dry),['lower-grand-staircase-cabins'])
  assert.ok(walk(d,'cargo-hold','boiler-room',{fast:true,machinery:true}).length>1)
  assert.ok(walk(d,'mid-deck','engine-floor',{fast:true,cargo:true}).length>1)
  assert.deepEqual(walk(d,'bow-low','mail-rooms'),['mail-rooms'])
  assert.deepEqual(walk(d,'mail-rooms','bow-low'),['mail-steps','bow-low'])
  assert.deepEqual(walk(d,'3rd-class-berths','provisions'),['provisions'])
  assert.deepEqual(walk(d,'provisions','3rd-class-berths'),['berths-steps','3rd-class-berths'])
  const walkBack=walk(d,'turbine-room','cargo-hold')
  for(const room of ['engine-top','provisions','3rd-class-berths','state-rooms','mail-rooms']) assert.ok(walkBack.includes(room),room)
  assert.deepEqual(walk(d,'turbine-room','cargo-hold',dry),['cargo-hold'])
  const pap=d.floorplan.runs.find(p=>p.title.startsWith('Four Pack'))
  const fast=routeStops(d,pap.stops,dry)
  assert.equal(fast.length,11)
  assert.equal(fast.reduce((sum,x)=>sum+(x.turn?.edge.cost||0),0),2500)
  assert.equal(routeStops(d,pap.stops,{}).length,34)
  assert.ok(fast.length<routeStops(d,pap.stops,{}).length)
  assert.equal(fast.at(-1).stop.id,'pap-stairs')
  assert.ok(fast.every(s=>!s.turn?.edge.arrivals))
  assert.ok(d.cutaway.footprints.every(f=>d.locations.some(l=>l.shape&&l.layerId===f.levelId&&l.footprintIds.includes(f.id))))
})

test('Ice sprint stays on the port stairs and the Eye fight has no invented deck crossings',()=>{
  const d=data.voyage
  const ice=d.floorplan.runs.find(p=>p.walkingOnly)
  const route=routeStops(d,ice.stops,{...ice,fast:true,cargo:true,machinery:true})
  const used=route.flatMap(s=>s.turn?[s.turn.edge.id]:[])
  assert.deepEqual(used.filter(id=>ice.preferred.includes(id)),ice.preferred)
  assert.ok(route.every(s=>!s.turn || !optionalTravel(s.turn.edge)))
  assert.equal(route.filter(s=>s.stop?.typeId==='ice-block').length,8)
  assert.equal(route.at(-1).stop.id,'ice')
  const fight=d.floorplan.runs.find(p=>p.scripted)
  const waves=routeStops(d,fight.stops,fight)
  assert.deepEqual(waves.map(w=>w.room.room),['poop-deck','engine-room','state-rooms','promenade-starboard-deck','poop-deck'])
  assert.ok(waves.every(w=>w.stop&&!w.turn))
})

test('Classified responds to the amplifier and never assumes a random pad destination',()=>{
  assert.equal(walk(data.classified,'war','groom'),undefined)
  assert.deepEqual(walk(data.classified,'war','panic'),['panic'])
  assert.deepEqual(walk(data.classified,'war','groom',{amplified:true}),['groom'])
  assert.deepEqual(walk(data.classified,'war','panic',{amplified:true}),['server','panic'])
})

test('IX gates are optional shortcuts and the Olympus arrival is terminal',()=>{
  assert.ok(walk(data.ix,'oz','temple').length>1)
  assert.deepEqual(walk(data.ix,'oz','temple',{gates:true}),['temple'])
  assert.equal(walk(data.ancient,'olympus','center',{fast:true}),undefined)
})

test('Boss arenas have one-way entrances, distinct island pads and guide targets inside the arena',()=>{
  for(const [key,from,to,step] of [
    ['ix','arena','champions','boss-2'],
    ['blood','final-landing','mechanism','finale-2'],
    ['night','clearing','ruins','boss-2'],
    ['ancient','center','olympus','boss-perseus'],
  ]) {
    const map=data[key]
    const rooms=map.locations.filter(l=>l.shape && map.layers.find(s=>s.id===l.layerId).encounter)
    assert.ok(rooms.some(l=>l.room===to))
    assert.deepEqual(walk(map,from,to),[to])
    assert.equal(walk(map,to,from,{fast:true}),undefined)
    const pins=map.targets.find(t=>t.id===map.quickLinks[step]).locationIds
    for(const id of pins) assert.ok(rooms.some(r=>r.room===map.locations.find(l=>l.id===id).room))
  }
  assert.deepEqual(walk(data.blood,'spawn','mechanism'),['final-landing','mechanism'])
  for (const a of ['olympus','forest','fountain']) {
    const pads=exitsFrom(data.ancient.floorplan.links,a)
    assert.equal(pads.length,2)
    for (const p of pads) {
      assert.equal(p.edge.kind,'launch')
      assert.match(p.edge.requires,/islands intact/)
      assert.deepEqual(walk(data.ancient,p.from,p.to),[p.to])
    }
  }
})

test('Tag does not use a timed special trip to cross the ship',()=>{
  const d=data.tag
  assert.equal(d.locations.filter(l=>l.typeId==='door-buy').length,26)
  assert.equal(d.locations.filter(l=>l.typeId==='zipline').length,9)
  assert.equal(d.locations.filter(l=>l.typeId==='clue').length,24)
  assert.deepEqual(walk(d,'annex','grotto'),['grotto'])
  assert.ok(walk(d,'grotto','annex').length>1)
  assert.ok(walk(d,'cove','beach').length>1)
  assert.deepEqual(walk(d,'cove','beach',{gates:true}),['beach'])
  assert.deepEqual(walk(d,'sun','iceberg'),['iceberg'])
  for(const fast of [false,true]) assert.ok(!walk(d,'sun','fore',{fast}).includes('iceberg'))
  assert.ok(walk(d,'four','infusion').includes('entrance'))
  assert.deepEqual(walk(d,'secret','balcony'),['balcony'])
  assert.deepEqual(walk(d,'outer','secret'),['floe','secret'])
  for(const fast of [false,true]) assert.ok(!walk(d,'outer','balcony',{fast}).includes('floe'))
})
