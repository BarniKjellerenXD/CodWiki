import { dmzIntel } from './dmz-intel.mjs'
import { enrichLoot, extraLoot } from './dmz-field-loot.mjs'
import { ALIASES, hajinPin, hajinReport } from './dmz-map.mjs'
import { dmzKeys } from './dmz-keys.mjs'
import { materialPlaybooks } from './dmz-playbooks.mjs'
import { recipePlaybooks } from './dmz-recipe-spots.mjs'
import { intelDetail, layerLink, placeLink, printerRecipes, recipeCategory, recipeMaterials, recipeName, recipeStation, recipeUnlock } from './dmz-stations.mjs'
import { locationSearch, normalizeLookup, rankLookup } from './dmz-lookup-search.mjs'

export const itemLookupId = name => normalizeLookup(name).replace(/ /g, '-')
const entries = new Map(dmzIntel.map(entry => [entry.id, entry]))
const recipesByItem = new Map(printerRecipes.map(entry => [normalizeLookup(recipeName(entry)), entry]))
const usesByMaterial = new Map()
for (const entry of printerRecipes) for (const material of recipeMaterials(entry)) {
  const uses = usesByMaterial.get(material.name) || []
  const name = recipeName(entry)
  if (!uses.includes(name)) uses.push(name)
  usesByMaterial.set(material.name, uses)
}

const aliases = {
  biomaterials: ['biomaterial'],
  'electronic-sensors': ['electronic sensor'],
  'high-tenacity-fibers': ['high tenacity fibre', 'high tenacity fibres', 'ht fibers'],
  'printed-circuit-board': ['pcb', 'circuit board'],
  cpu: ['processor'],
  'comms-module': ['communications module'],
  'prototype-rf-module': ['rf module'],
  'sr-16-bio-agent-sample': ['sr16 bio agent sample'],
  'gold-bar': ['gold ingot'],
  'sticky-grenade': ['Semtex'],
  'armor-plates': ['armour plate', 'armour plates'],
  medkit: ['med kit'],
  painkillers: ['pain killers'],
  'night-vision-goggles': ['nvg', 'nvgs'],
  'self-revive-kit': ['self res', 'self revive', 'selfrevive'],
  'defibrillator': ['defib'],
  'argonaut-armor': ['argonaut armour'],
  'w-m-d-manifest': ['wmd manifest'],
}
const shortName = name => name.replace(/\s+\(Fire Support\)/i, '')
export const itemLookupAliases = item => [
  ...(aliases[item.id] || []), ...(item.name !== shortName(item.name) ? [shortName(item.name)] : []),
]

const materialUse = {
  'Rigid Synthetics': 'Stash Item Capacity I, plus backpack and mask recipes.',
  'Electronic Sensors': 'Stash Item Capacity I and other FOB upgrades.',
  'Infantry Invasion Plans': 'Bank Upgrade III takes five.',
  'Regional Combat Notes': 'MIA Recovery Discount I takes five.',
  Biomaterials: 'Dog Tag Case Upgrade I and medical recipes.',
}
const x01Areas = {
  'Specter Fabric Sample': { label: 'Logistics Tunnel', href: '/dmz/x01?area=logistics-tunnel#areas' },
  'SR-16 Bio Agent Sample': { label: 'Deep Vault', href: '/dmz/x01?area=deep-vault#areas' },
}

function lootMap(spot) {
  const id = spot.report || spot.pin
  const place = id && (hajinPin(id) || hajinReport(id))
  const parent = place?.parent && hajinPin(place.parent)
  if (place) return {
    label: spot.label || place.name, href: placeLink(id), square: spot.square || place.square,
    aliases: [place.name, ...(ALIASES[place.name] || []), ...(parent ? [parent.name, ...(ALIASES[parent.name] || [])] : [])],
    action: spot.action || (spot.report && place.tier === 'pinned' ? 'Show site on map' : 'Show area on map'),
  }
  if (spot.layer) return { label: spot.where, href: layerLink(spot.layer) }
  return spot.map || null
}

