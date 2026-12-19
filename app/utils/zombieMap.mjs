import { buildMapFilters, defaultMapFilters, locationType, typeInfo } from './mapFilters.mjs'
import { symbolFor } from './zombieSymbols.mjs'

// The ship cutaway, Black Ops 4 atlas and standalone USB tool own their UI.
export function usesFieldMap(data, photoFinder = false) {
  return !photoFinder && !data.cutaway && data.gameId !== 'bo4' && !/^bo4(?:-|$)/i.test(data.id)
}

export function buildFieldFilters(data) {
  const options = buildMapFilters(data)
  const machines = new Map()
  for (const location of data.locations) {
    if (locationType(location) !== 'perk-machine') continue
    const symbol = symbolFor(location)
    const key = symbol === 'perk-machine' ? searchKey(location.label) : symbol
    const entry = machines.get(key) || {
      id: 'perk:' + key, label: location.label, symbol, group: 'Perk machines',
      parent: 'type:perk-machine', locationIds: [],
    }
    entry.locationIds.push(location.id)
    machines.set(key, entry)
  }
  // Keep the original parent ID for saved views and links from older versions.
  if (machines.size > 1) options.push(...machines.values())

  // Some guides have named multi-stop targets but no activity filters. Let
  // players find the whole set without adding one filter per guide paragraph.
  if (!data.filterGroups?.length) {
    for (const target of data.targets) {
      if (target.kind !== 'sequence' || target.locationIds.length < 2 || target.id.startsWith('step-')) continue
      options.push({
        id: 'route:' + target.id, label: target.title, group: 'Guide routes',
        locationIds: [...new Set(target.locationIds)], symbol: 'route',
      })
    }
  }
  return options
}

export function fieldOverview(data, options) {
  if (data.locations.length < 25) return defaultMapFilters(data, options)
  const types = new Set(['power-switch', 'generator', 'pack-a-punch', 'perk-machine', 'wunderfizz', 'spawn-area', 'named-area'])
  const featured = new Set(data.locations.filter(location => location.overview).map(location => location.id))
  for (const option of options) {
    if (['workbench', 'arsenal', 'perk-reward'].includes(option.type) && option.locationIds.every(id => featured.has(id))) types.add(option.type)
  }
  // Some secondary layers consist solely of quest stops (e.g. Mars pylons).
  for (const layer of data.layers) {
    const here = data.locations.filter(location => location.layerId === layer.id)
    if (here.length && !here.some(location => types.has(locationType(location)))) types.add(locationType(here[0]))
  }
  const ids = options.filter(option => types.has(option.type)).map(option => option.id)
  return ids.length ? ids : defaultMapFilters(data, options)
}

export function expandPerks(ids, options) {
  const children = options.filter(option => option.parent)
  return children.length && ids.includes('type:perk-machine')
    ? [...ids.filter(id => !id.startsWith('perk:') && id !== 'type:perk-machine'), ...children.map(option => option.id)]
    : [...ids]
}

export function collapsePerks(ids, options) {
  const children = options.filter(option => option.parent)
  return children.length && (ids.includes('type:perk-machine') || children.every(option => ids.includes(option.id)))
    ? [...ids.filter(id => !id.startsWith('perk:') && id !== 'type:perk-machine'), 'type:perk-machine']
    : [...ids]
}

export function changeFilters(ids, group, enabled) {
  const result = new Set(ids)
  for (const id of group) {
    if (enabled) result.add(id)
    else result.delete(id)
  }
  return [...result]
}

export function fieldViews(data, options) {
  const types = options.filter(option => option.type)
  const views = [{ label: 'Overview', symbol: 'overview', ids: fieldOverview(data, options) }]
  const add = (label, ...keys) => {
    const matches = types.filter(option => keys.includes(option.type))
    if (matches.length) views.push({ label, symbol: matches[0].type, ids: matches.map(option => option.id) })
  }
  add('Perks', 'perk-machine', 'perk')
  add('Pack-a-Punch', 'pack-a-punch')
  add('Parts', 'buildable-part')
  add(types.some(option => option.type === 'quest') ? 'Quest sites' : 'Quest items', 'quest', 'quest-item')
  add('Ammo', 'ammo-cache', 'ammo')
  add('Travel', 'fast-travel', 'travel')
  add('Rewards', 'perk-reward')
  add('Power', 'power-switch', 'generator')
  add('Rooms', 'named-area', 'area')
  for (const option of types) {
    if (!views.some(view => view.ids.includes(option.id) && view.label !== 'Overview')) add(option.label, option.type)
  }
  return views.filter((view, index) => !views.slice(0, index).some(prior => sameFilters(view.ids, prior.ids))).slice(0, 6)
}

export function sameFilters(a, b) {
  return a.length === b.length && a.every(id => b.includes(id))
}

export function searchKey(value) {
  return String(value).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, '')
}

// Punctuation and common shorthand shouldn't prevent finding a machine.
// Prefer matches in names and pin types to incidental mentions in a note.
export function searchFieldMap(data, options, checked, query) {
  const enabled = new Set(checked)
  const ids = new Set(options.filter(option => enabled.has(option.id)).flatMap(option => option.locationIds))
  const visible = data.locations.filter(location => ids.has(location.id))
  if (!query.trim()) return visible
  const term = searchKey(query)
  if (!term) return []
  const primary = [], secondary = []
  for (const location of visible) {
    const type = locationType(location)
    const names = [location.label, typeInfo(type).label, location.grid, type === 'pack-a-punch' ? 'pap' : '']
    if (names.some(name => name && searchKey(name).includes(term))) primary.push(location)
    else if ([location.description, location.floor, location.state, location.conditions, data.layers.find(layer => layer.id === location.layerId)?.label]
      .some(name => name && searchKey(name).includes(term))) secondary.push(location)
  }
  return [...primary, ...secondary]
}
