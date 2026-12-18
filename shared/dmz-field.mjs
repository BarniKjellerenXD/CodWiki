// One result per thing. Keep the actual data in the trackers so the short
// answers, details, map handoffs and saved IDs cannot drift apart.
import { dmzKeys, rankKey, keyPickup, orderedKeyRooms } from './dmz-keys.mjs'
import { dmzLookupItems, itemLookupAliases, itemMapSpots } from './dmz-item-lookup.mjs'
import { dmzIntel } from './dmz-intel.mjs'
import { bossGroups, intelDetail, intelHome } from './dmz-stations.mjs'
import { traitList, traitById } from './dmz-traits.mjs'
import { normalizeLookup, rankLookup } from './dmz-lookup-search.mjs'
import { hajinPins, hajinReports, hajinLayer } from './dmz-map.mjs'
import { x01Areas, x01Approaches, x01Square } from './dmz-x01.mjs'
import { x01Facilities, x01PointForSite } from './dmz-x01-points.mjs'
import { dmzOrders } from './dmz.mjs'
import { upgradesFor, upgradeLines } from './dmz-upgrades.mjs'
import { storyRuns, bossKeys } from './dmz-objectives.mjs'
import { lootEvidence, lootFilters, lootMaps, lootPage } from './dmz-loot.mjs'
import { resupplyPath } from './dmz-resupply.mjs'
import { dmzWeapons } from './dmz-weapons.mjs'

export const fieldTabs = [
  { id: 'key', label: 'Keys', path: '/dmz/stash' },
  { id: 'item', label: 'Items', path: '/dmz/items' },
  { id: 'trait', label: 'Traits', path: '/dmz/traits' },
  { id: 'boss', label: 'Bosses', path: '/dmz/boss-board' },
]
export const itemTypes = {
  ingredients: 'Materials', resources: 'Resources', valuables: 'Valuables', consumables: 'Consumables',
  gear: 'Gear', 'plate-carriers': 'Plate carriers', backpacks: 'Backpacks', tacticals: 'Tacticals',
  lethals: 'Lethals', 'field-upgrades': 'Field upgrades', 'fire-support': 'Fire support',
  other: 'Other', Recipe: 'Recipes', 'Repair part': 'Repair parts', 'Weapon manual': 'Weapon manuals',
  Kit: 'Kits', 'Event item': 'Event items', 'Dog tag': 'Dog tags',
}
export function itemType(item) {
  if (item.kind === 'Recipe') return 'Recipes'
  if (item.kind === 'Material') return 'Materials'
  if (item.kind === 'Valuable') return 'Valuables'
  if (['Repair part', 'Weapon manual', 'Kit', 'Event item', 'Dog tag'].includes(item.kind)) return itemTypes[item.kind]
  if (/backpack/i.test(item.name)) return 'Backpacks'
  if (/armor vest/i.test(item.name)) return 'Plate carriers'
  if (item.detailType === 'Fire Support') return 'Fire support'
  if (item.category === 'Field Upgrades') return 'Field upgrades'
  return itemTypes[item.category] || 'Other'
}
const picks = {
  key: ['counting-room-vault-key', 'x01-deep-vault-406', 'fire-station-storage', 'bank-branch-vault-access', 'x01-archive-closet', 'nenshin-it-room'],
  item: ['rigid-synthetics', 'gold-skull', 'printed-circuit-board', 'irradiated-container', 'self-revive-kit', 'electronic-sensors'],
  trait: ['viper-sense', 'thermal-padding', 'possum', 'plate-organization', 'quick-fix', 'field-crafting'],
  boss: ['the-chemist', 'lieutenant-blix', 'colossus', 'the-doctor', 'lieutenant-tae-hyun', 'the-warden'],
}
const fieldBosses = bossGroups().filter(group => ['lieutenants', 'commanders'].includes(group.id)).flatMap(group => group.entries)
export const fieldGroups = { key: dmzKeys, item: dmzLookupItems, trait: traitList, boss: fieldBosses }
export const featured = Object.fromEntries(Object.entries(picks).map(([id, ids]) => [id, ids.map(key => fieldGroups[id].find(it => it.id === key))]))

