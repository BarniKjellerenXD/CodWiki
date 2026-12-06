// Individually reviewed buildings, measured on CodWiki's existing 1166 × 1080
// art after aligning roads, bridges and coastlines with the in-game references.
// Art coordinates locate a building, never a specific entrance or a vault door.
export const hajinBuildingSources = {
  'central-hajin-fire': { label: 'COD Central: Fire stations', url: 'https://codcentral.net/blog/mw4-dmz-map/#fire-stations', type: 'guide', note: 'In-game Tac-Map placement of the six fire stations' },
  'central-hajin-clinics': { label: 'COD Central: Clinics', url: 'https://codcentral.net/blog/mw4-dmz-map/#clinics', type: 'guide', note: 'Clinic markers and in-game squares' },
  'central-airbase-clinic': { label: 'COD Central: Air base clinic gameplay', url: 'https://codcentral.net/blog/mw4-dmz-loot-strategies/#strategy-4-air-base-sweep', type: 'guide', date: '2026-12-02' },
  'otaku-airbase-tac-map': { label: 'The Based Otaku: Chang-san Air Base Tac-Map', url: 'https://thebasedotaku.com/guides/cod-mw4-dmz-field-depot/#where-to-use-the-field-depot-key-in-mw4-dmz', type: 'guide', date: '2026-11-05' },
  'troublechute-airbase-tac-map': { label: 'TroubleChute Basics: Chang-san Air Base Tac-Map', url: 'https://www.youtube.com/watch?v=iAi_uyX7urc&t=34s', type: 'video', date: '2026-10-31' },
  'central-deadtown-clinic': { label: 'COD Central: Deadtown Tac-Map capture', url: 'https://codcentral.net/blog/mw4-dmz-orders/#human-intel-1', type: 'guide' },
  'central-deadtown-uav': { label: 'COD Central: Deadtown Counterfeit Tac-Map capture', url: 'https://codcentral.net/blog/mw4-dmz-orders/#counterfeit-2', type: 'guide' },
  'codex-pyonghwa-clinic': { label: 'DMZ Codex: Pyonghwa Tac-Map capture', url: 'https://dmzcodex.com/guides/dmz-clinic-triage-protocol-guide/#where-to-find-a-clinic', type: 'guide' },
  'central-hajin-police': { label: 'COD Central: Police station Tac-Map captures', url: 'https://codcentral.net/blog/mw4-dmz-orders/#counterfeit-1', type: 'guide' },
  'central-hajin-services': { label: 'COD Central: Hajin deployment observations', url: 'https://codcentral.net/blog/mw4-dmz-map/', type: 'guide', date: '2026-12-04' },
  'central-korin-electrical-room': { label: 'COD Central: Korin Oil storefront and basement', url: 'https://codcentral.net/blog/mw4-dmz-gas-station-electrical-room-key/', type: 'guide', date: '2026-11-20' },
  'central-hanex-sam': { label: 'COD Central: Hanex Bank roof SAM footage', url: 'https://codcentral.net/blog/mw4-dmz-deathstalker/#where-the-deathstalker-spawns', type: 'guide', date: '2026-12-03' },
  'missionkey-hajin': { label: 'Mission Key: Hajin in-game Tac-Map stills', url: 'https://missionkey.io/mw4/dmz/maps/?map=hajin', type: 'guide', note: 'Roads, waterfronts and building footprints used to check registration' },
  'central-hajin-banks': { label: 'COD Central: Banks in Hajin', url: 'https://codcentral.net/blog/mw4-dmz-map/#every-bank-in-hajin', type: 'guide', note: 'Bank building outlines and separate Hanex tower' },
  'dmzmap-net-hajin': { label: 'dmzmap.net: Hajin', url: 'https://dmzmap.net/hajin', type: 'guide', note: 'Cross-check for named bank branches and fire station storage. Some grid labels disagree with the in-game references.' },
  'dmzhub-hajin': { label: 'DMZHUB: Hajin', url: 'https://dmzhub.gg/maps/hajin', type: 'guide', note: 'Cross-check for named key rooms, including the fire station storage locks.' },
}

