import { lootCounts, lootIds } from './dmz-loot-counts.mjs'
import { hajinPin, hajinReport } from './dmz-map.mjs'
import { x01Areas } from './dmz-x01.mjs'
import { placeLink } from './dmz-stations.mjs'

// Each entry counts containers where a player saw the item, regardless of
// stack size. Unnamed areas still contribute to zone and container totals.
export const lootMaps = ['Hajin', 'X01']
const empty = () => ({ total: 0, counts: /** @type {Record<string, number>} */ ({}) })
const zones = new Map()
function accumulate(target, n, pairs) {
  target.total += n
  for (let i = 0; i < pairs.length; i += 2) {
    const uid = lootIds[pairs[i]]
    target.counts[uid] = (target.counts[uid] || 0) + pairs[i + 1]
  }
}
function group(bins, label) {
  if (!bins.has(label)) bins.set(label, { ...empty(), name: label })
  return bins.get(label)
}
for (const zone of lootMaps) {
  const aggregate = { ...empty(), areas: new Map(), containers: new Map(), pairs: new Map() }
  for (const [area, container, total, ...counts] of lootCounts[zone]) {
    accumulate(aggregate, total, counts)
    accumulate(group(aggregate.containers, container), total, counts)
    if (area) {
      accumulate(group(aggregate.areas, area), total, counts)
      accumulate(group(aggregate.pairs, area + '|' + container), total, counts)
    }
  }
  zones.set(zone, aggregate)
}

export function lootSample(zone, area = '', container = '') {
  const data = zones.get(zone)
  if (!data) return empty()
  if (area && container) return data.pairs.get(area + '|' + container) || empty()
  if (area) return data.areas.get(area) || empty()
  if (container) return data.containers.get(container) || empty()
  return data
}

export function lootFilters(zone, area = '', container = '') {
  const data = zones.get(zone)
  const names = which => Array.from(data[which].keys(), String).sort((a, b) => a.localeCompare(b, 'en'))
  return {
    areas: names('areas').map(name => ({ name, total: lootSample(zone, name, container).total })),
    containers: names('containers').map(name => ({ name, total: lootSample(zone, area, name).total })),
  }
}

// Suggest one pair players can act on. Choose the largest number of matching
// openings with a mapped area, not a high percentage from a tiny sample.
export function lootPair(zone, uid, containerFilter = '') {
  const zoneData = zones.get(zone)
  if (!zoneData?.counts[uid]) return
  const candidates = []
  for (const { name, total, counts } of zoneData.pairs.values()) {
    const count = counts[uid] || 0
    if (total < 10 || count < 2) continue
    const [area, container] = name.split('|')
    if (containerFilter && container !== containerFilter) continue
    const map = mapForLootArea(zone, area)
    if (map) candidates.push({ area, container, total, count, map, href: lootPage(zone, area, container) })
  }
  return candidates.sort((a,b) => b.count - a.count || a.total - b.total)[0]
}

// Keep the chosen sample on the card. When only a container is selected,
// a map suggestion must come from that same type of container and zone.
export function lootSelection(zone, uid, area = '', container = '') {
  const sample = lootSample(zone, area, container)
  const count = sample.counts[uid]
  if (!count) return
  const target = area || lootPair(zone, uid, container)?.area
  const href = mapForLootArea(zone, target)
  const context = [zone, area, container].filter(Boolean).join(' · ')
  const summary = context + '. Seen in ' + count.toLocaleString('en-US') + ' of ' + sample.total.toLocaleString('en-US')
    + (sample.total === 1 ? ' opening' : ' openings') + ' (' + sampleRate(count, sample.total) + ').'
  return {
    summary: summary + (sample.total < 30 ? ' Small sample.' : ''),
    map: href ? { href, label: target, action: 'Show ' + target + ' on map' } : undefined,
    link: lootPage(zone, area, container) + '#' + uid,
  }
}

export function lootEvidence(uid) {
  return lootMaps.flatMap(zone => {
    const data = zones.get(zone)
    if (!data.counts[uid]) return []
    // Match the survey's minimums and show the denominator next to every count.
    // The full filter view also exposes small samples with an explicit warning.
    const top = (groups, minimum) => [...groups.values()]
      .filter(row => row.total >= minimum && row.counts[uid])
      .map(row => ({ name: row.name, count: row.counts[uid], total: row.total }))
      .sort((a,b) => b.count / b.total - a.count / a.total || b.count - a.count || a.name.localeCompare(b.name, 'en'))
      .slice(0, 3)
    return [{ zone, total: data.total, count: data.counts[uid], containers: top(data.containers, 30), areas: top(data.areas, 40) }]
  })
}

export function lootPage(zone, area = '', container = '') {
  const query = new URLSearchParams({ map: zone.toLowerCase() })
  if (area) query.set('area', area)
  if (container) query.set('container', container)
  return '/dmz/loot?' + query.toString()
}
export function sampleRate(count, total) {
  if (!total || !count) return '0%'
  const value = count * 100 / total
  return value < .1 ? '<0.1%' : Number(value.toFixed(1)) + '%'
}

const areaIds = {
  'Chang-san Air Base Bunker': 'area-air-base-bunker',
  'Hoesik Supply Room': 'hoesik-supply-room-rice-mill',
  'Mill Foreman Office': 'imjin-mill-foremans-office',
  'Netshin Tech Complex': 'nenshin-tech-complex',
  'Pyeonghwa Village': 'pyonghwa-village',
  'Reactor 01': 'reactor-01-and-reactor-02-buildings',
  'Reactor 02': 'reactor-01-and-reactor-02-buildings',
  'Tank Depot': 'tank-depot-air-base-bunker',
}
// Only hand off an area that has a matching point or named area on our maps.
// A sample names the area, never an exact spawn inside it.
function locationForLootArea(zone, area) {
  if (!area) return
  if (zone === 'X01') {
    return x01Areas.find(a => a.name === area)?.id
  }
  if (zone !== 'Hajin') return
  const slug = area.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  return [areaIds[area], slug, 'fortress-' + slug].find(id => id && (hajinPin(id) || hajinReport(id)))
}

export function mapForLootArea(zone, area) {
  const id = locationForLootArea(zone, area)
  if (id) return zone === 'X01' ? '/dmz/x01?area=' + id + '#areas' : placeLink(id)
}

// A map location can cover multiple survey areas, e.g. the two reactors.
// Use the most specific match available and always show its actual area name.
const areaLookups = new Map()
export function lootForLocation(zone, locations) {
  if (!zones.has(zone)) return []
  if (!areaLookups.has(zone)) {
    const byLocation = new Map()
    for (const { name, total } of zones.get(zone).areas.values()) {
      const id = locationForLootArea(zone, name)
      if (!id) continue
      if (!byLocation.has(id)) byLocation.set(id, [])
      byLocation.get(id).push({ name, total, href: lootPage(zone, name) })
    }
    areaLookups.set(zone, byLocation)
  }
  const index = areaLookups.get(zone)
  for (const id of locations) if (index.has(id)) return index.get(id)
  return []
}
