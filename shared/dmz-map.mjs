// Hajin Tac-Map: the places, services and reported sites behind /dmz/hajin.
// Publisher names and starting positions come from Activision's interactive map.
// The cropped artwork is from DMZ Deep Dive Part 1. toArt maps its coordinates
// to pixels. Registered services and independently located reports have a second
// alignment based on building footprints and in-game captures.

import { dmzIntel, intelSources } from './dmz-intel.mjs'
import { guideSources } from './dmz-guide-sources.mjs'
import { mapReports, mapReportSources } from './dmz-map-reports.mjs'
import { mapRoutes, routeSources } from './dmz-routes.mjs'
import { bubunYard, deadtownUav, HAJIN_BANK_HQ, hajinBankBranches, hajinBankForReport, hajinBankTower, hajinBuildingSources, hajinX01Entrance, registeredServiceArt, reviewedClinics, reviewedFireStations, reviewedFuelSites, reviewedPoliceStations } from './dmz-map-buildings.mjs'
import { hajinDbnHeadquarters, hajinThreatPlaces, hajinThreatSources } from './dmz-threat-places.mjs'

export const HAJIN_MAP_CHECKED = '18 Dec 2026'

export const hajinMap = {
  image: '/maps/mw4-hajin/tac-map.webp', width: 1166, height: 1080,
  toArt: { scale: 0.40777, x: -233.05, y: -306.75 },
  // Ten lettered columns centred on the official square and nine numbered rows,
  // in official units. Fitted to the official example (D7 is Imjin Farmland) and to
  // squares read in game (COD Central screenshots, key cards). Close to a line, a
  // square can read one off.
  grid: { left: 668, top: 976, cell: 276, columns: 'ABCDEFGHIJ', rows: 9 },
  sources: [
    { label: 'Hajin Tac Map (Activision, interactive map)', url: 'https://www.callofduty.com/guides/modernwarfare4/dmz-maps/hajin', note: 'Marker names and positions' },
    { label: 'DMZ Deep Dive, Part 1: Tour of Duty (Activision)', url: 'https://www.callofduty.com/blog/2026/10/call-of-duty-modern-warfare-4-dmz-deep-dive-hajin', note: 'Tactical Map art, threat ratings, place and building descriptions' },
  ],
}

export const threatLevels = ['Low', 'Medium', 'High', 'Critical', 'Extreme']