const materialItems = materialPlaybooks.map(book => {
  const id = itemLookupId(book.name)
  const uses = usesByMaterial.get(book.name) || []
  const spots = (book.spots || []).map(spot => ({ ...spot, map: lootMap(spot) || x01Areas[book.name] }))
  return {
    id, name: book.name, kind: book.rarity === 'Resource' ? 'Resource' : 'Material', rarity: book.rarity,
    get: book.hint, uses,
    use: materialUse[book.name]
      || (book.rarity === 'Resource' ? 'Automatically collected for crafting and FOB upgrades.' : undefined)
      || (uses.length ? `Used to print ${uses.slice(0, 2).join(' and ')}${uses.length > 2 ? ', among others' : ''}.` : 'Crafting or FOB upgrades.'),
    spots, material: book.name, sources: book.sources,
    recipe: recipesByItem.get(normalizeLookup(book.name))?.id,
    locations: spots.flatMap(spot => [spot.where, spot.search, spot.map?.label, spot.map?.square, ...(spot.map?.aliases || [])]),
    search: [...(book.also || []), book.print, ...uses],
  }
})

const lootFacts = {
  '2-plate-helmet-armor-vest': { use: 'A two-plate carrier with a helmet.' },
  '3-plate-armor-vest': { use: 'A carrier that holds three armor plates.' },
  'armor-box': { get: 'Basic Armor Kit or Restock Kit. Printer recipe at DMZ level 14.', use: 'Resupplies your squad with armor plates.', detailType: 'Field Upgrade', sources: ['codcentral-mw4-dmz-3d-printer-recipes'] },
  'armor-plates': { get: 'You start with plates. Refill at Ammo & Armor Caches.', use: 'Restore your armor.', spots: [{ layer: 'ammo', where: 'Ammo & Armor Caches' }] },
  'argonaut-armor': { get: 'Reported from the Core Room in X01’s Deep Vault.', use: 'Heavy armor for the operator who equips it.', spots: [{ where: 'Deep Vault Core Room', map: { label: 'Reported Core Room pickup', href: '/dmz/x01?area=deep-vault&site=vault-argonaut#areas' } }], sources: ['x01-central-drc'] },
  'basic-pack': { get: 'Equipped by default when you have no backpack.', use: 'Carries up to eight inventory slots.' },
  'care-package-fire-support': { get: 'Rare reward at DMZ Lv. 58. Recipe at Lv. 28.', use: 'Call in a supply drop.' },
  'defibrillator': {
    get: 'Search medical containers, or get one at DMZ level 67.',
    use: 'Quickly revives a downed squadmate.', detailType: 'Field Upgrade', rarity: 'Rare',
    spots: [{ layer: 'clinic', where: 'Clinics and their medical containers' }],
    sources: ['codcentral-mw4-dmz-3d-printer-recipes'],
  },
  'door-breacher-charge': { use: 'Opens breachable doors in DMZ.' },
  'dreadnought-lmg': { get: 'Shown with Lt. Bale at Chang-san Air Base.', use: 'Legendary Type 73 LMG with a 100-round magazine.', spots: [{ pin: 'chang-san-air-base', where: 'Shown in Bale’s hangar' }] },
  'gas-can': { get: 'Refill a can at a Gas Station or Marine Gas Station.', use: 'Refuels vehicles.', spots: [{ layer: 'gas', where: 'Gas Stations' }, { layer: 'marine-gas', where: 'Marine Gas Stations' }] },
  'large-backpack': { get: 'DMZ level 34. Check the reward card. Hornet’s Nest 1/2 also lists the recipe.' },
  'gas-mask': { get: 'Print after DMZ Lv. 26.', use: 'Protects against gas and radiation, including at the reactor.', spots: [{ pin: 'haneul-nuclear-reactor', where: 'Radiation hazard where the mask is used', action: 'Show use on map' }] },
  'durable-gas-mask': { get: 'One mask at DMZ Lv. 68. Find and extract the recipe separately.', use: 'Headgear that protects against gas and radiation.' },
  'painkillers': { get: 'Basic Triage Kit or Triage Kit.', use: 'Gives temporary health while wounded.' },
  'parachutes': { get: 'Fire Stations, or print a Disposable Parachute from DMZ Lv. 55.', use: 'Deploy it to break a fall.', spots: [{ layer: 'fire', where: 'Fire Stations' }] },
  'self-revive-kit': { get: 'Triage Kit or Advanced SERE Kit. Recipe at DMZ Lv. 48.', use: 'Revive yourself while downed.' },
  'radiation-blockers': { get: 'Open a Basic Triage Kit or check Jin-Tae’s loot for a possible drop.', use: 'Temporary radiation protection.' },
  'smelling-salts': { get: 'Reported in loot. It also has a Printer recipe.', use: 'Consumable applied on revive by Numb the Pain.' },
  'night-vision-goggles': { get: 'Finish Operation Shopping Hacks for the goggles. Underground 1/2 awards the recipe.', use: 'See in unpowered interiors.' },
  'recon-equipment-kit': { use: 'Contains recon equipment and a key. The key differs between the two rewards.' },
  'irradiated-container': { get: 'Look in the reactor’s radiated areas.', use: 'Open it at the decontamination machine in Reactor 02.', spots: [{ pin: 'haneul-nuclear-reactor', where: 'Reactor 02 decontamination machine' }] },
  'encrypted-drive': { get: 'Care package in Operation Dead Man’s Cache.', use: 'Objective item for Dead Man’s Cache.' },
  'operator-rescue-beacon': { get: 'Some Orders pages, Advanced SERE Kit or Vault Edition Deployment Kit.', use: 'Recover an MIA operator.' },
  'w-m-d-manifest': { get: 'Search safes at Wolves Stadium or Compound Delta. One player reported a Chemist drop.', use: 'Sell at the FOB. Check your upgrade costs before selling.', spots: [{ pin: 'wolves-stadium', where: 'Check safes' }, { pin: 'compound-delta', where: 'Check safes' }, { pin: 'haneul-nuclear-reactor', where: 'Reported at Reactor 01' }] },
  'weapon-insurance-contract': { get: 'Some Orders pages, Advanced SERE Kit or Vault Edition Deployment Kit.', use: 'Insure a weapon against a failed extraction.' },
  'lieutenant-dog-tag-case': { get: 'Dropped by slain Lieutenants. Other players can see it on the Tac-Map.', use: 'Turn it in for Boss Board progression.' },
  'uav-fire-support': { get: 'Epic reward at DMZ Lv. 13 and 65. Recipe at Lv. 31.', use: 'Reveals nearby operators on the Tac-Map.' },
  'vault-edition-deployment-kit': { get: 'Granted to Vault Edition owners.' },
}

