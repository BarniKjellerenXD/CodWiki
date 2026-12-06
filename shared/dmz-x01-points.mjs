// A map target can serve several saved keys. Keep the selected key in its URL.
// Coordinates use the shared floor frame described in docs/dmz-x01-registration.md.
import { normalizeLookup, rankLookup } from './dmz-lookup-search.mjs'

export const x01PointSources = {
  orders: ['COD Central · Orders, Tac Map and room captures', 'https://codcentral.net/blog/mw4-dmz-orders/'],
  supply: ['COD Central · Supply Depot encoder menu', 'https://codcentral.net/blog/mw4-dmz-x01-maintenance-room-keycard/'],
  data: ['COD Central · Data Center encoder HUD', 'https://codcentral.net/blog/mw4-dmz-x01-audit-room-keycard/'],
  exits: ['Mission Key · employee exits and floor pings', 'https://missionkey.io/mw4/dmz/x01/exfil/'],
  staff: ['COD Central · emergency shaft footage', 'https://codcentral.net/mw4-dmz/items/staff-emergency-exfil-keycard/'],
  gate106: ['COD Central · gate approach with 106', 'https://codcentral.net/blog/mw4-dmz-x01-deep-vault-106-keycard/'],
  gate301: ['COD Central · gate approach with 301', 'https://codcentral.net/blog/mw4-dmz-x01-deep-vault-301-keycard/'],
  plans: ['Mission Key · both facility floors', 'https://missionkey.io/mw4/dmz/x01/map/'],
}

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
    name: 'Deep Vault gate', grid: 'near D3', precision: 'Approximate approach',
    where: 'The gate is at the southeast end of the vault wing. Cards 106, 301 and 406 share this entrance. Their separate rooms below are unmapped.',
    aliases: ['vault entrance', 'main gate'], keySites: ['x01-deep-vault-106-site-1', 'x01-deep-vault-301-site-1', 'x01-deep-vault-406-site-1'],
    orders: ['x01-complete-defusal'], sources: ['gate106', 'gate301', 'plans'],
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
    id: 'assembly-stash', area: 'production-assembly', at: [619, 545], kind: 'objective',
    name: 'Hidden stash', grid: 'F5', precision: 'Storeroom vicinity',
    where: 'On the north side of Assembly, find the storeroom by the stairs sign. Check behind the yellow tool cabinet.',
    aliases: ['Explorer', 'military bag'], orders: ['x01-explorer'], sources: ['orders'],
  },
  {
    id: 'admin-footage', area: 'admin-offices', at: [363, 522], kind: 'objective',
    name: 'Surveillance room', grid: 'C4 / C5', precision: 'Room vicinity',
    where: 'East of the central atrium, look for green monitors and two wall screens. Search the desk for Ri’s footage.',
    aliases: ['Video Footage', 'Ri video copy'], orders: ['x01-video-footage'], sources: ['orders'],
  },
  {
    id: 'flooded-barracks', area: 'supply-depot', at: [741, 247], kind: 'objective',
    name: 'Flooded barracks', grid: 'F2', precision: 'Approach only',
    where: 'Below east Supply Depot. Look inside for the Super User card. Its pickup position is unconfirmed.',
    aliases: ['Water Wading', 'Super User Data Access Keycard'], keySites: ['x01-super-user-data-access-keycard-site-1'],
    orders: ['x01-water-wading'], sources: ['orders'],
  },
]
export const x01PointForSite = id => x01Facilities.find(p => p.id === id || p.keySites?.includes(id))
export const x01PointLink = p => ({ path: '/dmz/x01', query: { area: p.area, site: p.id }, hash: '#areas' })
export function rankX01Point(p, query) {
  const text = normalizeLookup(query)
  if (!text) return 0
  if (text === normalizeLookup(p.name)) return 500
  return rankLookup(query, [p.name, ...(p.aliases || [])], [p.grid, p.area])
}