// desc paraphrases the Deep Dive's notes on each marker type.
// Start with landmarks and the X01 transfer. Existing saved layer choices
// take priority, and every layer remains searchable even when hidden.
export const hajinLayers = [
  { id: 'poi', group: 'Places', label: 'Major locations', one: 'Major location', desc: 'One of Hajin\'s 13 points of interest. The Deep Dive rates each part from Low to Extreme threat.', on: true },
  { id: 'fortress', group: 'Places', label: 'Fortresses', one: 'Fortress', desc: 'The hardest-held building inside a major location, marked with its own icon on the official map.', on: false },
  { id: 'area', group: 'Places', label: 'Named areas', one: 'Named area', desc: 'A smaller place named on the Tac-Map or in the game HUD.', on: false },
  { id: 'compound', group: 'Places', label: 'Compounds', one: 'Compound', desc: 'A fortified military position with better loot and intel. Expect heavy resistance and armored vehicles such as the LTV.', on: false },
  { id: 'police', group: 'Services', label: 'Police stations', one: 'Police station', desc: 'Blue buildings with several rooms to clear and sometimes roof access. Military gear and a locked armory.', on: false },
  { id: 'bank', group: 'Places', label: 'Banks', one: 'Bank branch', desc: 'Five Hanex branch buildings and the separate Hanex Bank tower. These markers locate buildings, not doors.', on: false },
  { id: 'clinic', group: 'Services', label: 'Clinics', one: 'Clinic', desc: 'Medical loot in green-fronted buildings. Pins point to the building footprint.', on: false },
  { id: 'fire', group: 'Services', label: 'Fire stations', one: 'Fire station', desc: 'Fixed fire service buildings. Placements are aligned to in-game observations; the marker is not a specific entrance.', on: false },
  { id: 'gas', group: 'Services', label: 'Gas stations', one: 'Gas station', desc: 'Repairs and refuels ground vehicles and helicopters, and refills carried Gas Cans.', on: false },
  { id: 'marine-gas', group: 'Services', label: 'Marine gas', one: 'Marine gas station', desc: 'A small jetty with two pumps. Repairs and refuels boats first of all, and refills Gas Cans.', on: false },
  { id: 'ammo', group: 'Services', label: 'Ammo and armor caches', one: 'Ammo and armor cache', desc: 'Refills ammo and hands out armor plates, then cools down for a while. Often inside compounds.', on: false },
  { id: 'uav', group: 'Services', label: 'UAV towers', one: 'UAV tower', desc: 'Possible tower site. Since November 2, locations vary between matches except in Deadtown. Activation counts as a Side Op.', on: false },
  { id: 'lt-tower', group: 'Services', label: 'Lieutenant towers', one: 'Lieutenant tower', desc: 'Climb it and use the laptop at the top to locate a nearby Lieutenant. This also completes a Side Op.', on: false },
  { id: 'key-room', group: 'Reported', label: 'Key rooms', one: 'Key room', desc: 'A locked room that guides tie to a key. The in-game key card names its grid square.', on: false },
  { id: 'boss', group: 'Reported', label: 'Bosses', one: 'Boss', desc: 'Where guides have met a Lieutenant or Commander. Commanders roam, and some Lieutenants move between matches.', on: false },
  { id: 'deploy', group: 'Reported', label: 'Free Roam & Dynamic Ops starts', one: 'Edge start', desc: 'Possible deployment spawns along the edge of the map. The game picks one for your squad.', on: false },
  { id: 'infil', group: 'Reported', label: 'Story Mission starts', one: 'Story Mission start', desc: 'Spawn squares for six Neutral missions. The marker centers the square.', on: false },
  { id: 'exfil', group: 'Reported', label: 'Exfil sites', one: 'Exfil site', desc: 'Exfils switch on from a pool each match and show green smoke. Call the helicopter, then hold the site until it lands.', on: false },
  { id: 'sam', group: 'Reported', label: 'SAM sites', one: 'SAM site', desc: 'Hack the control computer and defend it. Once captured, it shoots down enemy aircraft, Deathstalkers included.', on: false },
  { id: 'loot', group: 'Reported', label: 'Loot spots', one: 'Loot spot', desc: 'Places guides and players name for high-value loot. Nothing in them is guaranteed.', on: false },
  { id: 'mission-exit', group: 'Reported', label: 'Story Mission exits', one: 'Story Mission exit', desc: 'Where a Story Mission ends its run. Not a regular exfil.', on: false },
  { id: 'bounty', group: 'Reported', label: 'Bounty stations', one: 'Bounty station', desc: 'A laptop for reviewing bounties on other operators or paying off your own.', on: false },
  { id: 'station', group: 'Reported', label: 'Train stations', one: 'Station', desc: 'A train, tram or monorail stop.', on: false },
  { id: 'landmark', group: 'Reported', label: 'Landmarks', one: 'Landmark', desc: 'A building or spot that guides and missions refer to.', on: false },
  { id: 'mission', group: 'Reported', label: 'Mission objectives', one: 'Mission objective', desc: 'Where a Story Mission sends you: its infil, a laptop, door, generator or console it needs.', on: false },
  { id: 'op', group: 'Reported', label: 'Side and Dynamic Ops', one: 'Op site', desc: 'Where a Side Op or Dynamic Op starts or needs you, such as a workbench or a radio tower.', on: false },
  { id: 'supply-drop', group: 'Reported', label: 'Supply drop spots', one: 'Supply drop spot', desc: 'A spot where a Lost Supply Drop has landed. Each match uses only some of them.', on: false },
  { id: 'x01', group: 'Reported', label: 'X01 entrance', one: 'X01 entrance', desc: 'The freight lift at Hajin’s northwestern edge. Stay inside the cage to transfer to X01.', on: true },
  { id: 'route', group: 'Routes', label: 'Routes', one: 'Route', desc: 'The path a video takes across Hajin, stop by stop. Routes are traced by hand, so the line follows roads only roughly.', on: false },
]
// The Layers panel groups layers into sections, in this order; every layer sits in one.
export const MAP_SECTIONS = [
  { id: 'keys', label: 'Keys and loot', layers: ['bank', 'key-room', 'loot', 'supply-drop'], open: true },
  { id: 'bosses', label: 'Bosses and objectives', layers: ['boss', 'sam', 'mission', 'op', 'uav', 'lt-tower', 'bounty'], open: true },
  { id: 'out', label: 'Starts and exits', layers: ['deploy', 'infil', 'exfil', 'mission-exit', 'x01', 'station', 'route'], open: true },
  { id: 'supplies', label: 'Supplies', layers: ['ammo', 'gas', 'marine-gas', 'police', 'clinic', 'fire'], open: false },
  { id: 'places', label: 'Places', layers: ['poi', 'fortress', 'compound', 'area', 'landmark'], open: false },
]
// Short names for chips and tight rows.
const SHORT = {
  poi: 'Major', fortress: 'Fortresses', area: 'Areas', compound: 'Compounds', police: 'Police', clinic: 'Clinics', fire: 'Fire', gas: 'Gas',
  'marine-gas': 'Marine gas', ammo: 'Ammo', uav: 'UAV', 'lt-tower': 'Lt. towers', 'key-room': 'Keys', boss: 'Bosses', infil: 'Story starts', exfil: 'Exfils',
  sam: 'SAM', loot: 'Loot', 'mission-exit': 'Mission exits', bounty: 'Bounty', station: 'Stations', landmark: 'Landmarks', route: 'Routes',
  bank: 'Banks', mission: 'Missions', op: 'Ops', 'supply-drop': 'Supply drops', x01: 'X01', deploy: 'Edge starts',
}
export const hajinLayer = id => hajinLayers.find(layer => layer.id === id)
export const layerShort = id => SHORT[id] || hajinLayer(id)?.label
for (const layer of hajinLayers) Object.assign(layer, { section: MAP_SECTIONS.find(section => section.layers.includes(layer.id))?.id, short: layerShort(layer.id) })
// The layer ids saved maps knew before layers had sections. A saved choice
// without a `known` list covers exactly these; newer layers take their default.
export const LEGACY_LAYERS = Object.freeze(['poi', 'fortress', 'area', 'compound', 'police', 'clinic', 'fire', 'gas', 'marine-gas', 'ammo', 'uav', 'lt-tower', 'key-room', 'boss', 'exfil', 'sam', 'loot', 'mission-exit', 'bounty', 'station', 'landmark', 'route'])
// One-tap filters above the map. They focus the map for the moment and leave the saved layers alone.
export const QUICK_FINDS = [
  { id: 'keys', label: 'Keys', layers: ['key-room'] },
  { id: 'bosses', label: 'Bosses', layers: ['boss'] },
  { id: 'exfils', label: 'Exfils', layers: ['exfil', 'mission-exit'] },
  { id: 'sam', label: 'SAM', layers: ['sam'] },
  { id: 'loot', label: 'Loot', layers: ['loot'] },
  { id: 'banks', label: 'Banks', layers: ['bank'], pins: true },
  { id: 'fires', label: 'Fire stations', layers: ['fire'], pins: true },
  { id: 'clinics', label: 'Clinics', layers: ['clinic'], pins: true },
  { id: 'mine', label: 'My keys', layers: ['key-room'], held: true },
]