const groupIds = new Set([
  'rarity-tiers', 'plate-carriers', 'weapon-backpacks', 'backpacks', 'secure-slots', 'radiation-gear',
  'tacticals', 'lethals', 'field-upgrades', 'fire-support-killstreaks', 'weapon-cases-and-safes', 'hidden-caches', 'supply-drops',
  'detonators', 'k9-battery-core',
])
const useLabels = ['Use', 'Uses', 'Slots', 'Capacity', 'Contents', 'Effect']
const getLabels = ['Sources of item', 'Obtain', 'Level reward', 'Levels', 'Found in', 'Where found', 'From']
const firstSentence = text => text?.split(/(?<=[.!?])\s/)[0]
const detailFirst = (entry, labels) => labels.map(label => intelDetail(entry, label)).find(value => value && value.length <= 115)
const recipeGet = recipe => recipe && firstSentence(recipeUnlock(recipe))

function purposeFrom(text) {
  const purpose = firstSentence(text)?.replace(/^Level \d+ recipe for /i, '')
  if (!purpose || purpose.length > 150 || /\b(recipe|unlock|awarded|print at|reward|level \d+)\b/i.test(purpose)) return undefined
  return purpose[0].toUpperCase() + purpose.slice(1)
}

function acquisitionDetail(entry) {
  for (const label of getLabels) {
    const detail = intelDetail(entry, label)
    if (!detail || detail.length > 115) continue
    if (!['Level reward', 'Levels'].includes(label)) return detail
    return /^(?:dmz |level )/i.test(detail) ? detail : `DMZ level ${detail}`
  }
}

