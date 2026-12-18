import { dmzKeys } from './dmz-keys.mjs'
import { intelEntry, intelDetail, entryPlaces, placeLink } from './dmz-stations.mjs'
import { normalizeLookup } from './dmz-lookup-search.mjs'
import { hajinPin, hajinReport } from './dmz-map.mjs'

const keys = new Map(dmzKeys.map(key => [key.id, key]))
// Named leads include encounter drops and an associated mission reward. Keep
// the individual pickup wording, since some are chance drops or disputed.
/** @type {Record<string, string[]>} */
const bossLeads = {
  'lieutenant-tae-hyun': ['x01-deep-vault-106', 'x01-chol-mins-stash-room'],
  'lieutenant-blix': ['x01-archive-closet', 'x01-superintendents-office', 'x01-vault-drc-locker-key'],
  'commander-the-captain': ['x01-deep-vault-301'],
  'the-chemist': ['the-chemists-secure-armory'],
  'the-doctor': ['the-doctors-command-office'],
  'the-warden': ['kangs-arms-incinerator', 'nurigo-mall-sealed-room'],
  'jin-tae': ['jin-taes-private-lounge'],
  'jang-ui': ['jang-uis-converted-power-room'],
  bale: ['supreme-leader-access-card'],
  gorani: ['goranis-scout-overlook-key-room'],
  iskra: ['iskras-control-room'],
  roze: ['rozes-high-rise-armory'],
  colossus: ['boathouse-key'],
}
export const bossKeys = id => (bossLeads[id] || []).map(key => keys.get(key)).filter(key => key != null)
export const keyBoss = id => Object.keys(bossLeads).find(boss => bossLeads[boss].includes(id))

export function matchesBoss(entry, query) {
  const words = normalizeLookup(query)
  if (!words) return true
  const text = normalizeLookup([
    entry.name, entry.summary, ...(entry.details || []).flat(),
    ...entryPlaces(entry).flatMap(p => [p.name, p.square]), ...bossKeys(entry.id).map(key => key.name),
  ].join(' '))
  return words.split(' ').every(word => text.includes(word))
}

/** @type {Array<[string, string, string]>} */
const operations = [
  ['critical-extraction', 'mirae-electrical-room', 'Reach the hospital, rescue Kang, hold the elevators and escort him to the helicopter.'],
  ['silent-ledger', 'counting-room-vault-key', 'Enter the casino, breach the vault and take the printing plates. Look for cash bags in the inner cage.'],
  ['shopping-hacks', 'coin-mining-den', 'Hack the mall network, change the protocol and collect the evidence.'],
  ['iron-citadel', 'supreme-leader-access-card', 'Enter the air base, check the armory ordnance and interrupt the operation.'],
  ['grid-assault', 'rozes-high-rise-armory', 'Connect to the network, retrieve the intel and upload the kill switch.'],
  ['fallen-ember', 'reactor-drc-locker', 'Enter the reactor, collect the rods and decontaminate them before extraction.'],
]
const missionItems = {
  'critical-extraction': ['defibrillator-recipe', 'defibrillator'],
  'silent-ledger': ['gold-bar'], 'shopping-hacks': ['night-vision-goggles'],
}
export const storyRuns = operations.map(([id, key, plan]) => {
  const entry = intelEntry('operation-' + id)
  const start = hajinReport('story-start-' + id)
  const rewardKey = keys.get(key)
  if (!entry || !start?.squares?.length || !rewardKey) throw Error('Incomplete mission links for ' + id)
  return {
    id, entry, items: missionItems[id] || [], name: entry.name.replace(/^Operation /, ''), key: rewardKey, plan,
    start: { ...start, squares: start.squares.map(String) }, map: placeLink(start.id), location: intelDetail(entry, 'Location'),
    gear: intelDetail(entry, 'Recommended'), threat: intelDetail(entry, 'Threat'),
    reward: intelDetail(entry, 'Reward'),
  }
})