// [name, x, y] for places and [x, y] for services, in official units.
const OFFICIAL = {
  poi: [['14th Political Prison', 1248, 1622], ['Chang-san Air Base', 1024, 2316], ['Deadtown', 1240, 2727], ['Imjin Farmland', 1595, 2799], ['Cheongun Village', 2106, 2015], ['Haneul Nuclear Reactor', 2878, 1921], ['Mirae General Hospital', 2280, 2184], ['NuriGO Mall', 2636, 2380], ['Cheonwang Peak Array', 2039, 2554], ['The Grid', 2473, 2555], ['Songdo Wharf', 2868, 2691], ['Wolves Stadium', 2352, 2779], ['Hajin River Heights', 2539, 2932]],
  area: [['Jayon Warehouses', 1048, 1171], ['Russian Border Crossing (West)', 1321, 1242], ['Russian Border Crossing', 1945, 1806], ['Russian Border Crossing (East)', 2584, 1909], ['Hanrim Village', 1424, 1386], ['Revolution Dam', 1667, 1468], ['Tong-il Village', 1696, 1779], ['Pyonghwa Village', 1515, 2063], ['Namjin Riverside', 1805, 3199], ['South Island', 2684, 3075], ['Cheongun Outskirts', 1926, 1909], ['Imjin Suburb', 1728, 2383], ['Mujin Pass', 2024, 2348], ['Daesong Ridge', 2019, 2722], ['Oamsik Turtle Islands', 3004, 2302], ['NuriGO West', 2476, 2373], ['Shoreline Station', 2888, 2390], ['NuriGO East', 2752, 2441], ['DBN Headquarters', 2546, 2489], ['Hanex Bank', 2578, 2547], ['Construction Zone', 2731, 2654], ['Songdo Pier', 3093, 2753]],
  compound: [['Compound Foxtrot', 1107, 1999], ['Compound Alpha', 1911, 2865], ['Compound Bravo', 2120, 3022], ['Compound Charlie', 1679, 2106], ['Compound Delta', 2786, 2174], ['Compound Echo', 2544, 2855]],
  fortress: [['The Citadel', 1200, 1671], ['Heavenly Luck Casino', 2221, 1924], ['Mirae General Hospital', 2285, 2253], ['Admin Complex No. 2', 1044, 2321], ['Re-Education Center', 1159, 2699], ['Rice Mill', 1680, 2943], ['NuriGO Mall', 2654, 2412]],
  gas: [[1568, 1479], [1577, 1953], [1415, 2135], [1226, 2539], [1061, 2786], [1645, 3099], [1937, 3246], [1960, 2028], [2413, 1988], [2628, 2094], [1730, 2403], [2182, 2442], [2451, 2366], [2721, 2319], [2076, 2827], [2309, 2874], [2715, 2710], [2968, 2568]],
  'marine-gas': [[1348, 1304], [2229, 1779], [3079, 1994], [3104, 2701], [2423, 3060], [2489, 3306]],
  fire: [[1303, 1350], [1399, 2097], [1295, 2466], [2029, 2035], [2741, 2449], [1602, 3090]],
  police: [[1643, 1523], [1426, 2058], [2086, 1916], [2677, 2322], [2444, 2806]],
  clinic: [[1650, 1758], [1480, 1995], [1075, 2258], [2087, 2039], [1766, 2172], [1861, 2681], [2258, 2792]],
  ammo: [[1208, 1708], [1095, 2000], [1111, 2220], [970, 2404], [1181, 2701], [1696, 2092], [1747, 2266], [2094, 1974], [2160, 1936], [2201, 1923], [2214, 2046], [2237, 2228], [2948, 1849], [2851, 1887], [2799, 2162], [2652, 2365], [2665, 2546], [2540, 2608], [2454, 2667], [2707, 2757], [2952, 2720], [2364, 2824], [2567, 2990], [1619, 2651], [1931, 2841], [2133, 3006], [1527, 2914], [1707, 2923]],
  uav: [[1151, 1672], [968, 2194], [1217, 2609], [1647, 2623], [1673, 3039], [2038, 1943], [2372, 1940], [2701, 1931], [2337, 2274], [2686, 2310], [2030, 2547], [2307, 2884], [2644, 2928], [2919, 2726]],
  'lt-tower': [[1705, 1685], [1117, 2834], [2548, 2029], [2258, 2677], [2782, 2921]],
}

