// Original CodWiki illustrations. Match reviewed IDs only, never a name fragment.
// Cell numbers run left to right from zero in each square sheet. See docs/dmz-item-art.md.
const central = slug => 'https://codcentral.net/blog/mw4-dmz-' + slug + '/'
const ingredients = central('ingredient-locations')
const loot = central('loot-data')
const item = slug => 'https://missionkey.io/mw4/dmz/loot/items/' + slug + '/'
const key = slug => 'https://missionkey.io/mw4/dmz/loot/keys/' + slug + '/'
export const dmzIllustrations = new Map()
function add(id, sheet, index, source, shared = false, columns = 4) {
  dmzIllustrations.set(id, { sheet, index, columns, source, shared })
}
for (const [id, index] of [
  ['printed-circuit-board', 1], ['control-unit', 6], ['high-tenacity-fibers', 8],
  ['ballistic-fabric', 9], ['alloyed-plating', 10], ['nylon-laminate', 11], ['power-regulator', 12],
]) add(id, 'materials', index, ingredients)
for (const [id, index] of [
  ['rigid-synthetics', 0], ['cpu', 1], ['electronic-sensors', 2], ['structural-alloy', 3],
  ['nylon-cloth', 4], ['comms-module', 15],
]) add(id, 'detail', index, ingredients)
add('gold-skull', 'materials', 14, loot)
add('gas-can', 'materials', 15, item('gas-can'))
add('gas-mask', 'supplies', 13, item('gas-mask'))
add('gold-bar', 'supplies', 15, item('gold-bar'))
for (const [id, index, slug = id] of [
  ['reactive-metals', 5], ['medkit', 8], ['self-revive-kit', 9], ['painkillers', 10, 'pain-killers'],
  ['bandage', 11], ['small-backpack', 12], ['medium-backpack', 13], ['large-scavenger-backpack', 14],
]) add(id, 'detail', index, item(slug))
for (const [index, id] of [
  'radiation-blockers', 'energy-drink', 'smelling-salts', 'sedative-inhaler',
  'defibrillator', 'disposable-parachute', 'irradiated-container', 'armor-plates',
].entries()) add(id, 'field', index + 8, loot)

add('fire-station-storage', 'field', 0, central('fire-station-storage-key'))
add('counting-room-vault-key', 'field', 1, key('counting-room-vault'), true)
add('nenshin-it-room', 'field', 1, central('netshin-it-room-key'), true)
add('bank-branch-vault-access', 'field', 3, central('bank-branch-vault-access-key'))
add('x01-vault-drc-locker-key', 'field', 2, central('x01-vault-drc-locker-key'))
for (const id of ['audit-room', 'small-test-chamber', 'superintendents-office']) {
  add('x01-' + id, 'field', 4, central('x01-' + id + '-keycard'), true)
}
add('x01-archive-closet', 'field', 4, key('archive-closet'), true)
for (const id of ['deep-vault-106', 'deep-vault-301']) add('x01-' + id, 'field', 6, key(id), true)
add('x01-deep-vault-406', 'field', 6, central('x01-deep-vault-406-keycard'), true)
add('x01-executive-room', 'field', 5, central('x01-executive-room-keycard'))
add('x01-maintenance-room', 'field', 7, central('x01-maintenance-room-keycard'))
add('x01-encodable-blank-keycard', 'detail', 6, key('encodable-blank-keycard'))
add('x01-staff-emergency-exfil-keycard', 'detail', 7, key('staff-emergency-exfil-keycard'))

for (const [index, id] of [
  'binding-catalyst', 'biomaterials', 'experimental-compounds',
  'military-composites', 'nano-structured-alloy', 'prototype-rf-module',
  'regional-combat-notes', 'stabilized-reagents', 'turned-components',
].entries()) add(id, 'extras', index, ingredients, false, 3)
