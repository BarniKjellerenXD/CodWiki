// Access points described in player footage or guides with in-game screenshots.
// Facility maps and the individual Deep Vault levels use different numbering.
export const x01KeySources = {
  'x01-central-archive': { label: 'COD Central · Archive Closet route and Blix pickup', url: 'https://codcentral.net/blog/mw4-dmz-x01-archive-closet-key/', type: 'guide' },
  'x01-troublechute-vault': { label: 'TroubleChute: Deep Vault walkthrough', url: 'https://hub.tcno.co/videos/all-vault-keys-secret-room-x01-mw4-dmz-guide/', type: 'guide', date: '2026-11-25' },
  'x01-vault-order': { label: 'Mission Key: The Vault Order', url: 'https://missionkey.io/mw4/dmz/objectives/orders/x01/the-vault/', type: 'guide' },
  'x01-central-301': { label: 'COD Central: Deep Vault 301 keycard', url: 'https://codcentral.net/blog/mw4-dmz-x01-deep-vault-301-keycard/', type: 'guide' },
  'x01-chronicle-exfil-card': { label: 'Mission Key: Staff Emergency Exfil Keycard', url: 'https://missionkey.io/mw4/dmz/loot/keys/staff-emergency-exfil-keycard/', type: 'guide' },
  'x01-central-executive': { label: 'COD Central: Executive Room keycard and opening', url: 'https://codcentral.net/blog/mw4-dmz-x01-executive-room-keycard/', type: 'guide' },
  'x01-central-maintenance': { label: 'COD Central: Maintenance Room keycard and opening', url: 'https://codcentral.net/blog/mw4-dmz-x01-maintenance-room-keycard/', type: 'guide' },
  'x01-central-test': { label: 'COD Central: Small Test Chamber keycard and opening', url: 'https://codcentral.net/blog/mw4-dmz-x01-small-test-chamber-keycard/', type: 'guide' },
  'x01-central-audit': { label: 'COD Central: Audit Room keycard and opening', url: 'https://codcentral.net/blog/mw4-dmz-x01-audit-room-keycard/', type: 'guide' },
  'x01-central-superintendent': { label: 'COD Central: Superintendent’s Office opening', url: 'https://codcentral.net/blog/mw4-dmz-x01-superintendents-office-keycard/', type: 'guide' },
  'x01-central-drc': { label: 'COD Central: X01 Vault DRC Locker opening', url: 'https://codcentral.net/blog/mw4-dmz-x01-vault-drc-locker-key/', type: 'guide' },
  'x01-archive-tooltip': { label: 'Mission Key · Archive Closet in-game tooltip', url: 'https://missionkey.io/mw4/dmz/loot/keys/archive-closet/', type: 'guide' },
  'x01-archive-guide': { label: 'DMZ Codex · Archive Closet door reports', url: 'https://dmzcodex.com/guides/x01-archive-closet-guide/', type: 'guide' },
  'x01-central-chol-min': { label: 'COD Central · Motor Pool door and catwalk HUD', url: 'https://codcentral.net/blog/mw4-dmz-x01-chol-mins-stash-room-key/', type: 'guide' },
  'x01-dmzmap-chol-min': { label: 'DMZMap: Chol-Min’s Stash Room and in-game key card', url: 'https://dmzmap.com/guides/chol-min-stash-room-key', type: 'guide', date: '2026-12-04' },
  'x01-footage-chol-min': { label: 'TroubleChute: Chol-Min’s Stash Room footage', url: 'https://www.youtube.com/watch?v=w1bXpIi7-yM', type: 'video' },
}

const vault = ['deep-vault', 'Deep Vault']
const supply = ['supply-depot', 'Supply Depot']
const warehouse = ['main-warehouse', 'Main Warehouse']
const dataCenter = ['data-center', 'Data Center']
const vaultSources = ['x01-troublechute-vault', 'dmzhub-x01-black-site']

function key(id, name, rarity, sources, summary, destinations, note) {
  const confidence = sources.length > 1 ? 'confirmed' : 'reported'
  const rooms = destinations.map(([area, squares, where, roomName], index) => ({
    report: `${id}-site-${index + 1}`, region: 'x01', x01Area: area[0], placeName: area[1],
    area: 'x01', areaName: 'X01 Black Site', squares, where, name: roomName, confidence, placeSquare: false,
  }))
  return {
    id, category: 'keys', type: 'Keycard', name, summary, sources, confidence, ...(note ? { note } : {}), added: '2026-12-06',
    details: [
      ...(rarity ? [['Rarity', rarity]] : []),
      ['Location', rooms.map(room => `${room.placeName}${room.squares.length ? ` (${room.squares.join(' / ')})` : ''}`).join(' · ')],
    ],
    x01Rooms: rooms,
  }
}