// Threat by part, from the Deep Dive's list for each point of interest.
const POI_PARTS = {
  '14th Political Prison': [['Prison', 'High'], ['The Fortress Prison Yard', 'High'], ['The Citadel', 'Critical']],
  'Chang-san Air Base': [['Air Base Exterior', 'Critical'], ['Air Base Bunker', 'Extreme']],
  'Deadtown': [['Deadtown Exterior', 'Low'], ['Re-Education Center', 'Medium']],
  'Imjin Farmland': [['Farmland Exterior', 'Low'], ['Jeong Loading Dock', 'Low'], ['Rice Mill', 'Medium']],
  'Cheongun Village': [['Cheongun Village', 'Low'], ['Cheongun Outskirts', 'Low'], ['Russian Border Crossing', 'Low'], ['Heavenly Luck Casino', 'High'], ['Russian Border', 'Low']],
  'Mirae General Hospital': [['Mirae General Hospital', 'Low']],
  'Cheonwang Peak Array': [['Cheonwang Peak Array', 'Medium']],
  'Haneul Nuclear Reactor': [['Reactor', 'High'], ['South Korean Border Zone', 'Medium']],
  'NuriGO Mall': [['NuriGO East', 'Medium'], ['NuriGO West', 'High']],
  'The Grid': [['The Grid', 'Critical'], ['Netshin Tech Complex', 'Extreme'], ['DBN Headquarters', 'Critical'], ['Hanex Bank', 'Critical'], ['Minsok Art School', 'Critical'], ['Construction Zone', 'Critical']],
  'Songdo Wharf': [['Songdo Wharf', 'Low'], ['Oamsik Turtle Islands', 'Low'], ['Shoreline Station', 'Low']],
  'Wolves Stadium': [['Wolves Stadium', 'Medium'], ['Theatre', 'Medium']],
  'Hajin River Heights': [['Hajin River Heights', 'Medium'], ['South Island', 'Medium'], ['Jinseo Park Towers', 'Medium']],
}
// The fortress or area each named place belongs to, when it is part of a major location.
const PARENT = {
  'The Citadel': '14th Political Prison', 'Heavenly Luck Casino': 'Cheongun Village', 'Admin Complex No. 2': 'Chang-san Air Base',
  'Re-Education Center': 'Deadtown', 'Rice Mill': 'Imjin Farmland', 'Cheongun Outskirts': 'Cheongun Village', 'Russian Border Crossing': 'Cheongun Village',
  'NuriGO East': 'NuriGO Mall', 'NuriGO West': 'NuriGO Mall', 'DBN Headquarters': 'The Grid', 'Hanex Bank': 'The Grid', 'Construction Zone': 'The Grid',
  'Oamsik Turtle Islands': 'Songdo Wharf', 'Shoreline Station': 'Songdo Wharf', 'Songdo Pier': 'Songdo Wharf', 'South Island': 'Hajin River Heights',
}
// The Deep Dive's notes on the smaller places, paraphrased.
const AREA_DESC = {
  'Tong-il Village': 'A farming village on the Hajin River\'s north delta, with a large statue of a former leader.',
  'Revolution Dam': 'An intact dam with a strong military police presence. Tong-il Village lies just to the south-east.',
  'Pyonghwa Village': 'Houses and fields on flat ground west of the river. A half-wrecked pontoon bridge gives vehicles a quick crossing.',
  'Imjin Suburb': 'A small hamlet of farm workers\' homes by the river, at the foot of a wooded hill near the railway.',
  'Mujin Pass': 'Farmland in a hollow on a main road between two forests, with the hospital to the north and the Array to the south.',
  'Daesong Ridge': 'A rural settlement on a cratered road lined with burned-out APCs, north-east of Imjin Farmland.',
  'DBN Headquarters': 'The TV tower between Netshin Tech Complex and Hanex Bank. The marker covers the building.',
  'Hanex Bank': 'The main Hanex Bank tower in The Grid, not one of the five street branches. The Hanex Guard Station and the tower vault rooms are separate stops inside it.',
  'Namjin Riverside': 'Hajin\'s southern edge, where abandoned civilian cars cluster near a tunnel by the river\'s South Fork.',
}
// Other names the Intel database uses for a place. Matched case-sensitively as whole words.
export const ALIASES = {
  '14th Political Prison': ['Political Prison'], 'Chang-san Air Base': ['Changsan Air Base', 'Air Base'], 'Cheongun Village': ['Cheongun'],
  'Haneul Nuclear Reactor': ['Haneul', 'Nuclear Reactor', 'Reactor 01', 'Reactor 02'], 'Mirae General Hospital': ['Mirae'],
  'NuriGO Mall': ['NuriGo Mall', 'NuriGO'], 'Cheonwang Peak Array': ['Cheonwang'], 'The Grid': ['Nenshin', 'Netshin'], 'Songdo Wharf': ['Songdo'],
  'Hajin River Heights': ['River Heights'], 'The Citadel': ['Citadel'], 'Heavenly Luck Casino': ['Heavenly Luck', 'casino', 'Casino'],
  'Admin Complex No. 2': ['Admin Complex'], 'Re-Education Center': ['Re-Education'], 'Rice Mill': ['Imjin Mill'], 'Oamsik Turtle Islands': ['Oamsik'],
  'Netshin Tech Complex': ['Nenshin Tech Complex', 'Nenshin', 'Netshin'],
  'Theatre': ['Theater', 'Amphitheatre', 'Amphitheater'],
  'Bubun Yard': ['Buban Yard'],
}
// Intel categories that describe places on the map.
const PLACE_CATEGORIES = ['map', 'keys', 'enemies', 'missions', 'exfil', 'crafting', 'gear', 'vehicles', 'tips']
const WHERE_LABEL = /^(location|locations|spawn|area|where|door|found|site|route|spots?|farm|position|poi|room|loot room)\b/i

