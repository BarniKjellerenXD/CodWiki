// Individually reviewed buildings, measured on CodWiki's existing 1166 × 1080
// art after aligning roads, bridges and coastlines with the in-game references.
// Art coordinates locate a building, never a specific entrance or a vault door.
export const hajinBuildingSources = {
  'central-hajin-fire': { label: 'COD Central: Fire stations', url: 'https://codcentral.net/blog/mw4-dmz-map/#fire-stations', type: 'guide', note: 'In-game Tac-Map placement of the six fire stations' },
  'central-hajin-clinics': { label: 'COD Central: Clinics', url: 'https://codcentral.net/blog/mw4-dmz-map/#clinics', type: 'guide', note: 'In-game observations for the two additional clinics' },
  'central-hajin-banks': { label: 'COD Central: Banks in Hajin', url: 'https://codcentral.net/blog/mw4-dmz-map/#every-bank-in-hajin', type: 'guide', note: 'Bank building outlines and separate Hanex tower' },
  'dmzmap-net-hajin': { label: 'dmzmap.net: Hajin', url: 'https://dmzmap.net/hajin', type: 'guide', note: 'Cross-check for named bank branches and fire station storage. Some grid labels disagree with the in-game references.' },
  'dmzhub-hajin': { label: 'DMZHUB: Hajin', url: 'https://dmzhub.gg/maps/hajin', type: 'guide', note: 'Cross-check for named key rooms, including the fire station storage locks.' },
}

const fire = (art, square, near) => ({ art, square, near, kind: 'repositioned', sources: ['central-hajin-fire', 'dmzhub-hajin'] })
export const reviewedFireStations = {
  'fire-c2': fire([295, 246], 'C2', 'russian-border-crossing-west'),
  'fire-c5': fire([337, 564], 'C5', 'pyonghwa-village'),
  'fire-c6': fire([288, 715], 'C6', 'deadtown'),
  'fire-e4': fire([604, 537], 'E4', 'cheongun-village'),
  'fire-h6': fire([904, 710], 'H6', 'nurigo-east'),
  'fire-d8': fire([422, 982], 'D8', 'namjin-riverside'),
}

const clinic = (art, square, near) => ({ layer: 'clinic', name: 'Clinic', art, square, near, kind: 'reported', sources: ['central-hajin-clinics'] })
export const reportedClinics = {
  'clinic-b7': clinic([218, 829], 'B7', 'deadtown'),
  'clinic-h5': clinic([864, 640], 'H5', 'nurigo-mall'),
}

const branch = (name, art, square, near, vaults = []) => ({
  layer: 'bank', name, art, square, near, vaults, kind: 'reported',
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
