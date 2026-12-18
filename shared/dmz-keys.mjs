// DMZ key tracker: every key and locked room in the Intel database, merged with
// the key rooms reported on the Hajin Tac-Map. Players mark keys held or used;
// marks stay on the device, apart from Zombies progress and the Orders tracker.

import { x01Square, x01Approaches } from './dmz-x01.mjs'
import { x01PointForSite } from './dmz-x01-points.mjs'
import { centralDoors, centralItems } from './dmz-reference.mjs'
import { dmzIntel } from './dmz-intel.mjs'
import { hajinPins, hajinPin, hajinReport, hajinReports } from './dmz-map.mjs'
import { locationSearch, normalizeLookup, rankLookup } from './dmz-lookup-search.mjs'

export const DMZ_KEYS_CHECKED = '18 Dec 2026'

// Intel `keys` entries about keys and doors in general, or doors that no key
// is known to open. The tracker links them instead of listing them as keys.
export const KEY_GUIDE_IDS = [
  'keys', 'lieutenant-keys-and-loot-rooms', 'keys-keypad-doors', 'poi-power-and-security-puzzles',
  'alternate-entrances-and-breaching', 'heavenly-luck-casino-vault', 'casino-penthouse-cartel-hideout',
]

const RARITIES = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Ultra']
const majors = hajinPins.filter(pin => pin.layer === 'poi').map(pin => pin.id)

// The major location a place belongs to, or the place itself when it stands alone.
function topPlace(pin) {
  const parent = pin.parent && hajinPin(pin.parent)
  return parent && parent.id !== pin.id ? parent : pin
}

const bare = name => name.replace(/\s*\(.*\)$/, '')
const sameName = (a, b) => [a, b].map(name => bare(name).toLowerCase().replace(/^the\s+|\s+key$/g, '').replace(/[^a-z0-9]/g, '')).reduce((x, y) => x === y)

function roomOf(report) {
  const pin = report.anchor ? hajinPin(report.anchor) : undefined
  return {
    report: report.id, name: bare(report.name), where: report.where, confidence: report.confidence,
    ...(report.access ? { guide: report } : {}),
    // A room with no square of its own falls back to its place's square.
    squares: report.squares || (pin ? [pin.square] : []), placeSquare: !report.squares && !!pin,
    ...(pin ? { place: pin.id, placeName: pin.name, area: topPlace(pin).id, areaName: topPlace(pin).name } : {}),
    ...(report.videos?.length ? { videos: report.videos } : {}),
  }
}

