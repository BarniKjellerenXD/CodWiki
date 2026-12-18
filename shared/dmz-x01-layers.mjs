// Layer IDs are shared with bookmarks. A location can serve several purposes.
export const x01Layers = [
  { id: 'area', name: 'Named areas', short: 'Areas' },
  { id: 'stairs', name: 'Stairs', short: 'Stairs' },
  { id: 'lift', name: 'Lifts between floors', short: 'Lifts' },
  { id: 'keys', name: 'Keys and locked rooms', short: 'Keys' },
  { id: 'exit', name: 'Exits and shafts', short: 'Exits' },
  { id: 'spawn', name: 'Reported starts', short: 'Starts' },
  { id: 'encoder', name: 'Keycard encoders', short: 'Encoders' },
  { id: 'printer', name: '3D printer', short: 'Printer' },
  { id: 'ammo', name: 'Supply caches', short: 'Ammo' },
  { id: 'loot', name: 'Loot', short: 'Loot' },
  { id: 'encounter', name: 'Bosses', short: 'Bosses' },
  { id: 'bounty', name: 'Bounty stations', short: 'Bounties' },
  { id: 'objective', name: 'Objectives', short: 'Objectives' },
]
export const x01LayerById = new Map(x01Layers.map(l => [l.id, l]))
export const X01_LAYER_PREF = 'codwiki.dmz.x01.layers.v1'

export function x01MarkerLayers(marker) {
  const ids = new Set()
  if (marker.id.endsWith('-shaft') || marker.kind === 'exit') ids.add('exit')
  if (marker.id.endsWith('-encoder')) ids.add('encoder')
  else if (marker.id === 'field-printer') ids.add('printer')
  else if (x01LayerById.has(marker.kind)) ids.add(marker.kind)
  if (marker.kind === 'door' || marker.keySites?.length) ids.add('keys')
  if (marker.orders?.length) ids.add('objective')
  return [...ids]
}

// At fit, keep destinations visible on both floor plans. Arrivals and stairs
// have their own filters and join the overview once the corridors are legible.
export const x01Overview = ['area', 'keys', 'exit', 'encounter', 'ammo', 'encoder', 'printer', 'loot', 'bounty', 'objective', 'lift']
export function x01MarkerRole(marker, layers) {
  if (marker.kind === 'area' || marker.kind === 'stairs') return marker.kind
  const roles = x01MarkerLayers(marker)
  return roles.find(id => layers === null || layers.includes(id)) || roles[0]
}

// null is the automatic overview. [] intentionally hides all symbols.
export function parseX01Layers(raw) {
  if (typeof raw !== 'string' || raw === 'auto') return null
  if (raw === 'none') return []
  const wanted = raw.split(',')
  const ids = x01Layers.map(l => l.id).filter(id => wanted.includes(id))
  return ids.length ? ids : null
}
export const encodeX01Layers = ids => ids === null ? 'auto' : ids.join(',') || 'none'
export const matchesX01Layers = (marker, ids) => ids == null || x01MarkerLayers(marker).some(id => ids.includes(id))
