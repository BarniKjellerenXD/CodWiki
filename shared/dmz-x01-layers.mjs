// Layer IDs are shared with bookmarks. A location can serve several purposes.
export const x01Layers = [
  { id: 'area', name: 'Named areas', short: 'Areas', symbol: '●', color: '#daf0e7' },
  { id: 'stairs', name: 'Stairs', short: 'Stairs', symbol: '⇅', color: '#8fe2ff' },
  { id: 'keys', name: 'Keys and locked rooms', short: 'Keys', symbol: '◆', color: '#ffc35e' },
  { id: 'exit', name: 'Exits and shafts', short: 'Exits', symbol: '↗', color: '#72e5ff' },
  { id: 'spawn', name: 'Reported starts', short: 'Starts', symbol: '⚑', color: '#9fedd4' },
  { id: 'encoder', name: 'Keycard encoders', short: 'Encoders', symbol: '▣', color: '#93ebbe' },
  { id: 'printer', name: '3D printer', short: 'Printer', symbol: '▤', color: '#93ebbe' },
  { id: 'ammo', name: 'Supply caches', short: 'Caches', symbol: '▥', color: '#b7d889' },
  { id: 'loot', name: 'Loot', short: 'Loot', symbol: '◇', color: '#daa3ff' },
  { id: 'encounter', name: 'Bosses', short: 'Bosses', symbol: '!', color: '#ff9681' },
  { id: 'bounty', name: 'Bounty stations', short: 'Bounties', symbol: '☆', color: '#ffba83' },
  { id: 'objective', name: 'Objectives', short: 'Objectives', symbol: '◎', color: '#efdc94' },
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