const typeLabels = { key: 'Key', item: 'Item', trait: 'Trait', boss: 'Boss' }
export function fieldRecord(kind, data, query = '', place = 'all') {
  const id = data.id
  const uid = kind + '-' + id
  const head = { uid, id, kind, name: data.name, type: typeLabels[kind], data, rarity: data.rarity, grid: '', zone: '', subtitle: '', href: '', tree: '', more: 0 }
  if (kind === 'link') return { ...head, uid: data.href, href: data.href, type: data.type, subtitle: data.subtitle, hint: '' }
  if (kind === 'key') {
    const room = (data.rooms.length > 1 && (query || place !== 'all') ? orderedKeyRooms(data, query, place) : data.rooms)[0]
    const x01 = room?.region === 'x01'
    const approach = x01 && x01Approaches[room.report]
    const grid = (approach && x01Square(approach)) || (x01 && x01PointForSite(room.report)?.grid) || room?.squares[0] || ''
    const zone = x01 ? 'X01' : 'Hajin'
    return { ...head, type: data.type, zone, grid,
      subtitle: [zone, room?.placeName || data.placeName || 'Door unverified'].join(' · '),
      more: Math.max(0, data.rooms.length - 1), hint: keyPickup(data) || 'No verified pickup' }
  }
  if (kind === 'item') {
    const map = data.spots?.length && (query ? itemMapSpots(data, query)[0] : data.spots.find(row => row.map)?.map)
    return { ...head, type: itemType(data), subtitle: data.use, hint: data.get,
      grid: map?.square || '', rarity: data.rarity === 'Resource' ? '' : data.rarity }
  }
  if (kind === 'trait') {
    const tree = data.tree || traitById(data.base)?.tree
    return { ...head, subtitle: data.effect, type: data.kind, tree, hint: tree }
  }
  const zone = intelDetail(data, 'Zone') || 'Hajin'
  return { ...head, type: data.type, zone, subtitle: intelDetail(data, 'Location') || intelDetail(data, 'Find') || data.summary,
    hint: intelDetail(data, 'Drops') || data.summary }
}
const records = new Map(Object.entries(fieldGroups).flatMap(([kind, entries]) => entries.map(entry => [kind + '-' + entry.id, fieldRecord(kind, entry)])))
export const byUid = id => records.get(id === 'item-semtex' ? 'item-sticky-grenade' : id)
export const allRecords = [...records.values()]
export function recordPath(rec, query = '', place = 'all') {
  if (rec.href) return rec.href
  const path = fieldTabs.find(tab => tab.id === rec.kind).path
  const params = new URLSearchParams()
  if (rec.kind === 'key' && rec.data.rooms.length > 1) {
    if (place !== 'all') params.set('area', place)
    const room = orderedKeyRooms(rec.data, query, place)[0]
    if (query && room !== rec.data.rooms[0]) params.set('q', room.squares[0] || room.placeName)
  }
  if (rec.kind === 'item' && query && itemMapSpots(rec.data, query).length > 1) params.set('q', query)
  return path + (params.size ? '?' + params.toString() : '') + '#' + rec.uid
}