export const x01KeyEntries = [
  key('x01-deep-vault-106', 'Deep Vault 106', 'Legendary', vaultSources,
    'Opens the main Deep Vault gate and the numbered Room 106. Players have obtained the card from Tae-Hyun in the Data Center.',
    [[vault, ['C2'], 'Take the lift inside the vault and follow the first lab corridor to Room 106.']]),
  key('x01-deep-vault-301', 'Deep Vault 301', 'Legendary', [...vaultSources, 'x01-vault-order', 'x01-central-301'],
    'The Vault Order calls for an X01 Vault Access Keycard. The Captain can drop the 301 card, which opens the gate and Room 301 inside.',
    [[vault, ['B1', 'C2'], 'Room 301 is deeper inside the vault, beyond the shared gate.']],
    'B1 is the room’s sector in DMZHUB. Other guides group the vault access under C2.'),
  key('x01-deep-vault-406', 'Deep Vault 406', 'Legendary', [...vaultSources, 'x01-central-executive'],
    'Opens the main Deep Vault gate and Room 406. A card has repeatedly appeared on the desk in the Executive Room.',
    [[vault, ['C1', 'C2'], 'Inside the vault, take the stairs marked 4 and look for Room 406 along the railing.']],
    'C1 is DMZHUB’s room sector. Other guides list the vault complex under C2.'),
  key('x01-executive-room', 'Executive Room', 'Legendary', ['x01-central-executive', 'dmzhub-x01-black-site'],
    'At the Supply Depot encoder, choose Executive Access using an Encodable Blank Keycard. The finished card opens the upstairs Executive Room by the Admin Offices statue.',
    [[['admin-offices', 'Admin Offices'], ['C4', 'C5'], 'Go upstairs beside the atrium statue and look for the green double door by the water cooler.']]),
  key('x01-maintenance-room', 'Maintenance Room', 'Rare', ['x01-central-maintenance', 'dmzhub-x01-black-site'],
    'At the Supply Depot encoder, choose Maintenance Access. A finished card can also turn up as field loot.',
    [[['production-assembly', 'Production Assembly'], ['E5'], 'Climb to the assembly hall’s top level and look for a door with a red no-entry sign beside the fenced pipes.']]),
  key('x01-small-test-chamber', 'Small Test Chamber', 'Epic', ['x01-central-test', 'dmzhub-x01-black-site'],
    'At the Data Center encoder, choose Engineering Access. Use the finished card at the chamber keypad in the Tech Lab.',
    [[['tech-lab', 'Tech Lab'], ['F4', 'E4'], 'Look along the corridor before the security checkpoints. Gameplay shows F4, while DMZHUB lists E4.']]),
  key('x01-audit-room', 'Audit Room', 'Epic', ['x01-central-audit', 'dmzhub-x01-black-site'],
    'At the Data Center encoder, choose Audit Officer Access. An already-encoded card can also turn up as field loot.',
    [[warehouse, ['G5', 'G4'], 'Check the upper corridor in the southeast of the warehouse. The key tooltip and community map put it in adjacent sectors.']]),
  key('x01-superintendents-office', 'Superintendent’s Office', 'Epic', ['x01-central-superintendent', 'dmzhub-x01-black-site', 'dmzmap-keys'],
    'Opens the office on a raised Main Warehouse walkway above the Tech Lab.',
    [[warehouse, [], 'On the raised warehouse walkway, look past the blue barrels for the door with a card reader. Grid labels vary.']]),
  key('x01-chol-mins-stash-room', 'Lt. Chol-Min’s Stash Room', 'Legendary', ['x01-central-chol-min', 'x01-dmzmap-chol-min', 'x01-footage-chol-min', 'dmzhub-x01-black-site'],
    'The key has been obtained from Tae-Hyun in the Data Center. It opens Chol-Min’s room above the Motor Pool workshop.',
    [[['motor-pool', 'Motor Pool'], ['E7'], 'Above the Motor Pool workshop, follow the catwalk south to the blue door.']]),
  key('x01-vault-drc-locker-key', 'X01 Vault DRC Locker Key', 'Ultra', ['x01-central-drc', 'dmzhub-x01-black-site'],
    'A separate key for the DRC locker in the Deep Vault Core Room. The Core Room extraction sequence changed with Season 1 Reloaded.',
    [[vault, [], 'Look for the DRC locker in the Core Room. The location is recorded at room level.']]),
  key('x01-staff-emergency-exfil-keycard', 'Staff Emergency Exfil Keycard', 'Epic', ['x01-chronicle-exfil-card', 'dmzmap-keys'],
    'Use this card at a marked emergency egress shaft. It can turn up in X01 and can be made at the X01 field printer.',
    [[['medical-wing', 'Medical Wing'], ['C4'], 'Use the keycard at the marked emergency egress shaft.'],
      [['cargo-bay', 'Cargo Bay'], ['E2'], 'A second emergency egress shaft is near the Cargo Bay.', 'Emergency egress shaft']]),
  key('x01-encodable-blank-keycard', 'Encodable Blank Keycard', 'Epic', ['x01-central-executive', 'x01-central-test', 'dmzmap-keys'],
    'Blank cards are awarded by X01 Orders and can be printed in X01. The encoder choice determines which finished keycard you get.',
    [[supply, ['F2'], 'Choose Maintenance Access or Executive Access on this encoder.', 'Keycard Encoder Station'],
      [dataCenter, ['I5'], 'Choose Engineering Access or Audit Officer Access on this encoder.', 'Keycard Encoder Station']]),
  key('x01-archive-closet', 'Archive Closet', 'Epic', ['x01-central-archive', 'dmzmap-keys', 'x01-archive-tooltip', 'x01-archive-guide'],
    'Look in X01 containers and check Blix for a possible drop. The card opens a storage room upstairs in the Data Center.',
    [[dataCenter, ['H5'], 'From the second-floor crate hall, follow the shelves east. Look just past the window on the left for a grey door with a red no-entry sign. Confirm the Archive Closet prompt at the reader.']]),
  key('x01-super-user-data-access-keycard', 'Super User Data Access Keycard', undefined, ['dmzmap-keys'],
    'A mission item for Water Wading. Extract with it to complete that Order.',
    [[supply, ['F2'], 'The flooded barracks under the Supply Depot are the reported pickup area.', 'Reported pickup area']]),
]
