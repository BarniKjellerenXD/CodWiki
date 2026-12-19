// Original longitudinal region diagram. Height and approximate fore/aft spans
// follow the inspected atlases, including the user's annotated image. These are
// simplified room regions, not traced walls or historical Titanic deck letters.
const slug = name => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const levelId = n => n >= 0 ? `level-${n}` : `level-minus-${-n}`
const short = { Forecastle:'Forecastle', 'Upper Grand Staircase':'Upper stairs', 'Lower Grand Staircase':'Lower stairs', '1st Class Lounge':'Lounge', 'Promenade Port Deck':'Port promenade', 'Promenade Starboard Deck':'Starboard promenade', 'Millionaire Suites':'Suites', '3rd Class Berths':'3rd Class', 'Engine Room':'Engine', 'Boiler Room':'Boiler', 'Turbine Room':'Turbine' }
// [room name, fore/aft start, fore/aft end, visual overlap lane]
const slices = [
  [3,'Bridge / upper decks', [['Bridge',.166,.278],['Upper Grand Staircase',.278,.321],['Boat Deck',.321,.443],['Mid Deck',.443,.559],['Sun Deck',.559,.666],['Aft Decks',.666,.745]]],
  [2,'Lounge / promenades / Sentinel', [['Forecastle',.174,.216],['Upper Grand Staircase',.278,.321],['1st Class Lounge',.321,.489],['Promenade Port Deck',.489,.726],['Promenade Starboard Deck',.489,.726,1],['Aft Decks',.726,.805],['Poop Deck',.956,.976]]],
  [1,'Dining / Galley / decks', [['Forecastle',.054,.207],['Lower Grand Staircase',.249,.350],['Dining Hall',.350,.486],['Galley',.486,.533],['Aft Decks',.753,.805],['Poop Deck',.864,1]]],
  [0,'Cabins / suites / stern', [['Forecastle',.100,.182],['State Rooms',.182,.278],['Lower Grand Staircase',.278,.321],['Millionaire Suites',.278,.359,1],['Poop Deck',.785,.865],['3rd Class Berths',.865,.900]]],
  [-1,'Mail / lowest stairs / berths', [['Mail Rooms',.077,.120],['Lower Grand Staircase',.278,.321],['3rd Class Berths',.750,.911]]],
  [-2,'Mail Rooms / berths', [['Mail Rooms',.069,.120],['3rd Class Berths',.730,.813]]],
  [-3,'Cargo / machinery / Provisions', [['Cargo Hold',0,.142],['Boiler Room',.499,.536],['Engine Room',.536,.682],['Provisions',.682,.818]]],
  [-4,'Machinery upper', [['Boiler Room',.493,.536],['Engine Room',.536,.630],['Turbine Room',.630,.685]]],
  [-5,'Machinery lower', [['Boiler Room',.493,.536],['Engine Room',.536,.652],['Turbine Room',.652,.710]]],
]
const landingLabels = {
  'forecastle-level-1':'Spawn deck',
  'forecastle-level-2':'Stair landings',
  'poop-deck-level-2':'Sentinel platform',
  'poop-deck-level-1':'Pack-a-Punch deck',
  'poop-deck-level-0':'Lower deck / shield bench',
  'lower-grand-staircase-level-minus-1':'Lowest landing / Pack-a-Punch',
}

export function voyageProfile() {
  const rooms = [...new Set(slices.flatMap(([, , places]) => places.map(p => p[0])))].map(label => ({id:slug(label),label,shortLabel:short[label] || label}))
  const levels = slices.map(([index,label]) => ({id:levelId(index),index,label}))
  const footprints = slices.flatMap(([index,,places]) => places.map(([name,start,end,lane=0]) => {
    const id=`${slug(name)}-${levelId(index)}`
    return {id,roomId:slug(name),levelId:levelId(index),start,end,lane,...(landingLabels[id]?{label:landingLabels[id]}:{})}
  }))
  return {kind:'ship',defaultFootprint:'forecastle-level-1',levels,rooms,footprints,connections:[]}
}

// Use the same evidence for both views. The profile merges port/starboard
// landings with the same HUD name and height. Keep one connection per pair
// per movement type so a parallel staircase doesn't appear twice.
export function connectVoyage({cutaway,locations,floorplan}) {
  const rooms=new Map(locations.filter(l=>l.shape).map(l=>[l.room,l]))
  const footprint=room=>rooms.get(room).footprintIds[0]
  const seen=new Set()
  const legacy={
    'poop-deck-sentinel-deck':'poop-sentinel-stairs',
    'lower-grand-staircase-cabins-stairs-base':'grand-stairs-0-minus-1',
    'stern-low-berths-entry':'passage-poop-deck-3rd-class-berths-level-0',
    'berths-entry-3rd-class-berths':'vertical-3rd-class-berths-level-0',
    '3rd-class-berths-berths-steps':'berths-down',
    'berths-steps-provisions':'berths-provisions',
    'engine-top-provisions':'provisions-engine',
    'engine-top-engine-room':'vertical-engine-room-level-minus-3',
    'engine-room-turbine-rim':'passage-engine-room-turbine-room-level-minus-4',
    'turbine-rim-turbine-room':'vertical-turbine-room-level-minus-4',
    'mail-steps-mail-rooms':'mail-down',
  }
  for(const edge of floorplan.links) {
    const from=footprint(edge.from), to=footprint(edge.to)
    const kind=({portal:'portal',drop:'descent',stairs:'stairs',ramp:'stairs'})[edge.kind]||'route'
    const pair=kind+' '+from+' '+to
    if(from===to || seen.has(pair)) continue
    seen.add(pair)
    if(!edge.oneWay) seen.add(kind+' '+to+' '+from)
    const condition=edge.requires ? ' Requires '+edge.requires+'.':''
    cutaway.connections.push({
      id:legacy[edge.id] || edge.id,from:[from],to:[to],kind,
      direction:edge.oneWay?'forward':'both',
      label:edge.title || 'Room connection',
      note:(edge.note || 'Follow the open passage to the next room.') + condition,
      reverseNote:edge.reverseNote ? edge.reverseNote+condition:undefined,
      source:edge.source,precision:kind==='route'?'regional':'level',
      arrival:'level',cost:edge.cost,alternateOf:edge.alternateOf,
    })
  }
}