function lootItem(entry) {
  const facts = lootFacts[entry.id] || {}
  const recipe = [shortName(entry.name), ...itemLookupAliases(entry)]
    .map(name => recipesByItem.get(normalizeLookup(name))).find(Boolean)
  const loot = facts.spots || []
  const level = intelDetail(entry, 'Recipe level')
  const get = facts.get || acquisitionDetail(entry) || (level && `Printer recipe unlocks at DMZ level ${level}.`) || recipeGet(recipe)
  const use = facts.use || detailFirst(entry, useLabels) || purposeFrom(entry.summary)
  const detailType = facts.detailType || (recipe && recipeCategory(recipe))
    || entry.summary.match(/^(Tactical|Lethal|Field Upgrade|Consumable)\b/i)?.[1]
  return {
    id: entry.id, name: entry.name, kind: 'Item', detailType, rarity: facts.rarity || intelDetail(entry, 'Rarity'), get, use,
    intel: entry.id, recipe: recipe?.id, note: entry.note,
    spots: loot.map(spot => ({ ...spot, map: lootMap(spot) })),
    locations: loot.flatMap(spot => [spot.where, lootMap(spot)?.label]),
    sources: [...entry.sources, ...(facts.sources || []), ...(recipe?.sources || [])],
  }
}

const valuables = entries.get('valuables')
const goldUse = 'Sell for $25,000 at the FOB, or keep it for upgrades that ask for one.'
const valuableItems = [
  { id: 'gold-bar', name: 'Gold Bar', rarity: 'Ultra', get: 'Complete Operation Silent Ledger. A safe at Cheonwang Peak Array also yielded a bar.', use: goldUse, locations: ['Cheonwang Peak Array', 'safe'], spots: [{ map: lootMap({ pin: 'cheonwang-peak-array' }) }] },
  { id: 'gold-skull', name: 'Gold Skull', rarity: 'Ultra', get: 'Reported in a Counting Room Vault safe and at Cheonwang Peak Array.', use: goldUse, locations: ['Counting Room Vault', 'Heavenly Luck Casino', 'Cheonwang Peak Array', 'safe'], spots: [{ where: 'Counting Room Vault, Heavenly Luck Casino', map: lootMap({ report: 'counting-room-vault-heavenly-luck-casino' }) }, { where: 'Cheonwang Peak Array', map: lootMap({ pin: 'cheonwang-peak-array' }) }] },
].map(item => ({ ...item, kind: 'Valuable', intel: valuables.id, sources: valuables.sources }))

const lootItems = dmzIntel.filter(entry => entry.category === 'gear' && ['Item', 'Fire Support'].includes(entry.type) && !groupIds.has(entry.id))
  .map(lootItem)
