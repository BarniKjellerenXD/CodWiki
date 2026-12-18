// A map target can serve several saved keys. Keep the selected key in its URL.
// Coordinates use the shared floor frame described in docs/dmz-x01-registration.md.
import { normalizeLookup, rankLookup } from './dmz-lookup-search.mjs'
import { x01SurveySites, x01SurveySources } from './dmz-x01-sites.mjs'

/** @type {Record<string, [string, string]>} */
export const x01PointSources = {
  orders: ['COD Central · Orders, Tac Map and room captures', 'https://codcentral.net/blog/mw4-dmz-orders/'],
  supply: ['COD Central · Supply Depot encoder menu', 'https://codcentral.net/blog/mw4-dmz-x01-maintenance-room-keycard/'],
  data: ['COD Central · Data Center encoder HUD', 'https://codcentral.net/blog/mw4-dmz-x01-audit-room-keycard/'],
  exits: ['Mission Key · employee exits and floor pings', 'https://missionkey.io/mw4/dmz/x01/exfil/'],
  staff: ['COD Central · emergency shaft footage', 'https://codcentral.net/mw4-dmz/items/staff-emergency-exfil-keycard/'],
  gate106: ['COD Central · gate approach with 106', 'https://codcentral.net/blog/mw4-dmz-x01-deep-vault-106-keycard/'],
  gate301: ['COD Central · gate approach with 301', 'https://codcentral.net/blog/mw4-dmz-x01-deep-vault-301-keycard/'],
  room202: ['COD Central · level 2 room and minimap', 'https://codcentral.net/blog/mw4-dmz-x01-deep-vault-202-code/'],
  room406: ['COD Central · level 4 room and minimap', 'https://codcentral.net/blog/mw4-dmz-x01-deep-vault-406-keycard/'],
  core: ['COD Central · Core Room locker views', 'https://codcentral.net/blog/mw4-dmz-x01-vault-drc-locker-key/'],
  plans: ['Mission Key · both facility floors', 'https://missionkey.io/mw4/dmz/x01/map/'],
  ...x01SurveySources,
}

/**
 * @typedef {{ id: string, area: string, at: [number, number], kind: string,
 * name: string, grid: string, precision: string, where: string, aliases: string[],
 * keySites?: string[], orders?: string[], sources: string[], level?: string,
 * tab?: string, makes?: string[], floor?: string, next?: string }} Facility
 * @type {Facility[]}
 */
