// Original area diagram. Coordinates are layout slots in three broad bands,
// never door coordinates. Different captures frame the two floors differently.
export const x01Floors = [
  { id: 'vault', name: 'Deep Vault floor' },
  { id: 'warehouse', name: 'Warehouse floor' },
]
export const x01Sources = [
  ['Lobby rules and Order changes · Infinity Ward, 2–3 Dec', 'https://www.callofduty.com/patchnotes/2026/11/call-of-duty-modern-warfare-4-season-1-patch-notes'],
  ['Entry and transfer screenshots · COD Central, 4 Dec', 'https://codcentral.net/blog/mw4-dmz-how-to-get-into-x01/'],
  ['Tac-Map captures · Mission Key', 'https://missionkey.io/mw4/dmz/maps/?map=x01'],
  ['Floor and room cross-check · DMZHub', 'https://dmzhub.gg/maps/x01-black-site'],
  ['Floor landmarks · COD Central', 'https://codcentral.net/blog/mw4-dmz-map/'],
  ['Extraction routes · DMZMap.com', 'https://dmzmap.com/x01/map'],
  ['Vault walkthrough · TroubleChute, 25 Nov', 'https://hub.tcno.co/videos/all-vault-keys-secret-room-x01-mw4-dmz-guide/'],
  ['Order footage · X01 page 4', 'https://www.youtube.com/watch?v=X_n9rRvkhvo'],
]
export const x01Areas = [
  { id: 'deep-vault', name: 'Deep Vault', floor: 'vault', slot: '1 / 1', grid: 'C2', hint: 'Vault gate', detail: 'The gate leads down to separate numbered lab levels. Cards 106, 301 and 406 correspond to rooms inside. Room 202 uses a code. Blix is associated with the vault. The grid points to the approach, not the rooms below.' },
  { id: 'supply-depot', name: 'Supply Depot', floor: 'vault', slot: '1 / 2', grid: 'F2', hint: 'Encoder', detail: 'Look for a keycard encoder here. Bring an Encodable Blank Keycard and check the station menu for Executive Access. The Executive Room is in Admin Offices on the other floor.' },
  { id: 'pump-station', name: 'Pump Station', floor: 'vault', slot: '1 / 3', grid: 'G3', hint: 'Floor change', detail: 'Use the Pump Station as a landmark near the generators. Players report an ascender here. Check the floor indicator before following an exit icon.' },
  { id: 'medical-wing', name: 'Medical Wing', floor: 'vault', slot: '2 / 1', grid: 'C4', hint: 'Emergency exit', detail: 'A Staff Emergency Exfil Keycard opens the shaft here. For the healing Order, collect separate items. Since Reloaded, picking the same drop up again no longer advances the counter.' },
  { id: 'tech-lab', name: 'Tech Lab', floor: 'vault', slot: '2 / 2', grid: 'E4', hint: 'Lift nearby', detail: 'Check containers inside the named lab for Orders. Look near the lab for a lift and the Logistics Tunnel. Wheelson patrols the tunnel and can move away from this area.' },
  { id: 'bio-lab', name: 'Bio Lab', floor: 'vault', slot: '2 / 3', grid: 'F4', hint: 'Page 4', detail: 'The Bio Lab event is part of Racing the Hour. Check its timer early. The Deep Vault objective is a separate interaction below the gate.' },
  { id: 'production-assembly', name: 'Production Assembly', floor: 'vault', slot: '3 / 2', grid: 'E5–F5', hint: 'Field printer', detail: 'Look upstairs on the west side for the field printer. The hidden stash for Explorer is on the north side. Reports use adjacent squares for the assembly area.' },
  { id: 'data-center', name: 'Data Center', floor: 'vault', slot: '3 / 3', grid: 'H5', hint: 'Encoder', detail: 'Tae-Hyun (Knuckle) is associated with the server rooms and the 106 card. Check the nearby encoder around I5 for Audit Officer Access. Look west towards Production Assembly for a lift.' },
  { id: 'cargo-bay', name: 'Cargo Bay', floor: 'warehouse', slot: '1 / 2', grid: 'F2', hint: 'Emergency exit', detail: 'Look west of the bay for the emergency shaft near E2. It takes a Staff Emergency Exfil Keycard. The Control Room is nearby on this floor.' },
  { id: 'control-room', name: 'Control Room', floor: 'warehouse', slot: '1 / 3', grid: 'G3', hint: 'Surveillance', detail: 'Use the screens to recognise this room. Sight Seeing tracks its containers separately from the Main Warehouse. Stay inside the room for objectives that name it.' },
  { id: 'admin-offices', name: 'Admin Offices', floor: 'warehouse', slot: '2 / 1', grid: 'C4–D5', hint: 'Executive Room', detail: 'Search the offices west of the warehouse for surveillance footage. The Executive Room is upstairs within the offices. Check its desk for the 406 card. Maps disagree on the exact door square.' },
  { id: 'main-warehouse', name: 'Main Warehouse', floor: 'warehouse', slot: '2 / 2', grid: 'F4–F5', hint: 'Audit Room nearby', detail: 'The Captain roams. Players have met him around the Main Warehouse and Logistics Tunnel. Search containers here for Sight Seeing. Check the southeast side for the Audit Room. Community maps differ by a square, so use the room sign to confirm.' },
  { id: 'power-generators', name: 'Power Generators', floor: 'warehouse', slot: '1 / 3', grid: 'G3–H3', hint: 'Both floors', detail: 'The generator complex spans floors on the east side. The emergency gate uses Wheelson’s Remote Module and a power sequence. Check the active objective before relying on this exit.' },
  { id: 'motor-pool', name: 'Motor Pool', floor: 'warehouse', slot: '3 / 2', grid: 'E7–F7', hint: 'South lift', detail: 'Look among the vehicles for Chol-Min (The Wrench). His stash is reported in the Motor Pool area. Check south of the vehicles for the lift near F8.' },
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
