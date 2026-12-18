// Art coordinates reconciled with the named landmark and reported square.
// The point indicates where to start looking, including for underground sites.
// Keep the original sources, conflicting squares and approach instructions.
// See docs/dmz-hajin-registration.md for controls and evidence limits.
const approaches = {
  'police-weapon-depository-wolves-stadium': [775, 850],
  'mechanics-shack-cheongun-village': [625, 570],
  'counting-room-vault-heavenly-luck-casino': [690, 490],
  'vault-armory-heavenly-luck-casino-parking': [665, 490],
  'jin-taes-private-lounge-heavenly-luck-casino': [670, 485],
  'iskras-control-room': [620, 780],
  'shop-records-room-goh24-supermarket': [705, 875],
  'coin-mining-den-nurigo-west': [800, 685],
  'shopping-drc-locker-drc-labs-under-nurigo': [845, 700],
  'jang-uis-converted-power-room': [870, 705],
  'train-depot-storageroom-cheongun-village': [585, 545],
  'haksan-school-armory-deadtown': [255, 792],
  're-education-center-annex-deadtown': [230, 820],
  'underground-propaganda-store-room-deadtown': [230, 810],
  'imjin-mill-foremans-office': [460, 915],
  'gorani-loot-room-rice-mill-rooftop': [455, 920],
  'rice-mill-bunker': [455, 925],
  'mill-explosives-lab': [455, 935],
  'hoesik-supply-room-rice-mill': [470, 965],
  'the-chemists-secure-armory': [985, 455],
  'hazard-storehouse-haneul-nuclear-reactor': [985, 570],
  'supreme-leaders-bunker': [185, 675],
  'air-base-drc-weapons-locker': [185, 705],
  'the-citadel-south-wing': [240, 400],
  'prison-encampment-storage': [330, 400],
  'old-barber-shop-songdo-wharf': [975, 860],
  'gun-store-weapons-lockers-northern-songdo-wharf': [970, 755],
  'black-market-weapons-locker-hanrim-village': [365, 275],
  'south-block-armory-the-citadel': [250, 405],
  'air-base-armory-bunker-vault': [185, 690],
  'black-market-weapons-locker-southern-deadtown': [210, 855],
  'haejeok-radio-station-imjin-suburb': [450, 750],
  'hotel-lucera-lobby': [855, 785],

  'exfil-chang-san-air-base-east-c5': [300, 645],
  'exfil-cheongun-village-south-west-e5': [570, 580],
  'exfil-deadtown-west-b7': [185, 805],
  'exfil-wolves-stadium-south-west-f8': [700, 935],

  'sam-site-cheongun-village': [640, 570],
  'sam-site-imjin-farmland': [357, 895],

  'bounty-station-nurigo-east-rooftop': [890, 730],

  'lost-supply-drop-spot-cheongun-outskirts-burnt-out-tank': [505, 515],
  'lost-supply-drop-spot-mirae-hospital-grounds': [695, 605],
  'lost-supply-drop-spot-south-of-chang-san-air-base': [180, 740],
  'lost-supply-drop-spot-under-the-hajin-river-bridge-deadtown': [355, 810],
  'lost-supply-drop-spot-northwest-of-the-casino': [645, 470],
  'lost-supply-drop-spot-mujin-pass': [650, 725],
  'lost-supply-drop-spot-compound-delta-woods': [925, 575],
  'lost-supply-drop-spot-oamsik-turtle-islands': [1015, 660],
  'lost-supply-drop-spot-d4': [465, 520],
  'lost-supply-drop-spot-e7': [560, 830],
  'lost-supply-drop-spot-e8': [540, 970],
}

const guide = 'codcentral-map'
const checked = '18 Dec 2026'

const directions = {
  'sam-site-imjin-farmland': 'Check the southwest edge of the farmland, close to the C7/C8 line.',
  'sam-site-cheongun-village': 'Look on the south side of Cheongun Village, below the F4/F5 boundary.',
  'exfil-chang-san-air-base-east-c5': 'Check the east side of the air base, near the south edge of C5.',
  'lost-supply-drop-spot-d4': 'Search the southeast corner of D4, east of Pyonghwa Village.',
  'lost-supply-drop-spot-e7': 'Check the southern half of E7, north of Compound Alpha.',
  'lost-supply-drop-spot-e8': 'Check south of Compound Alpha near the bottom of E8.',
  'lost-supply-drop-spot-mujin-pass': 'Look southeast of the Mujin Pass label in F6.',
}

export function registerApproach(report) {
  const art = approaches[report.id]
  if (!art) return report
  const sources = report.sources.includes(guide) ? report.sources : [...report.sources, guide]
  // Each existing observation here has an independent reference for the site.
  // Confirmation covers the site. The newly registered position stays approximate.
  const revised = {
    ...report, sources, checked, confidence: 'confirmed',
    placement: { art, precision: 'near' },
    where: directions[report.id] || report.where,
  }
  if (report.id === 'lost-supply-drop-spot-compound-delta-woods') revised.anchor = 'compound-delta'
  if (report.type === 'supply-drop' && directions[report.id]) revised.note = 'Possible drop. Check the live map for this match.'
  delete revised.gridOnly
  return revised
}

// Additional service reports have only one location source. Give a nearby
// reference visible on our own map instead of claiming specific entrances.
export const newHajinServices = [
  ['bounty-station-deadtown', 'bounty', 'Deadtown', 'deadtown', 'B7', [261, 789],
    'Look just south of the UAV tower, near the B7/C7 line and east of the Re-Education Center.'],
  ['bounty-station-cheongun', 'bounty', 'Cheongun Village', 'cheongun-village', 'F4', [625, 506],
    'Check the rooftops west of the village resupply point, south of the police station.'],
  ['bounty-station-chang-san', 'bounty', 'Chang-san Air Base', 'chang-san-air-base', 'B5', [230, 610],
    'Search east of the ammo cache, northeast of the air base clinic.'],
  ['sam-site-haneul-reactor', 'sam', 'Haneul Nuclear Reactor', 'haneul-nuclear-reactor', 'H4', [925, 500],
    'On the south side of the reactor complex, east of the H4 UAV tower.'],
  ['sam-site-wolves-stadium', 'sam', 'Wolves Stadium', 'wolves-stadium', 'G7', [735, 820],
    'Check the west side of G7 between the theatre to the north and the police station to the southeast.'],
  ['sam-site-nurigo', 'sam', 'NuriGO Mall', 'nurigo-mall', 'H5', [855, 651],
    'Look southwest of the clinic by the H5/H6 boundary, west of the police station.'],
  ['sam-site-south-island', 'sam', 'South Island', 'south-island', 'H8', [920, 970],
    'Search the southeast part of H8, directly south of the lieutenant tower.'],
  ['sam-site-deadtown', 'sam', 'Deadtown', 'deadtown', 'B7', [185, 840],
    'Look northwest of the gas station on the west side of Deadtown.'],
].map(([id, type, area, anchor, square, art, where]) => ({
  id, type, anchor, where, name: (type === 'bounty' ? 'Bounty Station' : 'SAM Site') + ' (' + area + ')',
  squares: [square], placement: { art, precision: 'near' }, added: checked,
  note: type === 'bounty' ? 'Look for the bounty terminal to check Wanted operators or clear a bounty.' : 'Confirm the launcher icon on your Tac Map before heading over.',
  sources: [guide], confidence: 'reported',
}))