const slug = text => String(text).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const escape = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const wholeWord = name => new RegExp(`(?<![\\w-])${name === 'Citadel' ? '(?<!Iron )' : ''}${escape(name)}(?![\\w])`)

/** @returns {[number, number]} */
export function toArt([x, y]) {
  const { scale, x: dx, y: dy } = hajinMap.toArt
  return [x * scale + dx, y * scale + dy]
}
function fromArt([x, y]) {
  const { scale, x: dx, y: dy } = hajinMap.toArt
  return [Math.round((x - dx) / scale), Math.round((y - dy) / scale)]
}

// The tower keeps its original named-area ID and is also discoverable under Banks.
export const pinHasLayer = (pin, id) => pin.layer === id || (id === 'bank' && pin.id === HAJIN_BANK_HQ)
export function squareOf([x, y]) {
  const { left, top, cell, columns, rows } = hajinMap.grid
  const column = Math.floor((x - left) / cell), row = Math.floor((y - top) / cell) + 1
  if (columns[column] === 'B' && row === 0) return 'B0'
  return column >= 0 && column < columns.length && row >= 1 && row <= rows ? `${columns[column]}${row}` : null
}
// The middle of a square, in official units.
/** @returns {[number, number]} */
export function squareCentre(square) {
  const { left, top, cell, columns } = hajinMap.grid
  return [left + (columns.indexOf(square[0]) + 0.5) * cell, top + (Number(square.slice(1)) - 0.5) * cell]
}
const peak = threats => threats.reduce((top, level) => threatLevels.indexOf(level) > threatLevels.indexOf(top) ? level : top, threats[0])

// Places first, so services can name the place they sit in.
const pins = []
const reviewedPublisherPlaces = { [HAJIN_BANK_HQ]: hajinBankTower, 'dbn-headquarters': hajinDbnHeadquarters }
for (const layer of ['poi', 'fortress', 'area', 'compound']) {
  for (const [name, x, y] of OFFICIAL[layer]) {
    const parts = layer === 'poi' ? POI_PARTS[name] : undefined
    const own = Object.values(POI_PARTS).flat().find(([part]) => part === name)?.[1]
    const parent = layer !== 'poi' ? PARENT[name] || (layer === 'fortress' ? name : undefined) : undefined
    const threat = parts ? peak(parts.map(([, level]) => level)) : own
    const id = `${layer === 'fortress' ? 'fortress-' : ''}${slug(name)}`
    const review = reviewedPublisherPlaces[id]
    const at = review ? fromArt(review.art) : layer === 'compound' ? fromArt(registeredServiceArt(toArt([x, y]))) : [x, y]
    pins.push({
      id, layer, name, at, square: review?.square || squareOf(at),
      ...(review ? { review, precision: review.precision } : {}),
      ...(threat ? { threat } : {}), ...(parts ? { parts } : {}), ...(parent ? { parent: slug(parent) } : {}), ...(AREA_DESC[name] ? { desc: AREA_DESC[name] } : {}),
      // A fortress named like its location opens that location's card.
      ...(layer === 'fortress' && POI_PARTS[name] ? { same: slug(name) } : {}),
    })
  }
}
const places = [...pins]
const surveyedPlaces = Object.entries(hajinThreatPlaces).map(([reportId, place]) => {
  const { name, parent, art, square, precision, where, sources } = place
  const threat = places.find(pin => pin.id === parent).parts.find(([part]) => part === name)[1]
  return {
    id: place.id || `area-${reportId}`, sourceReport: reportId,
    layer: 'area', name, parent, at: fromArt(art), square, precision, threat, note: where,
    review: { kind: 'reported', art, square, sources },
  }
})
pins.push(...surveyedPlaces)
const namedPlaces = [...places, ...surveyedPlaces]
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const reviewedServices = { ...reviewedClinics, ...reviewedFireStations, ...reviewedFuelSites, ...reviewedPoliceStations }
const serviceNotes = {
  gas: 'Approximate station location. Look for the pump canopy.',
  'marine-gas': 'Approximate dock location. Look for the pumps along the jetty.',
  uav: 'Possible site. Check the active towers on your Tac-Map.',
}
for (const layer of ['police', 'clinic', 'fire', 'gas', 'marine-gas', 'ammo', 'uav', 'lt-tower']) {
  const taken = new Map()
  for (const at of [...OFFICIAL[layer]].sort((a, b) => a[1] - b[1] || a[0] - b[0])) {
    const square = squareOf(at)
    const count = (taken.get(square) || 0) + 1
    taken.set(square, count)
    const near = places.filter(place => place.layer !== 'compound' || layer === 'ammo').sort((a, b) => distance(a.at, at) - distance(b.at, at))[0]
    // Decide the ID before applying newer gameplay evidence, preserving bookmarks
    // and storage-room bindings even when a marker moves across a drawn grid line.
    const id = `${layer}-${square.toLowerCase()}${count > 1 ? `-${count}` : ''}`
    const review = reviewedServices[id]
    const position = fromArt(review?.art || registeredServiceArt(toArt(at)))
    const precision = review?.precision || 'near'
    const note = review?.note || (precision === 'near' ? serviceNotes[layer] : undefined)
    pins.push({ id, layer, name: hajinLayer(layer).one, at: position,
      square: review?.square || squareOf(position), near: review?.near || near.id, precision,
      ...(note ? { note } : {}),
      ...(review ? { review } : {}) })
  }
}
for (const [id, review] of Object.entries({ ...reviewedClinics, 'uav-c7': deadtownUav })) {
  if (review.kind !== 'reported') continue
  const { layer, art, square, near, precision } = review
  pins.push({ id, layer, name: hajinLayer(layer).one, at: fromArt(art), square, near, ...(precision ? { precision } : {}), review })
}
for (const [id, review] of Object.entries(hajinBankBranches)) {
  const { layer, name, art, square, near, precision } = review
  pins.push({ id, layer, name, at: fromArt(art), square, near, precision, review, intel: ['bank-branch-vault-access'] })
}
pins.push({
  id: 'bubun-yard', layer: 'area', name: 'Bubun Yard', at: fromArt(bubunYard.art), square: bubunYard.square,
  precision: bubunYard.precision, review: bubunYard,
  desc: 'Wrecked vehicles along the dirt road northwest of Eun Pond. Check tool chests for Structural Alloy or Alloyed Plating.',
})
// Count the original publisher markers separately from new surveyed sites.
export const hajinPublisherMarkerCount = pins.filter(pin => pin.review?.kind !== 'reported').length