function destination(type, name, subtitle, href, aliases = []) {
  return fieldRecord('link', { id: href, href, name, type, subtitle, aliases })
}
const places = [
  ...hajinPins.map(pin => destination('Hajin', pin.name, [pin.square, hajinLayer(pin.layer)?.one, pin.threat].filter(Boolean).join(' · '), '/dmz/hajin?pin=' + pin.id + '#map', pin.aliases)),
  ...hajinReports.filter(r => r.type !== 'key-room').map(r => destination('Hajin', r.name, r.where, '/dmz/hajin?pin=' + r.id + '#map', r.squares)),
  ...x01Areas.map(area => destination('X01', area.name, area.hint, '/dmz/x01?area=' + area.id + '#areas', [area.grid])),
  ...x01Facilities.map(site => destination('X01', site.name, site.where, '/dmz/x01?area=' + site.area + '&site=' + site.id + '#areas', [site.grid, ...(site.aliases || [])])),
]
const lootLocations = lootMaps.flatMap(zone => {
  const { containers, areas } = lootFilters(zone)
  const result = (row, container) => destination('Loot finder', row.name + ' loot',
    zone + ' · ' + row.total.toLocaleString('en-US') + ' recorded openings',
    container ? lootPage(zone, '', row.name) : lootPage(zone, row.name),
    [row.name, zone + ' ' + row.name, row.name + ' ' + zone, row.name + ' drops'])
  return [...containers.map(r => result(r, true)), ...areas.map(r => result(r, false))]
})
const guides = [
  destination('Directory', 'Keys & locked rooms', 'Find a key, a door or a map grid.', '/dmz/stash', ['keys', 'key', 'key locations', 'key tracker', 'keycards']),
  destination('Directory', 'Items & loot', 'Find loot, sources and recipes.', '/dmz/items', ['items', 'item', 'equipment', 'materials']),
  destination('Directory', 'Operator traits', 'Compare effects, point costs and Prestige.', '/dmz/traits', ['traits', 'trait', 'perks']),
  destination('Directory', 'Boss Board', 'Find bosses and their drops.', '/dmz/boss-board', ['bosses', 'boss', 'lieutenants', 'commanders']),
  destination('Directory', 'Weapons', 'Compare prices and builds.', '/dmz/gunsmith', ['guns', 'builds', 'loadouts', 'gunsmith']),
  destination('Directory', 'Missions', 'Find story rewards and where to start.', '/dmz/intel/missions', ['story missions', 'operations']),
  destination('Directory', 'Order tracker', 'Track objectives across Hajin and X01.', '/dmz/orders', ['orders', 'tasks']),
  destination('Directory', 'DMZ levels', 'Look up rewards from level 1 to 70.', '/dmz/guide#levels', ['level rewards', 'levels', 'unlocks']),
  ...storyRuns.map(run => destination('Story mission', run.entry.name, run.plan, '/dmz/intel/missions#run-' + run.id, [run.name, run.location])),
  ...dmzWeapons.map(weapon => destination('Weapon', weapon.name, [weapon.class, weapon.price, weapon.get].filter(Boolean).join(' · '), '/dmz/gunsmith#weapon-' + weapon.id, [weapon.id])),
  ...dmzOrders.map(order => destination('Order', order.name, order.tasks.map(t => t.text).join(' · '), '/dmz/orders#order-' + order.id, [order.chapter])),
  ...dmzIntel.filter(entry => ['missions', 'exfil', 'mechanics', 'fob', 'economy', 'vehicles'].includes(entry.category) && !entry.tracked && !entry.orderAlias)
    .filter(entry => !storyRuns.some(run => run.entry.id === entry.id))
    .map(entry => destination(entry.type || 'Intel', entry.name, entry.summary, intelHome(entry))),
  ...upgradeLines.map(line => destination('FOB upgrade', line.name, line.effect, '/dmz/upgrades#upgrade-' + line.id, [line.name + ' upgrade'])),
  destination('Event', 'X01 Resupply', 'Grigori’s six trades and extraction list · Dec 15 – Jan 5', resupplyPath, ['Grigori', 'resupply run', 'event', 'what to trade']),
  destination('Tool', 'FOB upgrades', 'See how much to save for your remaining tiers.', '/dmz/upgrades', ['what to keep', 'materials needed', 'upgrade tracker', 'upgrades', 'upgrade']),
  destination('Tool', 'Loot finder', 'Compare openings by area and container on Hajin and X01.', '/dmz/loot', ['loot', 'loot table', 'drop rates', 'where to loot', 'container loot']),
  destination('Tool', '3D Printer', 'Build a shopping list for FOB and X01 recipes.', '/dmz/printer', ['craft', 'crafting']),
  destination('Tool', 'Trait planner', 'Plan your 18 points and compare choices.', '/dmz/operators#traits', ['operators', 'build']),
  destination('Guide', 'Progression guide', 'From first deployment to endgame.', '/dmz/guide', ['beginner', 'rewards', 'getting started']),
  destination('Map', 'Hajin', 'Interactive map · Exclusion Zone', '/dmz/hajin', ['Hajin map']),
  destination('Map', 'X01', 'Floor maps · Black Site', '/dmz/x01', ['X01 map', 'x-01']),
]
// Precompute for live search. A query about a pickup or effect can also find
// the item by its use, a related upgrade, a container, or a named room.
const index = [...allRecords, ...places, ...guides, ...lootLocations].map(record => {
  const r = record.data
  const names = [record.name, record.href ? '' : record.id, ...(r?.aliases || [])]
  const extra = [record.hint, record.subtitle, record.type, record.rarity]
  const locations = [...(r?.locations || [])]
  if (record.kind === 'item') {
    names.push(...itemLookupAliases(r))
    for (const sample of lootEvidence(record.uid)) {
      for (const source of [...sample.areas, ...sample.containers]) locations.push(source.name, sample.zone + ' ' + source.name)
    }
    extra.push(...(r.search || []), ...upgradesFor(r.id).map(t => t.name))
  }
  if (record.kind === 'trait') extra.push(record.tree, r.kind, 'trait')
  if (record.kind === 'boss') extra.push(...bossKeys(record.id).map(key => key.name), ...(r.details || []).map(([, text]) => text))
  return { record, names, locations: [...new Set(locations)], context: normalizeLookup(extra.filter(Boolean).join(' ')) }
})
export function searchField(input, scope = 'all') {
  const query = normalizeLookup(input)
    .replace(/^(?:how|where) (?:can i |do i |to )?(?:find|get|obtain|unlock|farm|is|are) (?:the |a |an )?/, '')
    .replace(/\bx 0?1\b/g, 'x01').replace(/^([a-j]) (\d{1,2})$/, '$1$2').replace(/\barmour\b/g, 'armor')
  if (!query) return []
  const found = []
  for (const { record, names, locations, context } of index) {
    if (scope !== 'all' && scope !== record.kind) continue
    let score = record.kind === 'key' ? rankKey(record.data, query) : rankLookup(query, names, locations, [context])
    if (!score) continue
    if (record.kind === 'key' && /^[a-j]\d{1,2}$/.test(query)) score += 220
    // An exact map point, piece of gear or key should outrank a filter for the same name.
    if (record.type === 'Loot finder' && score === 300) score--
    if (record.kind === 'link' && score < 299) score *= .85
    if (record.type === 'Story mission' && score === 300) score += 10
    if (score === 1 && context.includes(query)) score += 2
    found.push({ record, score })
  }
  return found.sort((a, b) => b.score - a.score || a.record.name.localeCompare(b.record.name)).map(hit => hit.record)
}