const fire = (art, square, near) => ({ art, square, near, kind: 'repositioned', precision: 'building', sources: ['central-hajin-fire', 'dmzhub-hajin'] })
export const reviewedFireStations = {
  'fire-c2': fire([295, 246], 'C2', 'russian-border-crossing-west'),
  'fire-c5': fire([337, 564], 'C5', 'pyonghwa-village'),
  'fire-c6': fire([288, 715], 'C6', 'deadtown'),
  'fire-e4': fire([604, 537], 'E4', 'cheongun-village'),
  'fire-h6': fire([904, 710], 'H6', 'nurigo-east'),
  'fire-d8': fire([422, 982], 'D8', 'namjin-riverside'),
}

const clinic = (art, square, near, landmark, sources = [], kind = 'repositioned') => ({
  layer: 'clinic', art, square, near, kind, note: landmark + ' Ring marks the building only.', precision: 'building', sources: [...sources, 'central-hajin-clinics', 'missionkey-hajin'],
})
export const reviewedClinics = {
  'clinic-d3': clinic([442, 432], 'D3', 'tong-il-village', 'West of the north–south road.'),
  'clinic-c4': clinic([370, 517], 'C4', 'pyonghwa-village', 'Look on the west bank.', ['codex-pyonghwa-clinic']),
  'clinic-f4': clinic([628, 538], 'F4', 'cheongun-village', 'South side of the main road.', ['laserbolt-yellow-locker-run']),
  'clinic-d5': clinic([493, 595], 'D5', 'imjin-suburb', 'At the bend where the side road branches east.'),
  'clinic-b5': clinic([198, 631], 'B5', 'chang-san-air-base', 'Northeast of Admin Complex No. 2. A low window faces the apron.', ['arekkz-airbase-clinic', 'troublechute-airbase-tac-map', 'otaku-airbase-tac-map', 'central-airbase-clinic']),
  'clinic-e7': clinic([534, 808], 'E7', 'daesong-ridge', 'Beside the road junction. Gameplay shows window access from the car park.', ['troublechute-daesong-clinic']),
  'clinic-f7': clinic([696, 857], 'F7', 'wolves-stadium', 'West of the stadium by the angled intersection.'),
  'clinic-b7': clinic([218, 829], 'B7', 'deadtown', 'West side of Deadtown, by the bend in the road.', ['central-deadtown-clinic'], 'reported'),
  'clinic-h5': clinic([863, 640], 'H5', 'nurigo-mall', 'Northwest of the police station.', ['central-hajin-police', 'dmzhub-hajin'], 'reported'),
}

export const bubunYard = {
  art: [102, 519], square: 'A4', kind: 'reported', precision: 'near',
  sources: ['brizzle-bubun-yard', 'dmzmap-bubun-yard', 'central-structural-alloy'],
}

export const deadtownUav = {
  layer: 'uav', art: [292, 838], square: 'C7', near: 'deadtown', kind: 'reported',
  sources: ['central-deadtown-uav', 'central-deadtown-clinic'],
}

const police = (art, square, near) => ({
  art, square, near, kind: 'repositioned', precision: 'building', sources: ['central-hajin-police', 'missionkey-hajin'],
})
export const reviewedPoliceStations = {
  'police-d2': police([440, 320], 'D3', 'revolution-dam'),
  'police-c4': police([344, 546], 'C5', 'pyonghwa-village'),
  'police-f4': police([626, 485], 'F4', 'cheongun-village'),
  'police-h5': police([876, 657], 'H5', 'nurigo-mall'),
  'police-g7': police([777, 860], 'G7', 'wolves-stadium'),
}