export const x01Facilities = [
  {
    id: 'medical-shaft', area: 'medical-wing', at: [283, 520], kind: 'door',
    name: 'Medical Wing shaft', grid: 'C4', precision: 'Approximate approach',
    where: 'Look for the employee exit in Medical Wing. Bring a Staff Emergency Exfil Keycard.',
    aliases: ['employee exfil', 'emergency egress', 'staff exit'], keySites: ['x01-staff-emergency-exfil-keycard-site-1'],
    sources: ['exits', 'staff', 'plans'],
  },
  {
    id: 'cargo-shaft', area: 'cargo-bay', at: [557, 108], kind: 'door',
    name: 'Cargo Bay shaft', grid: 'E2', precision: 'Approximate approach',
    where: 'Look for the employee exit northwest of Cargo Bay. Bring a Staff Emergency Exfil Keycard.',
    aliases: ['employee exfil', 'emergency egress', 'staff exit'], keySites: ['x01-staff-emergency-exfil-keycard-site-2'],
    sources: ['exits', 'staff', 'plans'],
  },
  {
    id: 'vault-gate', area: 'deep-vault', at: [376, 304], kind: 'door',
    name: 'Deep Vault gate', grid: 'near D3', precision: 'Approach',
    where: 'Use card 106, 301 or 406 here, then take the lift down.',
    aliases: ['vault entrance', 'main gate', 'gate'],
    orders: ['x01-complete-defusal'], sources: ['gate106', 'gate301', 'plans'],
  },
  {
    id: 'vault-106', area: 'deep-vault', at: [323, 236], kind: 'door', level: 'Level 1', tab: '106',
    name: 'Room 106', grid: 'D3', precision: 'Approximate approach',
    where: 'Ride down from the gate. Follow the corridor past the stairwell marked 1.',
    aliases: ['lab 1', 'level 1', 'Deep Vault 106', 'D2'], keySites: ['x01-deep-vault-106-site-1'], sources: ['gate106', 'plans'],
  },
  {
    id: 'vault-202', area: 'deep-vault', at: [284, 227], kind: 'door', level: 'Level 2', tab: '202',
    name: 'Room 202', grid: 'C2', precision: 'Approximate approach',
    where: 'Follow the red stripe past Room 203 on level 2. This room has no keycard.',
    aliases: ['lab 2', 'level 2', 'Deep Vault 202'], sources: ['room202', 'plans'],
  },
  {
    id: 'vault-301', area: 'deep-vault', at: [267, 213], kind: 'door', level: 'Level 3', tab: '301',
    name: 'Room 301', grid: 'C2', precision: 'Approximate approach',
    where: 'Follow the railing past Rooms 303 and 302 on level 3.',
    aliases: ['lab 3', 'level 3', 'Deep Vault 301'], keySites: ['x01-deep-vault-301-site-1'], sources: ['gate301', 'plans'],
  },
  {
    id: 'vault-406', area: 'deep-vault', at: [320, 238], kind: 'door', level: 'Level 4', tab: '406',
    name: 'Room 406', grid: 'D3', precision: 'Approximate approach',
    where: 'Follow the railing on level 4. Room 106 is above this spot.',
    aliases: ['lab 4', 'level 4', 'Deep Vault 406', 'D2'], keySites: ['x01-deep-vault-406-site-1'], sources: ['room406', 'plans'],
  },
  {
    id: 'vault-core', area: 'deep-vault', at: [228, 141], kind: 'door', level: 'Core Room', tab: 'Core',
    name: 'DRC locker', grid: 'C2', precision: 'Approximate approach',
    where: 'Inside the Core Room, look at the northwest end. Bring the separate X01 locker key.',
    aliases: ['Core Room', 'vault locker'], keySites: ['x01-vault-drc-locker-key-site-1'], sources: ['core', 'plans'],
  },
  {
    id: 'tech-lift', area: 'tech-lab', at: [508, 460], kind: 'exit',
    name: 'Tech Lab lift', grid: 'E4', precision: 'Rotating exit',
    where: 'West side of Tech Lab. Check the live Tac Map before heading here.',
    aliases: ['extract', 'exfil lift', 'exit lift', 'First Win'], orders: ['x01-first-win'], sources: ['exits', 'plans'],
  },
  {
    id: 'assembly-lift', area: 'production-assembly', at: [766, 614], kind: 'exit',
    name: 'Assembly lift', grid: 'G5', precision: 'Rotating exit',
    where: 'East of Assembly, toward Data Center. Seen as a final exit. Check your live Tac Map.',
    aliases: ['extract', 'exfil lift', 'exit lift', 'Final Exfil', 'First Win'], orders: ['x01-first-win'], sources: ['exits', 'plans'],
  },
  {
    id: 'supply-encoder', area: 'supply-depot', at: [716, 220], kind: 'station',
    name: 'Supply Depot encoder', grid: 'F2', precision: 'Station',
    where: 'East of center, use a blank card at the grey kiosk for Maintenance or Executive Access.',
    aliases: ['keycard encoder station', 'encode blank card', 'Maintenance Access', 'Executive Access'],
    keySites: ['x01-encodable-blank-keycard-site-1'], orders: ['x01-crafting-material'],
    makes: ['x01-maintenance-room-site-1', 'x01-executive-room-site-1'], sources: ['orders', 'supply', 'plans'],
  },
  {
    id: 'data-encoder', area: 'data-center', at: [1098, 553], kind: 'station',
    name: 'Data Center encoder', grid: 'I5', precision: 'Station',
    where: 'Look on the east wall, just north of the server rows. Choose Engineering for Small Test Chamber or Audit Officer for Audit Room.',
    aliases: ['keycard encoder station', 'encode blank card', 'Engineering Access', 'Audit Officer Access'],
    keySites: ['x01-encodable-blank-keycard-site-2'], orders: ['x01-crafting-material'],
    makes: ['x01-small-test-chamber-site-1', 'x01-audit-room-site-1'], sources: ['orders', 'data', 'plans'],
  },
  {
    id: 'field-printer', area: 'production-assembly', at: [553, 607], kind: 'station',
    name: 'X01 field printer', grid: 'E5', precision: 'Station',
    where: 'Take the stairs to the west mezzanine office in Production Assembly.',
    aliases: ['3D printer', 'crafting material', 'print items'], orders: ['x01-crafting-material'], sources: ['orders', 'plans'],
  },
  {
    id: 'assembly-stash', area: 'production-assembly', at: [619, 545], kind: 'loot',
    name: 'Hidden stash', grid: 'F5', precision: 'Storeroom vicinity',
    where: 'On the north side of Assembly, find the storeroom by the stairs sign. Check behind the yellow tool cabinet.',
    aliases: ['Explorer', 'military bag'], orders: ['x01-explorer'], sources: ['orders'],
  },
  {
    id: 'admin-footage', area: 'admin-offices', at: [363, 522], kind: 'objective',
    name: 'Surveillance room', grid: 'D4', precision: 'Room vicinity',
    where: 'East of the central atrium, look for green monitors and two wall screens. Search the desk for Ri’s footage.',
    aliases: ['Video Footage', 'Ri video copy', 'C4', 'C5'], orders: ['x01-video-footage'], sources: ['orders'],
  },
  {
    id: 'flooded-barracks', area: 'supply-depot', at: [741, 247], kind: 'objective',
    name: 'Flooded barracks', grid: 'G3', precision: 'Approach only',
    where: 'Cut power first. In the barracks below east Supply Depot, check next to the footlocker by the bunks for the Super User card.',
    aliases: ['Water Wading', 'Super User Data Access Keycard', 'F2'], keySites: ['x01-super-user-data-access-keycard-site-1'],
    orders: ['x01-water-wading'], sources: ['orders', 'x01-wheelson', 'barracks-run'],
  },
  ...x01SurveySites,
]
// The HUD repeats one footprint across stacked levels. Only the selected
// level's observation belongs on the detail view. The gate stays on the main plan.
export const vaultStops = x01Facilities.filter(p => p.id === 'vault-gate' || p.level)
export const x01PointForSite = id => x01Facilities.find(p => p.id === id || p.keySites?.includes(id))
export const x01PointLink = p => ({ path: '/dmz/x01', query: { area: p.area, site: p.id }, hash: '#areas' })
export function rankX01Point(p, query) {
  const text = normalizeLookup(query)
  if (!text) return 0
  if (text === normalizeLookup(p.name)) return 500
  if (p.id === 'vault-gate' && p.aliases.some(alias => text === normalizeLookup(alias))) return 450
  return rankLookup(query, [p.name, ...(p.aliases || [])], [p.grid, p.area])
}