// Reported sites sit on the place they belong to; one with no place keeps its square.
const reportName = name => slug(name.replace(/\s*\(.*\)$/, '').replace(/\s+key$/i, '')).replace(/^the-/, '').replace(/-/g, '')
const intelByName = new Map(dmzIntel.filter(entry => !entry.tracked).map(entry => [reportName(entry.name), entry.id]))
// Reports whose Intel card goes by another name.
const REPORT_INTEL = {
  'supreme-leaders-bunker': 'supreme-leader-access-card', 'the-citadel-south-wing': 'citadel-south-wing-supply-room',
  'gun-store-weapons-lockers-western-cheongun-village': 'gun-store-weapons-locker-key', 'gun-store-weapons-lockers-northern-songdo-wharf': 'gun-store-weapons-locker-key',
  'jang-ui-encampment-nurigo-mall': 'jang-ui', 'tank': 'main-nk-battle-tank', 'gorani-loot-room-rice-mill-rooftop': 'goranis-scout-overlook-key-room',
  'colossus-fallen-ember-warhead': 'colossus', 'deathstalker-nurigo-mall': 'deathstalker',
  'cheonwang-peak-array-safes': 'cheonwang-peak-array', 'haneul-reactor-loot-route': 'haneul-nuclear-reactor', 'reactor-02-decontamination-machine': 'irradiated-container',
  'nurigo-east-loot-route': 'nurigo-east', 'casino-vault-run': 'counting-room-vault-key',
  // Rooms found in the 8 Nov 2026 research round whose key has an Intel card under another name.
  'server-room-admin-complex-no-2': 'air-base-access-card-multi-use', 'air-base-armory-bunker-vault': 'airbase-armory-keycard',
  'the-wardens-sealed-room-under-nurigo-mall': 'nurigo-mall-sealed-room',
  'hanex-branch-bank-vault-cheongun-village': 'bank-branch-vault-access', 'hanex-branch-bank-vault-wolves-stadium': 'bank-branch-vault-access',
  'hanex-branch-bank-vault-songdo-wharf': 'bank-branch-vault-access', 'hanex-branch-bank-vault-nurigo-west': 'bank-branch-vault-access',
  'the-captain-x01': 'commander-the-captain', 'wheelson-x01-logistics-tunnel': 'wheelson-commander',
  'knuckle-tae-hyun-x01-data-center': 'lieutenant-tae-hyun', 'the-wrench-chol-min-x01-motor-pool': 'lieutenant-chol-min',
}
// Where each reported site is drawn, and how sure that spot is. None of these
// has an official position, so the spot is derived from what sources say:
// a report names the official service building it is in (`service`), and a
// side and rough distance (`side`, `dist`) when sources give one.
// Each precision falls in one of three tiers, which the map draws by shape:
// pinned (solid), approx (dashed, with a circle of where it could be) and area
// (dashed, standing for a whole place or square).
export const PRECISIONS = [
  { id: 'building', tier: 'pinned', label: 'Building or compound', desc: 'The marker covers the building or compound. The exact entrance may be elsewhere within it.' },
  { id: 'near', tier: 'approx', label: 'Approximate spot', desc: 'Start at the marker and check the surrounding area. The circle shows the approximate search radius.' },
  { id: 'place', tier: 'area', label: 'Somewhere in a place', desc: 'Sources name the place but not the spot, so the marker stands for the whole place.' },
  { id: 'square', tier: 'area', label: 'Somewhere in a square', desc: 'Sources give only a grid square, so the marker sits in its middle.' },
]
export const TIERS = ['pinned', 'approx', 'area']
export const precisionOf = id => PRECISIONS.find(item => item.id === id)
// How far a rough spot can be from where it is drawn, in official units.
export const NEAR_RADIUS = { adjacent: 30, short: 60, long: 110 }
export const REPORT_SIDES = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west']
// Official units: a grid square is 276 wide. A side within the same building
// nudges the pin and keeps the building's precision.
export const SIDE_STEPS = { 'same-building': 22, adjacent: 35, short: 90, long: 170 }
const pinById = new Map(pins.map(pin => [pin.id, pin]))
const surveyedPlaceByReport = new Map(surveyedPlaces.map(pin => [pin.sourceReport, pin.id]))
const squareIndex = square => [hajinMap.grid.columns.indexOf(square[0]), Number(square.slice(1)) - 1]
// The point of a square nearest `at`, kept `inset` units inside its edges.
function intoSquare(at, square, inset = 40) {
  const { left, top, cell } = hajinMap.grid
  const [c, r] = squareIndex(square)
  const clamp = (value, low) => Math.min(Math.max(value, low + inset), low + cell - inset)
  return [Math.round(clamp(at[0], left + c * cell)), Math.round(clamp(at[1], top + r * cell))]
}
function siteOf(report) {
  if (report.type === 'x01' || report.below === 'X01') {
    return { at: fromArt(hajinX01Entrance.art), precision: 'near', from: report.anchor }
  }
  const bank = pinById.get(hajinBankForReport[report.id])
  if (bank) return { at: bank.at, precision: 'building', from: bank.id }
  if (report.placement) return { at: fromArt(report.placement.art), precision: report.placement.precision, from: report.anchor }
  const service = report.service ? pinById.get(report.service) : undefined
  const anchor = report.anchor ? pinById.get(report.anchor) : undefined
  const base = service || anchor
  // A named parent puts a room in the place index. A grid-only report still
  // frames the whole sourced square, independent of that parent's marker.
  if (!base || report.gridOnly) return { at: squareCentre(report.squares[0]).map(Math.round), precision: 'square' }
  const step = REPORT_SIDES.indexOf(report.side)
  // Compass sides clockwise from north; official y grows southward.
  const angle = step * Math.PI / 4, length = SIDE_STEPS[report.dist] || SIDE_STEPS.short
  const beside = step >= 0 ? [Math.round(base.at[0] + Math.sin(angle) * length), Math.round(base.at[1] - Math.cos(angle) * length)] : base.at
  const inside = report.dist === 'same-building'
  if (step >= 0 && !inside) {
    // A rough spot that lands outside every square its sources give moves just inside the nearest one.
    const given = report.squares || []
    const at = !given.length || given.includes(squareOf(beside)) ? beside
      : given.map(square => intoSquare(beside, square, 12)).sort((a, b) => Math.hypot(a[0] - beside[0], a[1] - beside[1]) - Math.hypot(b[0] - beside[0], b[1] - beside[1]))[0]
    return { at, precision: 'near', from: base.id }
  }
  if (service) return { at: service.at, precision: 'building', from: service.id }
  if (anchor.precision === 'building') return { at: anchor.at, precision: 'building', from: anchor.id }
  if (['fortress', 'compound'].includes(anchor.layer)) return { at: beside, precision: 'building', from: anchor.id }
  // A place's label can sit in the square next to the one sources give; move the
  // pin into that square when it touches the place's own.
  const square = report.squares?.[0]
  if (square && square !== anchor.square) {
    const [c, r] = squareIndex(square), [c0, r0] = squareIndex(anchor.square)
    if (Math.max(Math.abs(c - c0), Math.abs(r - r0)) === 1) return { at: intoSquare(anchor.at, square), precision: 'place', from: anchor.id }
  }
  return { at: anchor.at, precision: 'place', from: anchor.id }
}