// A possible pickup can be a long way from its door. Only link an existing
// map report or area that matches the pickup text in shared/dmz-keys.mjs.
/** @type {Record<string, [string, string][]>} */
const pickupSites = {
  'prison-encampment-storage': [['deadtown', 'Deadtown duffels'], ['imjin-farmland', 'Imjin farmhouses']],
  'south-block-armory-the-citadel': [['the-citadel-main-control-room', 'Main Control Room']],
  'the-citadel-main-control-room': [['k9-core-terminal-room-citadel-east-wing', 'East Wing terminal']],
  'the-citadel-secondary-control-room': [['the-citadel-south-wing', 'South Wing']],
  'air-base-drc-weapons-locker': [['imjin-farmland', 'Imjin duffels']],
  'airbase-armory-keycard': [['admin-complex-no-2-server-room-iron-citadel-card-upgrade', 'Upgrade terminal']],
  'commandant-office': [['cheongun-outskirts', 'Cheongun jackets'], ['fortress-re-education-center', 'Re-Education Center']],
  'underground-equipment-storage-deadtown': [['fortress-re-education-center', 'Re-Education Center']],
  'hoesik-supply-room-key': [['namjin-riverside', 'Namjin Riverside']],
  'imjin-mill-foremans-office': [['imjin-farmland', 'Imjin Farmland']],
  'mill-explosives-lab': [['fortress-rice-mill', 'Rice Mill']],
  'rice-mill-bunker': [['imjin-farmland', 'Industrial lockers in Imjin']],
  'helicopter-key': [['the-grid', 'Find the pilot']],
  'train-depot-storageroom': [['deadtown', 'Deadtown lockers']],
  'vault-armory': [['songdo-wharf', 'Wharf duffels'], ['fortress-heavenly-luck-casino', 'Casino']],
  'hazard-storehouse': [['field-depot-chang-san-air-base', 'Field Depot']],
  'reactor-02-control-room': [['commandant-office-admin-complex-no-2', 'Commandant Office']],
  'design-center-directors-office-hanwoori-design-complex': [['minsok-art-school', 'Minsok Art School']],
  'shopping-drc-locker': [['cheonwang-peak-array', 'Server building']],
  'executive-arms-auction': [['cheonwang-peak-array', 'South office']],
  'hanwoori-art-records-room': [['fortress-admin-complex-no-2', 'Admin Complex No. 2']],
  'netshin-security-office': [['hotel-lucera', 'Hotel Lucera']],
  'old-barber-shop': [['imjin-mill-foremans-office', 'Mill Foreman’s Office']],
  'shop-records-room': [['compound-charlie', 'Compound Charlie']],
  'militia-arms-depot-key': [['k9-core-terminal-room-citadel-east-wing', 'Citadel East Wing']],
  'black-market-weapons-locker-key': [['fortress-heavenly-luck-casino', 'Casino'], ['compound-charlie', 'Compound Charlie']],
}
export function pickupLinks(id) {
  const links = (pickupSites[id] || []).map(([pin, name]) => {
    const grid = hajinPin(pin)?.square || hajinReport(pin)?.squares[0]
    if (!grid) throw Error('Missing pickup area ' + pin)
    return { name: name + ' · ' + grid, href: placeLink(pin) }
  })
  const mission = storyRuns.find(run => run.key.id === id || (id === 'boathouse-key' && run.id === 'fallen-ember')
    || (id === 'air-base-access-card-multi-use' && run.id === 'iron-citadel'))
  if (mission) links.unshift({ name: 'Start ' + mission.name + ' · ' + mission.start.squares[0], href: mission.map })
  const boss = keyBoss(id)
  if (boss && !id.startsWith('x01-') && id !== 'boathouse-key') {
    const entry = intelEntry(boss)
    if (entry) links.push({ name: 'Find ' + entry.name, href: '/dmz/boss-board#boss-' + boss })
  }
  if (id === 'haksan-school-armory') links.push({ name: 'Chol-Min’s stash · E7', href: '/dmz/x01?area=motor-pool&site=x01-chol-mins-stash-room-site-1#areas' })
  if (id === 'rice-mill-bunker') links.push({ name: 'X01 Medical Wing', href: '/dmz/x01?area=medical-wing#areas' })
  return links
}
