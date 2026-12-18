// Both floors use the same north-up frame. See docs/dmz-x01-registration.md.
export const x01Floors = [
  { id: 'warehouse', name: 'Upper · Warehouse' },
  { id: 'vault', name: 'Lower · Vault' },
]
export const x01Sources = [
  ['Lobby rules and Order changes · Infinity Ward, 2–3 Dec', 'https://www.callofduty.com/patchnotes/2026/11/call-of-duty-modern-warfare-4-season-1-patch-notes'],
  ['Entry and transfer screenshots · COD Central, 4 Dec', 'https://codcentral.net/blog/mw4-dmz-how-to-get-into-x01/'],
  ['Tac-Map captures · Mission Key', 'https://missionkey.io/mw4/dmz/maps/?map=x01'],
  ['Upper and lower Tac-Map captures · Mission Key', 'https://missionkey.io/mw4/dmz/x01/map/'],
  ['Community floor reference · DMZHub', 'https://dmzhub.gg/maps/x01-black-site'],
  ['Floor landmarks · COD Central', 'https://codcentral.net/blog/mw4-dmz-map/'],
  ['Extraction routes · DMZMap.com', 'https://dmzmap.com/x01/map'],
  ['Vault walkthrough · TroubleChute, 25 Nov', 'https://hub.tcno.co/videos/all-vault-keys-secret-room-x01-mw4-dmz-guide/'],
  ['Order footage · X01 page 4', 'https://www.youtube.com/watch?v=X_n9rRvkhvo'],
]
export const x01Areas = [
  { id: 'deep-vault', name: 'Deep Vault', floor: 'vault', grid: 'C2', hint: 'Vault gate', detail: 'The gate leads down to separate numbered lab levels. Cards 106, 301 and 406 correspond to rooms inside. Room 202 uses a code. Blix is associated with the vault. Select a room to see its approximate approach on the shared vault outline.' },
  { id: 'supply-depot', name: 'Supply Depot', floor: 'vault', grid: 'F2', hint: 'Encoder', detail: 'Look for a keycard encoder here. Bring an Encodable Blank Keycard and check the station menu for Executive Access. The Executive Room is in Admin Offices on the other floor.' },
  { id: 'pump-station', name: 'Pump Station', floor: 'vault', grid: 'G3–H3', hint: 'Floor change', detail: 'Use the Pump Station as a landmark near the generators. Players report an ascender here. Check the floor indicator before following an exit icon.' },
  { id: 'medical-wing', name: 'Medical Wing', floor: 'vault', grid: 'C4', hint: 'Emergency exit', detail: 'A Staff Emergency Exfil Keycard opens the shaft here. For the healing Order, collect separate items. Since Reloaded, picking the same drop up again no longer advances the counter.' },
  { id: 'tech-lab', name: 'Tech Lab', floor: 'vault', grid: 'E4', hint: 'Lift nearby', detail: 'Check containers inside the named lab for Orders. Look near the lab for a lift and the Logistics Tunnel. Wheelson patrols the tunnel and can move away from this area.' },
  { id: 'bio-lab', name: 'Bio Lab', floor: 'vault', grid: 'F4', hint: 'Page 4', detail: 'The Bio Lab event is part of Racing the Hour. Check its timer early. The Deep Vault objective is a separate interaction below the gate.' },
  { id: 'production-assembly', name: 'Production Assembly', floor: 'vault', grid: 'E5–F5', hint: 'Field printer', detail: 'Look upstairs on the west side for the field printer. The hidden stash for Explorer is on the north side. Reports use adjacent squares for the assembly area.' },
  { id: 'data-center', name: 'Data Center', floor: 'vault', grid: 'H5', hint: 'Encoder', detail: 'Tae-Hyun (Knuckle) is associated with the server rooms and the 106 card. Check the nearby encoder around I5 for Audit Officer Access. Look west towards Production Assembly for a lift.' },
  { id: 'cargo-bay', name: 'Cargo Bay', floor: 'warehouse', grid: 'F2', hint: 'Emergency exit', detail: 'Look west of the bay for the emergency shaft near E2. It takes a Staff Emergency Exfil Keycard. The Control Room is nearby on this floor.' },
  { id: 'control-room', name: 'Control Room', floor: 'warehouse', grid: 'G3', hint: 'Surveillance', detail: 'Use the screens to recognise this room. Sight Seeing tracks its containers separately from the Main Warehouse. Stay inside the room for objectives that name it.' },
  { id: 'admin-offices', name: 'Admin Offices', floor: 'warehouse', grid: 'C4–D5', hint: 'Executive Room', detail: 'Search the offices west of the warehouse for surveillance footage. The Executive Room is upstairs within the offices. Check its desk for the 406 card. Maps disagree on the exact door square.' },
  { id: 'main-warehouse', name: 'Main Warehouse', floor: 'warehouse', grid: 'F4–F5', hint: 'Audit Room nearby', detail: 'The Captain roams. Players have met him around the Main Warehouse and Logistics Tunnel. Search containers here for Sight Seeing. Check the southeast side for the Audit Room. Community maps differ by a square, so use the room sign to confirm.' },
  { id: 'power-generators', name: 'Power Generators', floor: 'warehouse', grid: 'G3–H3', hint: 'Both floors', detail: 'The generator complex spans floors on the east side. The emergency gate uses Wheelson’s Remote Module and a power sequence. Check the active objective before relying on this exit.' },
  { id: 'logistics-tunnel', name: 'Logistics Tunnel', floor: 'vault', grid: 'Lower loop', hint: 'Transport road', detail: 'The road circles the labs and Production Assembly. Wheelson moves along this route.' },
  { id: 'motor-pool', name: 'Motor Pool', floor: 'warehouse', grid: 'E7–F7', hint: 'South lift', detail: 'Look among the vehicles for Chol-Min (The Wrench). His stash is reported in the Motor Pool area. Check south of the vehicles for the lift near F8.' },
]
const normalize = text => text.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
export function x01Matches(query, keys = []) {
  const words = normalize(query).split(/\s+/).filter(Boolean)
  return x01Areas.filter(area => {
    const rooms = keys.flatMap(key => key.rooms.filter(room => room.x01Area === area.id)
      .flatMap(room => [key.name, key.summary, room.name, room.where, ...room.squares]))
    const text = normalize([area.name, area.grid, area.hint, area.detail, ...rooms].join(' '))
    return words.every(word => text.includes(word))
  })
}