// The major location a place belongs to, or the place itself when it stands alone.
function topOf(pin) {
  const parent = pin.parent && pinById.get(pin.parent)
  return parent && parent.id !== pin.id ? parent.id : pin.id
}
export const hajinReports = mapReports.map(report => {
  const intel = REPORT_INTEL[report.id] || intelByName.get(reportName(report.name))
  const site = siteOf(report)
  const anchor = report.anchor && pinById.get(report.anchor)
  // Something that roams, or moves between matches, is only ever a rough spot.
  const tier = report.moves ? 'approx' : precisionOf(site.precision).tier
  const bank = hajinBankForReport[report.id]
  const building = site.precision === 'building' ? pinById.get(site.from) : null
  const square = report.type === 'x01' || report.below === 'X01' ? hajinX01Entrance.square
    : report.placement?.square || (building?.precision === 'building' && building.square) || squareOf(site.at)
  const namedArea = surveyedPlaceByReport.get(report.id)
  return { ...report, ...(intel ? { intel } : {}), ...(bank ? { bank } : {}), ...(namedArea ? { namedArea } : {}), ...site, tier, square, top: anchor ? topOf(anchor) : `square:${report.squares[0]}` }
})
const reportById = new Map(hajinReports.map(report => [report.id, report]))
export const hajinReport = id => reportById.get(id)
// Report ids that research merges renamed or folded into another, so old ?pin= links still open.
export const REPORT_MOVED = {
  'lost-supply-drop-spot-under-the-hajin-river-bridge-c7': 'lost-supply-drop-spot-under-the-hajin-river-bridge-deadtown',
}
export function resolvePinId(id) {
  let current = id
  for (let hop = 0; hop < 5 && REPORT_MOVED[current]; hop++) current = REPORT_MOVED[current]
  return current
}
for (const pin of pins) {
  const own = hajinReports.filter(report => report.anchor === pin.id)
  if (own.length) pin.reports = own.map(report => report.id)
}