const recipeItems = printerRecipes
  .filter(entry => !materialItems.some(item => item.name === recipeName(entry)))
  .map(entry => {
    const name = recipeName(entry)
    const book = recipePlaybooks[entry.id]
    const spots = (book?.rows || []).map(spot => ({ ...spot, map: lootMap(spot) }))
    const find = spots.find(spot => spot.map)
    // The printer is a crafting destination. Never use it as pickup evidence.
    if (recipeStation(entry) === 'x01') spots.push({
      where: 'Production Assembly', search: 'West mezzanine office',
      map: { label: 'X01 field printer', square: 'E5', action: 'Find printer on X01', href: '/dmz/x01?area=production-assembly&site=field-printer#areas' },
    })
    return {
      id: entry.id, name: entry.name, kind: 'Recipe', recipe: entry.id,
      get: find ? [find.search, find.where].filter(Boolean).join(' · ') : recipeGet(entry),
      use: `Print ${name} at the ${recipeStation(entry) === 'x01' ? 'X01 field printer' : 'FOB printer'}.`,
      intel: entry.id, spots, sources: [...entry.sources, ...spots.flatMap(spot => spot.sources || [])],
      locations: spots.flatMap(spot => [spot.where, spot.search, spot.map?.label, spot.map?.square]),
      search: [...(aliases[itemLookupId(name)] || [])],
    }
  })
// Recipes sometimes document equipment for which there is no separate Intel entry.
const existing = new Set([...lootItems, ...dmzKeys].flatMap(item => [item.name, ...itemLookupAliases(item)]).map(normalizeLookup))
const printOnlyItems = recipeItems.filter(item => recipeStation(entries.get(item.recipe)) === 'fob')
  .filter(item => !existing.has(normalizeLookup(recipeName(entries.get(item.recipe)))))
  .map(item => {
    const entry = entries.get(item.recipe)
    const name = recipeName(entry)
    return {
      id: itemLookupId(name), name, kind: 'Item', detailType: recipeCategory(entry), recipe: item.recipe,
      get: `Print at the FOB. ${item.spots.some(spot => spot.map) ? `Recipe reported in ${item.spots.find(spot => spot.map).map.label}.` : item.get || 'Recipe unlock unknown.'}`,
      use: purposeFrom(entry.summary), intel: item.intel,
      spots: item.recipe === 'disposable-parachute-recipe'
        ? [{ where: 'Fire Stations', map: lootMap({ layer: 'fire', where: 'Fire Stations' }) }]
        : item.spots.map(spot => ({ ...spot, map: spot.map && { ...spot.map, action: 'Show recipe area' } })),
      locations: item.locations, sources: item.sources,
    }
  })
const seen = new Set()
const added = extraLoot.map(item => {
  const spots = item.spots.map(spot => ({ ...spot, map: lootMap(spot) }))
  const recipe = recipesByItem.get(normalizeLookup(item.name))
  return { ...item, spots, recipe: recipe?.id, locations: spots.flatMap(spot => [spot.map?.label, spot.map?.square]) }
})
export const dmzLookupItems = [...materialItems, ...valuableItems, ...lootItems, ...added, ...printOnlyItems, ...recipeItems]
  .filter(item => !seen.has(item.id) && seen.add(item.id))
  .map(enrichLoot)

const materialsOnly = dmzLookupItems.filter(item => item.material)

export function searchLookupItems(query, { materials = false } = {}) {
  const entries = materials ? materialsOnly : dmzLookupItems
  if (!query.trim()) return entries.map(item => ({ item, score: 0 }))
  return entries.map(item => ({
    item,
    score: rankLookup(query, [item.name, item.id, ...itemLookupAliases(item)], item.locations,
      [item.get, item.use, ...(item.search || [])]),
  })).filter(match => match.score)
    .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name))
}

export function itemMapSpots(item, query = '') {
  const unique = new Set()
  const placeQuery = locationSearch(query, [item.name, ...itemLookupAliases(item)])
  return (item.spots || []).filter(spot => spot.map)
    .map(spot => ({ ...spot.map, score: rankLookup(placeQuery, [], [spot.map.label, spot.map.square, ...(spot.map.aliases || [])], [spot.where, spot.search]) }))
    .sort((a, b) => b.score - a.score)
    .filter(map => !unique.has(map.href) && unique.add(map.href))
}