// Coordinates are CodWiki map units, measured east and south from the top left.
// Area centers are navigation landmarks. Never substitute one for a door.
export const x01Centers = {
  'deep-vault': [295, 220], 'supply-depot': [677, 205], 'pump-station': [883, 255],
  'medical-wing': [270, 525], 'tech-lab': [553, 446], 'bio-lab': [730, 472],
  'production-assembly': [630, 610], 'data-center': [1015, 610], 'logistics-tunnel': [437, 732],
  'cargo-bay': [616, 173], 'control-room': [878, 267], 'admin-offices': [325, 525],
  'main-warehouse': [632, 522], 'power-generators': [944, 376], 'motor-pool': [630, 860],
}
export const x01Stairs = [[291,465], [296,607], [464,539], [655,402], [798,401], [816,581], [602,716], [807,716]]

// Player position beside a door, inferred from a compass-aligned HUD.
// Only entries with separate visual evidence get a marker of their own.
/** @type {Record<string, [number, number]>} */
export const x01Approaches = {
  'x01-chol-mins-stash-room-site-1': [472, 935],
  'x01-executive-room-site-1': [271, 575],
  'x01-audit-room-site-1': [752, 588],
  'x01-superintendents-office-site-1': [533, 462],
  'x01-maintenance-room-site-1': [530, 670],
  'x01-small-test-chamber-site-1': [582, 483],
}
export function x01FloorFor(area, requested) {
  if (area?.id === 'power-generators' || !area) return requested === 'vault' || requested === 'lower' ? 'vault' : 'warehouse'
  return area.floor
}

// Calibrated on the labeled full Tac Maps. Grid edges are approximate at the
// resolution of a minimap. Keep reported squares searchable alongside these.
// The northwest corner of B2 is (2.7, 85). The plans crop rows 1 and 8.
// The inset is a crop of the same surveyed lower-floor frame.
export const x01Grid = { left: 2.7, top: 85 - 146.7, cell: 146.7, columns: 'BCDEFGHI', rows: 8 }
export function x01Square([x, y]) {
  const { left, top, cell, columns, rows } = x01Grid
  const column = Math.floor((x - left) / cell + 1e-9)
  const row = 1 + Math.floor((y - top) / cell + 1e-9)
  return column >= 0 && column < columns.length && row >= 1 && row <= rows ? columns[column] + row : ''
}
export const x01FloorStairs = floor => [...x01Stairs, floor === 'warehouse' ? [663,149] : [690,129]]