// Intel entries that name a place in their title, summary or location facts.
function intelFor(names) {
  const patterns = names.map(wholeWord)
  return dmzIntel.filter(entry => PLACE_CATEGORIES.includes(entry.category) && !entry.tracked).filter(entry => {
    const text = [entry.name, entry.summary, ...(entry.details || []).filter(([label]) => WHERE_LABEL.test(label)).map(([, value]) => value)].join(' \n ')
    return patterns.some(pattern => pattern.test(text))
  }).map(entry => entry.id)
}
for (const pin of namedPlaces) {
  const children = namedPlaces.filter(other => other !== pin && other.parent === pin.id && other.layer !== 'fortress')
  const names = [pin.name, ...(ALIASES[pin.name] || []), ...children.flatMap(child => [child.name, ...(ALIASES[child.name] || [])])]
  const intel = intelFor(names)
  if (intel.length) pin.intel = intel
}

// Documented areas get an indicator only when an in-game label or landmark
// locates them. Unlocated parts remain in the parent location breakdown.
const LABEL_PART = { '14th Political Prison': 'Prison', 'Chang-san Air Base': 'Air Base Exterior', 'Deadtown': 'Deadtown Exterior', 'Imjin Farmland': 'Farmland Exterior', 'Haneul Nuclear Reactor': 'Reactor' }
// Search radii for approximate reports only. AI ratings have no inferred reach.
export const PLACE_REACH = { poi: 200, area: 140, fortress: 90, compound: 90 }
export const hajinThreatParts = places.filter(poi => poi.layer === 'poi').flatMap(poi =>
  poi.parts.map(([name, level]) => {
    const place = name === (LABEL_PART[poi.name] || poi.name) ? poi
      : namedPlaces.find(other => other.parent === poi.id && other.name === name && !other.same)
    const id = name === 'Netshin Tech Complex' ? 'nenshin-tech-complex' : slug(name)
    return { id: `${poi.id}--${id}`, name, level, poi: poi.id, pin: place?.id || null, at: place?.at || null }
  })
)

// A major marker summarizes the highest visible rating anywhere in that POI.
// At closer zoom, separate round markers show named subareas with known labels.
export function threatMarkers(enabled = threatLevels, detailed = false) {
  const ratings = new Map()
  for (const part of hajinThreatParts) {
    if (!enabled.includes(part.level)) continue
    const current = ratings.get(part.poi)
    if (!current || threatLevels.indexOf(current.level) < threatLevels.indexOf(part.level)) {
      ratings.set(part.poi, { level: part.level, major: true })
    }
    if (detailed && part.pin && part.pin !== part.poi) ratings.set(part.pin, { level: part.level, major: false })
  }
  return ratings
}

// Routes. Each stop names the nearest place; one further off than AT_PLACE also says
// which side of it the stop lies. Official y grows southward.
const AT_PLACE = 100
const COMPASS = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east']
function stopAt(at, destination) {
  const target = destination && pinById.get(destination)
  const { pin, off } = target ? { pin: target, off: distance(target.at, at) }
    : places.map(pin => ({ pin, off: distance(pin.at, at) })).sort((a, b) => a.off - b.off)[0]
  const dir = off > AT_PLACE ? COMPASS[Math.round(((Math.atan2(at[1] - pin.at[1], at[0] - pin.at[0]) * 180 / Math.PI) + 360) / 45) % 8] : undefined
  return { place: pin.same || pin.id, ...(dir ? { dir } : {}) }
}
export const hajinRoutes = mapRoutes.map(route => ({
  ...route,
  stops: route.stops.map((at, index) => ({ n: index + 1, at, square: squareOf(at), ...stopAt(at, index === route.stops.length - 1 ? route.destination : undefined) })),
  squares: [...new Set(route.stops.map(squareOf))],
}))
export const hajinRoute = id => hajinRoutes.find(route => route.id === id)
// "Compound Echo", or "South of Wolves Stadium" for a stop beside a place.
export const routeStopLabel = stop => {
  const name = pins.find(pin => pin.id === stop.place)?.name || ''
  return stop.dir ? `${stop.dir[0].toUpperCase()}${stop.dir.slice(1)} of ${name}` : name
}

export const hajinPins = pins
export const hajinPin = id => pins.find(pin => pin.id === id)
// Reports and routes may cite guide-only sources too, videos included.
export const mapSources = { ...intelSources, ...guideSources, ...mapReportSources, ...routeSources, ...hajinBuildingSources, ...hajinThreatSources }