const keyRooms = hajinReports.filter(report => report.type === 'key-room')
const keyEntries = dmzIntel.filter(entry => entry.category === 'keys')
const rarityOf = entry => {
  const word = (entry.details || []).find(([label]) => label === 'Rarity')?.[1].split(/[\s(]/)[0]
  return RARITIES.includes(word) ? word : undefined
}

// Key IDs are saved on players' devices: never rename one.
const fromIntel = keyEntries.filter(entry => !KEY_GUIDE_IDS.includes(entry.id)).map(entry => {
  const rooms = entry.x01Rooms || keyRooms.filter(report => report.intel === entry.id).map(roomOf)
  // A key with no reported room may still name a major location in Intel.
  const place = rooms.length ? undefined : hajinPins.find(pin => pin.layer === 'poi' && pin.intel?.includes(entry.id))
  return {
    id: entry.id, name: entry.name, type: entry.type, intel: entry.id, confidence: entry.confidence, rarity: rarityOf(entry), summary: entry.summary,
    // A room is named only where its name differs from the key's.
    rooms: rooms.map(room => room.name && sameName(room.name, entry.name) ? { ...room, name: undefined } : room),
    ...(place ? { place: place.id, placeName: place.name } : {}),
  }
})
// Reported rooms whose Intel card is not a key (a Lieutenant, say) get an entry of their own.
const fromReports = keyRooms.filter(report => !fromIntel.some(key => key.intel === report.intel)).map(report => ({
  // A room whose key has no Intel card yet takes the key's name when sources give one.
  id: report.id, name: report.key || bare(report.name), type: report.key ? 'Key' : 'Locked room', intel: report.intel, confidence: report.confidence, rooms: [{ ...roomOf(report), name: undefined }],
}))

const areaOf = key => key.rooms.find(room => room.area)?.area || key.place
const areaRank = id => id ? (majors.includes(id) ? majors.indexOf(id) : majors.length) : majors.length + 1
export const dmzKeys = [...fromIntel, ...fromReports]
  .map(key => ({
    ...key, area: areaOf(key), rarity: key.rarity || centralDoors[key.id]?.rarity || centralItems[key.id]?.rarity,
    sell: centralItems[key.id]?.sell,
  }))
  .sort((a, b) => areaRank(a.area) - areaRank(b.area) || (a.area || '').localeCompare(b.area || '') || a.name.localeCompare(b.name))

// The key that opens a reported room, so the Tac-Map can show held and used keys.
const keyByReport = new Map(dmzKeys.flatMap(key => key.rooms.map(room => [room.report, key])))
export const keyOfReport = id => keyByReport.get(id)

export const dmzKeyGuides = KEY_GUIDE_IDS.map(id => keyEntries.find(entry => entry.id === id)).filter(Boolean)

// Places a key's rooms sit in, major locations first; the place filter offers these.
export const dmzKeyPlaces = [...new Set(dmzKeys.flatMap(key => key.rooms.length ? key.rooms.map(room => room.area) : [key.place]).filter(Boolean))]
  .sort((a, b) => areaRank(a) - areaRank(b) || a.localeCompare(b))
  .map(id => ({ id, name: id === 'x01' ? 'X01 Black Site' : hajinPin(id).name }))

export const keyPlaceIds = key => key.rooms.length ? key.rooms.map(room => room.area).filter(Boolean) : key.place ? [key.place] : []
export const keySquares = key => [...new Set(key.rooms.flatMap(room => room.squares))]

const intelById = new Map(dmzIntel.map(entry => [entry.id, entry]))
const keyDetail = (key, label) => intelById.get(key.intel)?.details?.find(([name]) => name === label)?.[1]

// Short forms of the acquisition evidence preserved in the Intel entries and
// map reports. Generic loot, competing reports and named rewards stay distinct.
const pickups = {
  'silo-control-room': 'No dedicated pickup is verified. Players have used Door Breacher Charges. The loose side-room key may only open the inner bunker room.',
  'shopping-drc-locker': 'A player found one in the server-building safe at Cheonwang Peak Array. Other field containers can also roll it.',
  'x01-archive-closet': 'Search X01 containers and check the backpack of Blix. The card is a possible drop.',
  'boathouse-key': 'In Operation Fallen Ember, finish the warhead objective, then loot the nearby Colossus.',
  'helicopter-key': 'During Sky Heist, defeat the pilot at The Grid. Take the key to the heavy chopper in Cheongun Outskirts.',
  'k9-core-terminal-room-citadel-east-wing': 'Loot robot dogs in the Citadel East Wing. The final terminal needs four cores.',
  'kangs-arms-incinerator': 'Reported drop from The Warden.',
  'prison-encampment-storage': 'Search duffels in Deadtown and farmhouses in Imjin Farmland. Both are reported finds.',
  'silo-01-bunker-room-north-of-14th-political-prison': 'The sources disagree on how to open this bunker.',
  'south-block-armory-the-citadel': 'After opening the Main Control Room, check the counter near the computer. The key can be absent.',
  'the-citadel-main-control-room': 'Reported by the monitor beyond the East Wing K9 Core Terminal.',
  'the-citadel-secondary-control-room': 'Restore South Wing power and check the side room by the two monitors.',
  'citadel-south-wing-supply-room': 'Loot containers or a reported drop from prison guards.',
  'air-base-access-card-multi-use': 'Search the objective areas during Iron Citadel. Leave a backpack slot free. Also found in a jacket.',
  'air-base-drc-weapons-locker': 'Random loot. A duffel in Imjin Farmland held one.',
  'airbase-armory-keycard': 'Take a multi-use Air Base Access Card to the upgrade terminal at Admin Complex No. 2. This produces a single-use card.',
  'commandant-office': 'Reported in a jacket in Cheongun Outskirts and a duffel at the Re-Education Center.',
  'field-depot': 'Field loot. One was found in a bunk-side duffel in the North Korean Wilderness.',
  'supreme-leader-access-card': 'Reported from Operation Iron Citadel or a drop from Lt. Bale.',
  'weapons-mod-workshop': 'Search jackets, residential containers and bags across Hajin. No fixed pickup is known.',
  'haksan-school-armory': 'Random loot. An X01 player found one in a jacket in Lt. Chol-Min’s Stash Room.',
  're-education-center-annex': 'Random loot, including reported finds on the moving train.',
  'underground-equipment-storage-deadtown': 'Reported in containers in the Re-Education Center.',
  'underground-propaganda-store-room': 'Random loot, including reported finds on the moving train.',
  'goranis-scout-overlook-key-room': 'Gorani can drop the key.',
  'hoesik-supply-room-key': 'Field loot. One was filmed in a kitchen duffel at Namjin Riverside.',
  'imjin-mill-foremans-office': 'Reported drop from AI enemies in Imjin Farmland.',
  'mill-explosives-lab': 'Reported on an upper mill control-room desk. Sources disagree on the room.',
  'rice-mill-bunker': 'Check industrial lockers at Imjin Farmland. A player also found one in the X01 Medical Wing.',
  'counting-room-vault-key': 'Finish Operation Silent Ledger. For another copy, try Haksan School Armory or the locker on the Rice Mill catwalk.',
  'fire-station-storage': 'Check the station itself. Try Cheongun’s briefing table, the sink and bench at NuriGo, or under the stairs at Imjin.',
  'gun-store-weapons-locker-key': 'Open an Explosives Equipment Kit (Lv. 16) or Trap Equipment Kit (Lv. 42). Also reported as field loot.',
  'jin-taes-private-lounge': 'Reported drop from Lt. Jin-Tae.',
  'mechanics-shack': 'Random loot. A military locker on the passenger train is one reported find.',
  'train-depot-storageroom': 'Random loot. Check lockers in Deadtown for a reported pickup.',
  'vault-armory': 'Reported in a Songdo Wharf duffel, loose on the casino carpet and inside a processed Irradiated Container.',
  'hazard-storehouse': 'Field loot. One was found in a Field Depot military locker.',
  'reactor-drc-locker': 'Reported from Operation Fallen Ember. One also turned up in an air base bag.',
  'reactor-02-control-room': 'One card was found in a duffel in the Commandant Office at Chang-san Air Base. Loot varies.',
  'the-chemists-secure-armory': 'Can drop from The Chemist at Haneul Nuclear Reactor.',
  'knrp-reactor-01': 'Random loot. One was found in a jacket in Hajin City.',
  'hospital-chemical-lab-mirae-general-hospital': 'On hospital floor 7, go through the wooden double doors by the offices 701–712 sign. Check the desk and dark shelves.',
  'hospital-chemical-lockers-mirae-general-hospital': 'Check the steel tables in the morgue, then the underground lab benches beside the test tubes.',
  'the-doctors-command-office': 'Can drop from The Doctor at Mirae General Hospital.',
  'design-center-directors-office-hanwoori-design-complex': 'Filmed near the roof of Minsok Art School. The pickup can vary.',
  'executive-arms-auction': 'Random loot. Try the safe in the south office at Cheonwang Peak Array.',
  'gas-station-electrical-room': 'Search jackets, residential containers and bags across Hajin. No fixed pickup is known.',
  'hanex-guard-station': 'Search jackets, residential containers and bags across Hajin. No fixed pickup is known.',
  'hanwoori-art-records-room': 'Random loot. One turned up in a jacket in Admin Complex No. 2.',
  'hotel-lucera-lobby': 'The lock prompt is documented. Reports disagree whether its key exists.',
  'lucera-suite-703-bedroom-key': 'Search jackets, residential containers and bags across Hajin. No fixed pickup is known.',
  'nenshin-it-room': 'One player found it in an apartment locker. No fixed pickup is known.',
  'netshin-security-office': 'Reported in rooms at Hotel Lucera.',
  'the-grid-side-access': 'Random container loot, including a reported find in X01.',
  'old-barber-shop': 'Random loot. One reported find was in the Imjin Mill Foreman’s Office.',
  'rozes-high-rise-armory': 'Complete Operation Grid Assault or check Roze’s loot. The drop can vary.',
  'bank-branch-vault-access': 'Search behind the teller windows, including the floor near the cash. Look for a car battery and a three-digit note in the same branch.',
  'shop-records-room': 'One find in a military bag in a Compound Charlie bunkhouse.',
  'militia-arms-depot-key': 'Reported in a duffel bag in the Citadel East Wing (B3).',
  'police-weapon-depository': 'Search jackets, residential containers and bags across Hajin. No fixed pickup is known.',
  'gangbyeon-apartment-a-compound-echo': 'Key pickup disputed. Players enter through the car park.',
  'gangbyeon-apartment-b-stronghold-compound-echo': 'Search Compound Echo’s apartments via the car park. Check bookshelves southwest of B and desk drawers in A.',
  'haejeok-radio-station-imjin-suburb': 'Search jackets, residential containers and bags across Hajin. No fixed pickup is known.',
  'black-market-weapons-locker-key': 'Open the Lv. 46 Recon Equipment Kit, or try lockers, jackets and duffels. Finds include the casino and Compound Charlie.',
  'police-station-armory': 'Search inside the station. Check tables upstairs and the office behind reception, including the floor.',
  'police-station-key': 'Recon Equipment Kit (Lv. 19).',
  'x01-deep-vault-106': 'Reported drop from Tae-Hyun in the Data Center.',
  'x01-deep-vault-301': 'Can drop from The Captain.',
  'x01-deep-vault-406': 'Use Executive Access in Admin Offices and check the desk inside. The card also appears as random loot.',
  'x01-executive-room': 'Encode a blank keycard for Executive Access at the Supply Depot.',
  'x01-maintenance-room': 'Encode for Maintenance Access at the Supply Depot. Also reported as field loot.',
  'x01-small-test-chamber': 'Encode a blank keycard for Engineering Access at the Data Center.',
  'x01-audit-room': 'Encode for Audit Officer Access at the Data Center. Also reported as field loot.',
  'x01-superintendents-office': 'Check the backpack of Blix or search X01 jackets. One card turned up in the Motor Pool.',
  'x01-chol-mins-stash-room': 'Players report a drop from Tae-Hyun. Guides disagree on whether Chol-Min also drops it.',
  'x01-vault-drc-locker-key': 'Random X01 loot. Players also report a possible drop from Blix. Keep a spare for the locker Order.',
  'x01-staff-emergency-exfil-keycard': 'X01 loot or craft at the X01 field printer.',
  'x01-encodable-blank-keycard': 'X01 Orders or craft at the X01 field printer.',
  'x01-super-user-data-access-keycard': 'Reported in the flooded barracks under the Supply Depot.',
}

export const keyPickupEvidence = {
  ...Object.fromEntries(Object.keys(centralDoors).map(id => [id, ['codcentral-mw4-dmz-keys']])),
  'boathouse-key': ['mw4-season-1-patch-notes', 'codcentral-mw4-dmz-keys'],
  'helicopter-key': ['codcentral-mw4-dmz-keys'],
  'fire-station-storage': ['codcentral-mw4-dmz-keys', 'reddit-clinics-banks'],
  'south-block-armory-the-citadel': ['reddit-south-block'],
  'silo-control-room': ['reddit-silo-breach'],
  'x01-archive-closet': ['x01-central-archive'],
  'x01-deep-vault-406': ['codcentral-mw4-dmz-keys'],
  'x01-chol-mins-stash-room': ['codcentral-mw4-dmz-keys'],
  'air-base-drc-weapons-locker': ['codcentral-mw4-dmz-keys', 'dmzmap-keys'],
  'field-depot': ['codcentral-mw4-dmz-keys'],
  'weapons-mod-workshop': ['codcentral-mw4-dmz-keys'],
  'hoesik-supply-room-key': ['codcentral-mw4-dmz-keys'],
  'mechanics-shack': ['dmzmap-keys'],
  'train-depot-storageroom': ['codcentral-mw4-dmz-keys', 'dmzmap-keys'],
  'vault-armory': ['codcentral-mw4-dmz-keys'],
  'hazard-storehouse': ['codcentral-mw4-dmz-keys'],
  'hanex-guard-station': ['codcentral-mw4-dmz-keys'],
  'hotel-lucera-lobby': ['codcentral-mw4-dmz-keys'],
  'lucera-suite-703-bedroom-key': ['codcentral-mw4-dmz-keys'],
  'gangbyeon-apartment-a-compound-echo': ['codcentral-mw4-dmz-keys'],
  'nenshin-it-room': ['pcgamer-call-of-duty-modern-warfare'],
  'bank-branch-vault-access': ['codcentral-mw4-dmz-keys', 'reddit-clinics-banks', 'dmzmap-keys', 'ivanwarx-hajin-bank-vaults'],
  'x01-superintendents-office': ['x01-central-superintendent', 'codcentral-mw4-dmz-keys'],
  'x01-vault-drc-locker-key': ['x01-central-drc', 'reddit-drc-keys'],
}

export function keyPickup(key) {
  return pickups[key.id] || ['Obtain', 'Reward', 'Key from', 'Pickup', 'Found in']
    .map(label => keyDetail(key, label)).find(Boolean) || key.rooms[0]?.guide?.access.pickup
}

export function keyUse(key) {
  const vault = x01PointForSite(key.rooms[0]?.report)
  if (vault?.level) return vault.id === 'vault-core' ? 'DRC locker inside the Core Room. The gate needs a separate card.'
    : `Deep Vault gate near D3 and ${vault.name} on ${vault.level.toLowerCase()}.`
  if (key.id === 'x01-encodable-blank-keycard') return 'Makes a specific access card at an encoder.'
  if (key.id === 'x01-super-user-data-access-keycard') return 'Extract with it for the Water Wading Order.'
  if (key.id === 'police-station-key') return keyDetail(key, 'Opens')
  return undefined
}

// What published openings have shown inside each key's rooms, as a haul tier: an editorial
// call, never a rank or a drop rate. openings counts the published openings (a write-up or
// video that opens the room and shows what was inside). sources are the pages behind them,
// or, where no opening is published, the pages that show the room.
export const HAULS = [
  { id: 'top', label: 'Top haul' },
  { id: 'steady', label: 'Steady haul' },
  { id: 'starter', label: 'Starter haul' },
]
export const KEY_HAULS = {
  'counting-room-vault-key': { haul: 'top', openings: 6, sources: ['gamerant-counting-room-vault-key', 'mw4meta-best-loot-spots', 'dmztracker-valuables', 'youtube-m-wmh49eqk0', 'youtube-10vlyimbvuu', 'youtube-fqrecqctutc'] },
  // Both DMZ Codex pages write up the run in the video, so this is one opening.
  'jin-taes-private-lounge': { haul: 'top', openings: 1, sources: ['dmzcodex-jin-tae-private-lounge', 'dmzcodex-items-jin-taes-private', 'youtube-t1j2laas3vs'] },
  'supreme-leader-access-card': { haul: 'top', openings: 3, sources: ['gamerant-supreme-leader-bunker-location', 'mw4meta-best-loot-spots', 'reddit-1xeahkp'] },
  'reactor-drc-locker': { haul: 'top', openings: 3, sources: ['dmzcodex-reactor-drc-locker-guide', 'mw4meta-best-loot-spots', 'reddit-1xdlss1'] },
  'rozes-high-rise-armory': { haul: 'top', openings: 1, sources: ['gamerant-rozes-highrise-armory-location'] },
  'the-chemists-secure-armory': { haul: 'top', openings: 1, sources: ['youtube-fqq_niskd14'] },
  'vault-armory': { haul: 'top', openings: 1, sources: ['youtube-86olmsrtjo8'] },
  'shopping-drc-locker': { haul: 'top', openings: 1, sources: ['dmzcodex-shopping-drc-locker-guide', 'dmzcodex-drc-lockers'] },
  'air-base-drc-weapons-locker': { haul: 'top', openings: 1, sources: ['dmzcodex-air-base-drc-locker'] },
  // These two are one run each, shown in the video and written up by DMZ Codex.
  'train-depot-storageroom': { haul: 'steady', openings: 1, sources: ['dmzcodex-rail-depot-storage-key', 'youtube-nmwm5jjkt7w'] },
  'hazard-storehouse': { haul: 'steady', openings: 1, sources: ['dmzcodex-hazard-storehouse-key', 'youtube-x50zjbnjfkw'] },
  'hoesik-supply-room-key': { haul: 'steady', openings: 1, sources: ['dmzcodex-items-hoesik-supply-room'] },
  'black-market-weapons-locker-key': { haul: 'steady', openings: 0, sources: ['youtube-el5jwsztuy0'] },
  'police-station-armory': { haul: 'steady', openings: 1, sources: ['mw4meta-best-loot-spots'] },
  'gun-store-weapons-locker-key': { haul: 'steady', openings: 0, sources: ['youtube-6eu9cjjwxgg'] },
  'militia-arms-depot-key': { haul: 'steady', openings: 0, sources: ['dexerto-wikis-keys-militia-arms'] },
  're-education-center-annex': { haul: 'steady', openings: 1, sources: ['dmzcodex-re-education-center-annex', 'dmzcodex-dmz-keys-loot-rooms-guide'] },
  'mirae-electrical-room': { haul: 'starter', openings: 1, sources: ['dmzcodex-mirae-electrical-room'] },
  'coin-mining-den': { haul: 'starter', openings: 0, sources: ['youtube-lqcunvlvc24'] },
  'mechanics-shack': { haul: 'starter', openings: 1, sources: ['youtube-qyeywhox8ya'] },
  'old-barber-shop': { haul: 'starter', openings: 0, sources: ['youtube-ue93msx6tak', 'youtube-afupfbizixe'] },
  'fire-station-storage': { haul: 'starter', openings: 2, sources: ['codcentral-mw4-dmz-fire-station-storage-key', 'zone-x-fire-station'] },
}

export const keyHaul = key => KEY_HAULS[key.id]
const haulRank = key => key.id in KEY_HAULS ? HAULS.findIndex(item => item.id === KEY_HAULS[key.id].haul) : HAULS.length
export const openingsLabel = count => count ? `${count} opening${count > 1 ? 's' : ''}` : 'No opening published yet'
// 'Top haul · 3 openings'; a key with no haul call has no label.
export function haulLabel(key) {
  const haul = KEY_HAULS[key.id]
  return haul ? `${HAULS.find(item => item.id === haul.haul).label} · ${openingsLabel(haul.openings)}` : undefined
}
// Top hauls first, then steady and starter, then keys with no haul call; more openings first
// within a tier. Ties keep their order.
export const sortKeysByHaul = keys => [...keys].sort((a, b) => haulRank(a) - haulRank(b) || (KEY_HAULS[b.id]?.openings || 0) - (KEY_HAULS[a.id]?.openings || 0))

// The videos on a key's room reports, each once, for its Watch it done fold.
export function keyVideos(key) {
  const seen = new Set()
  return key.rooms.flatMap(room => room.videos || []).filter(video => {
    const id = `${video.id}@${video.at || ''}`
    return !seen.has(id) && seen.add(id)
  })
}

// The tracker, global search and Tac-Map all recognize the same door and item names.
export function roomSearchNames(room) {
  const report = hajinReport(room.report)
  const aliases = room.guide?.access.aliases || []
  const extra = {
    'nenshin-it-room': ['Nenshin IT Room', 'Netshin Server Room', 'Nenshin Server Room'],
    'counting-room-vault-heavenly-luck-casino': ['Counting Room', 'Casino Vault'],
    'train-depot-storageroom-cheongun-village': ['Rail Depot Storage', 'Train Depot Storage Room'],
    'knrp-reactor-01': ['KNRP Reactor 01'],
    'x01-deep-vault-301-site-1': ['X01 Vault Access Keycard', 'Room 301'],
    'x01-deep-vault-106-site-1': ['Room 106'],
    'x01-deep-vault-406-site-1': ['Room 406'],
    'x01-executive-room-site-1': ['Executive Access'],
    'x01-maintenance-room-site-1': ['Maintenance Access'],
    'x01-small-test-chamber-site-1': ['Engineering Access'],
    'x01-audit-room-site-1': ['Audit Officer Access'],
  }
  const facility = room.region === 'x01' && x01PointForSite(room.report)
  const gate = facility?.level && facility.id !== 'vault-core' && x01PointForSite('vault-gate')
  const siteNames = facility ? [
    facility.name, ...(gate ? [gate.name, ...gate.aliases] : []),
    ...(facility.level || facility.id.endsWith('-shaft') ? facility.aliases : []),
  ] : []
  return [report?.name, report?.name && bare(report.name), report?.key, ...siteNames, ...aliases, ...(extra[room.report] || [])].filter(Boolean)
}

function mapSquares(room) {
  const point = x01PointForSite(room.report)
  const at = x01Approaches[room.report] || point?.at
  return [...(at ? [x01Square(at)] : []), ...(point?.grid.match(/[A-J]\d+/g) || []),
    ...(point?.aliases?.filter(name => /^[A-J]\d+$/.test(name)) || []),
    ...(point?.level && point.id !== 'vault-core' ? ['D3'] : [])]
}
const roomPlaces = room => [
  room.placeName, room.areaName, ...room.squares, ...mapSquares(room),
  ...(room.place ? hajinPin(room.place)?.aliases || [] : []),
  ...(room.area ? hajinPin(room.area)?.aliases || [] : []),
]
const gridQuery = query => query.trim().match(/^([a-j])[\s-]*([1-9]|10)$/i)?.slice(1).join('').toUpperCase()

export function rankKey(key, query) {
  const square = gridQuery(query)
  if (square) {
    if (keySquares(key).includes(square)) return 100
    // Approach and room squares can differ. Preserve the original room labels.
    return key.rooms.some(room => mapSquares(room).includes(square)) ? 90 : 0
  }
  const names = [key.name, `${key.name} ${key.type}`, key.id, keyDetail(key, 'Door label'),
    ...key.rooms.flatMap(room => [room.name, ...roomSearchNames(room)])]
  const locations = [key.placeName, ...key.rooms.flatMap(roomPlaces)]
  const context = [keyPickup(key), key.type, key.rarity, key.summary, ...key.rooms.map(room => room.where)]
  const text = normalizeLookup(query)
  const shorter = text.replace(/ (?:key|keycard|key card)$/, '')
  const score = rankLookup(text, names, locations, context)
  if (text === shorter) return score
  return Math.max(score, rankLookup(shorter, names, locations, context) - 5)
}

// Choose the door in the requested location first when a key opens several.
export function orderedKeyRooms(key, query, place = 'all') {
  const text = gridQuery(query) || query
  const placeQuery = locationSearch(text, [key.name])
  const score = room => (place !== 'all' && [room.place, room.area].includes(place) ? 1000 : 0)
    + Math.max(rankLookup(text, [room.name, ...roomSearchNames(room)], roomPlaces(room), [room.where]),
      rankLookup(placeQuery, [], roomPlaces(room), [room.where]))
  return [...key.rooms].sort((a, b) => score(b) - score(a))
}

// mark: all | held | used | none. place: a place id, 'all', or
// 'none' for keys with no place on the map yet.
export function filterKeys(keys, { query = '', mark = 'all', place = 'all', confidence = null, marks = {} } = {}) {
  const found = keys.filter(key =>
    (mark === 'all' || (mark === 'none' ? !marks[key.id] : marks[key.id] === mark))
    && (place === 'all' || (place === 'none' ? !keyPlaceIds(key).length : keyPlaceIds(key).includes(place)))
    && (!confidence || confidence.includes(key.confidence)))
  if (!query.trim()) return found
  return found.map(key => ({ key, score: rankKey(key, query) }))
    .filter(match => match.score)
    .sort((a, b) => b.score - a.score).map(match => match.key)
}

export const DMZ_KEYS_KEY = 'codwiki-dmz-keys-v1'
/** @type {Array<'held' | 'used'>} */
export const KEY_MARKS = ['held', 'used']

// Key IDs that research merges retired, and the key each one became, so saved marks carry over.
export const KEY_MOVED = { 'gorani-loot-room-rice-mill-rooftop': 'goranis-scout-overlook-key-room' }

// Keeps only known key IDs marked held or used.
export function normalizeDmzKeys(raw) {
  const marks = {}
  const old = id => Object.keys(KEY_MOVED).find(from => KEY_MOVED[from] === id)
  for (const key of dmzKeys) {
    const value = raw?.marks?.[key.id] ?? raw?.marks?.[old(key.id)]
    if (KEY_MARKS.includes(value)) marks[key.id] = value
  }
  return { marks }
}

export function readDmzKeys(raw) {
  try {
    const value = JSON.parse(raw)
    return normalizeDmzKeys(value?.version === 1 ? value : {})
  } catch { return normalizeDmzKeys({}) }
}

export function keyTally(marks) {
  const values = Object.values(marks)
  return { held: values.filter(value => value === 'held').length, used: values.filter(value => value === 'used').length, total: dmzKeys.length }
}
