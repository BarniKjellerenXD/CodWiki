// The same items can appear as loot, recipe materials, equipment and quest
// prerequisites. Link to a record by stable ID instead of guessing from a slug.
import { byUid, fieldGroups } from './dmz-field.mjs'
import { keyBoss } from './dmz-objectives.mjs'
import { codmunityItems, codmunityTrees, centralItems, centralDoors } from './dmz-reference.mjs'
import { printerRecipes, recipeMaterials, recipeName } from './dmz-stations.mjs'

const ids = {
  'bank-branch-vault-access': ['item-car-battery'],
  'car-battery': ['key-bank-branch-vault-access'],
  'counting-room-vault-key': ['item-gold-skull', 'key-jin-taes-private-lounge'],
  'gold-skull': ['key-counting-room-vault-key'],
  'x01-deep-vault-406': ['key-x01-executive-room', 'key-x01-encodable-blank-keycard'],
  'x01-executive-room': ['key-x01-deep-vault-406'],
  'x01-encodable-blank-keycard': ['item-x01-encodable-blank-keycard-recipe'],
  'x01-staff-emergency-exfil-keycard': ['item-x01-staff-emergency-exfil-keycard-recipe'],
  'silo-control-room': ['item-door-breacher-charge'],
  'black-keycard': ['boss-the-chemist', 'key-the-chemists-secure-armory'],
  'police-station-key': ['item-recon-equipment-kit', 'key-police-station-armory'],
  'black-market-weapons-locker-key': ['item-recon-equipment-kit'],
  'gun-store-weapons-locker-key': ['item-explosives-equipment-kit', 'item-trap-equipment-kit'],
  'airbase-armory-keycard': ['key-air-base-access-card-multi-use'],
  'air-base-access-card-multi-use': ['key-airbase-armory-keycard'],
  'old-barber-shop': ['key-imjin-mill-foremans-office'],
  'hazard-storehouse': ['key-field-depot'],
  'reactor-02-control-room': ['key-commandant-office'],
  'haksan-school-armory': ['key-x01-chol-mins-stash-room'],
  'vault-armory': ['item-irradiated-container'],
}
export const linkedRecords = id => [...(ids[id] || []), 'boss-' + keyBoss(id)].map(byUid).filter(row => row != null)
export function upgradeRecord(id) {
  const row = byUid('item-' + id) || byUid('key-' + id)
  if (!row) throw new Error('Unknown upgrade material ' + id)
  return row
}
const resources = new Map(fieldGroups.item.map(row => [row.name, byUid('item-' + row.id)]))
export const materialsOf = entry => recipeMaterials(entry).map(mat => ({ ...mat, row: resources.get(mat.name) }))
export const recipesUsing = name => printerRecipes.flatMap(recipe => {
  const ingredient = recipeMaterials(recipe).find(part => part.name === name)
  return ingredient ? [{ id: recipe.id, name: recipeName(recipe), amount: ingredient.amount }] : []
})

// Six CODMunity entries disagree with the more complete FOB recipe cards.
// Refer to the card for the exact station rather than using a partial bill.
const differingCosts = new Set([
  'armor-box', 'bomb-glider', 'disposable-parachute', 'door-breacher-charge', 'radiation-blockers', 'self-revive-kit',
])
export function recipeCostSource(recipe) {
  const id = recipe.id.replace(/-recipe$/, '')
  if (differingCosts.has(id)) return 'https://codcentral.net/mw4-dmz/items/' + centralItems[id].page + '/'
}

export function referencesFor({ id, kind }) {
  const refs = []
  if (kind === 'trait' && codmunityTrees[id]) refs.push(['CODMunity', 'https://codmunity.gg/dmz/traits/' + id])
  if (kind !== 'trait' && codmunityItems[id]) {
    const page = codmunityItems[id].page
    refs.push(['CODMunity', 'https://codmunity.gg/dmz/items' + (page ? '/' + page : '')])
  }
  if (kind === 'key' && centralDoors[id]) refs.push(['COD Central', 'https://codcentral.net/blog/mw4-dmz-keys/#' + centralDoors[id].anchor])
  if (kind === 'key' && id === 'police-station-key') {
    refs.push(['Hajin DMZ Keys', 'https://hajindmzkeys.com/areas/police-stations/'], ['PortalSpin', 'https://portalspin.com/mw4-dmz/keys/police-station-key/'])
  }
  if (kind === 'key' && id === 'black-keycard') refs.push(['Final Exfil', 'https://finalexfil.com/wiki/mechanic/keys'])
  if ((kind === 'item' || kind === 'key') && centralItems[id]) refs.push(['COD Central', 'https://codcentral.net/mw4-dmz/items/' + centralItems[id].page + '/'])
  return refs
}