export const reviewedFuelSites = {
  'gas-h5-2': { art: [894, 655], square: 'H5', kind: 'repositioned', precision: 'building', sources: ['central-hajin-police'] },
  'gas-h7': { art: [893, 820], square: 'H7', kind: 'repositioned', precision: 'building', sources: ['central-korin-electrical-room', 'central-hajin-services'] },
  'marine-gas-i7': {
    art: [1053, 824], square: 'I7', kind: 'repositioned', precision: 'near',
    note: 'Look along the small docks on the north side of Songdo Pier.', sources: ['central-hajin-services', 'missionkey-hajin'],
  },
  'marine-gas-g9': {
    art: [797, 1073], square: 'G9', kind: 'repositioned', precision: 'near',
    note: 'Look for the south-bank dock near the bridge, at the shaded edge of the map.', sources: ['central-hajin-services', 'missionkey-hajin'],
  },
}

// Publisher marker coordinates drift progressively from the in-game landforms.
// Align only the broad fixed-service layer positions here. Individually surveyed
// buildings, route stops, major labels and report coordinates have their own positions.
export const registeredServiceArt = ([x, y]) => [1.036 * x - 13, 1.036 * y - 6]

const branch = (name, art, square, near, vaults = []) => ({
  layer: 'bank', name, art, square, near, vaults, kind: 'reported', precision: 'building',
  sources: ['central-hajin-banks', 'dmzmap-net-hajin', 'dmzhub-hajin'],
})
export const hajinBankBranches = {
  'bank-cheongun-village': branch('Hanex branch · Cheongun Village', [654, 536], 'F4', 'cheongun-village',
    ['hanex-branch-bank-vault-cheongun-village', 'hanex-branch-vault-cheongun-village']),
  'bank-the-grid-north': branch('Hanex branch · The Grid north edge', [791, 703], 'G6', 'the-grid',
    ['hanex-branch-bank-vault-nurigo-west', 'hanex-branch-vault-the-grid-north', 'downtown-branch-lobby-main']),
  'bank-wolves-stadium-north': branch('Hanex branch · North of Wolves Stadium', [794, 819], 'G7', 'wolves-stadium',
    ['hanex-branch-vault-wolves-stadium-north']),
  'bank-wolves-stadium-south': branch('Hanex branch · South of Wolves Stadium', [726, 900], 'G8', 'wolves-stadium',
    ['hanex-branch-vault-wolves-stadium', 'hanex-branch-bank-vault-wolves-stadium']),
  'bank-songdo-wharf-north': branch('Hanex branch · North Songdo Wharf', [979, 781], 'I7', 'songdo-wharf',
    ['hanex-branch-vault-songdo-wharf', 'hanex-branch-bank-vault-songdo-wharf']),
}
export const HAJIN_BANK_HQ = 'hanex-bank'
export const hajinBankTower = {
  art: [838, 748], square: 'G6', kind: 'repositioned', precision: 'building',
  sources: ['missionkey-hajin', 'central-hanex-sam'],
}
// Register the photographed northern road bend and river crossing against the existing art.
// B0 lies above CodWiki’s drawn grid. The point locates the compound, with the gate inside.
export const hajinX01Entrance = { art: [255, 38], square: 'B0' }
export const hajinBankForReport = Object.fromEntries([
  ...Object.entries(hajinBankBranches).flatMap(([id, bank]) => bank.vaults.map(report => [report, id])),
  ['hanex-bank-tower-vaults-the-grid', HAJIN_BANK_HQ],
  ['hanex-guard-station', HAJIN_BANK_HQ],
])

// Each building uses a single marker. Old vault IDs still work as selectable
// records; selecting one temporarily takes the place of the bank marker.
export function distinctBankMarkers(reports, { banksVisible = false, selected = '' } = {}) {
  const keep = new Map()
  for (const report of reports) {
    if (!report.bank) continue
    const last = keep.get(report.bank)
    if (!last || report.id === selected || (last.id !== selected && last.type !== 'key-room' && report.type === 'key-room')) keep.set(report.bank, report)
  }
  return reports.filter(report => !report.bank || report.id === selected || (!banksVisible && keep.get(report.bank)?.id === report.id))
}
