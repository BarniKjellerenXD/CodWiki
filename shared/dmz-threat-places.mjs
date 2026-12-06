export const hajinThreatSources = {
  'activision-hajin-threat': { label: 'Activision: Hajin DMZ Deep Dive', url: 'https://www.callofduty.com/blog/2026/10/call-of-duty-modern-warfare-4-dmz-deep-dive-hajin', type: 'official', date: '2026-10-05' },
  'missionkey-hajin-netshin': { label: 'Mission Key: Netshin Tech Complex Tac Map capture', url: 'https://missionkey.io/mw4/dmz/hajin/areas/netshin-tech-complex/', type: 'guide', date: '2026-11-17' },
  'missionkey-hajin-dbn': { label: 'Mission Key: DBN Headquarters Tac Map capture', url: 'https://missionkey.io/mw4/dmz/hajin/areas/dbn-headquarters/', type: 'guide', date: '2026-11-17' },
  'missionkey-hajin-minsok': { label: 'Mission Key: Minsok Art School Tac Map capture', url: 'https://missionkey.io/mw4/dmz/hajin/areas/minsok-art-school/', type: 'guide', date: '2026-11-17' },
  'missionkey-hajin-jinseo': { label: 'Mission Key: Jinseo Park Towers Tac Map capture', url: 'https://missionkey.io/mw4/dmz/hajin/areas/jinseo-park-towers/', type: 'guide', date: '2026-11-17' },
  'missionkey-hajin-prison': { label: 'Mission Key: 14th Political Prison Tac Map capture', url: 'https://missionkey.io/mw4/dmz/hajin/areas/14th-political-prison/', type: 'guide', date: '2026-11-17' },
  'missionkey-hajin-airbase': { label: 'Mission Key: Chang-san Air Base Tac Map capture', url: 'https://missionkey.io/mw4/dmz/hajin/areas/chang-san-air-base/', type: 'guide', date: '2026-11-17' },
  'central-hajin-bunker-yard': { label: 'COD Central: Entrance Garage HUD and prison yard Tac Map captures', url: 'https://codcentral.net/blog/mw4-dmz-colossus/', type: 'guide', date: '2026-11-19' },
  'central-hajin-border-zone': { label: 'COD Central: South Korean Border Zone HUD and minimap captures', url: 'https://codcentral.net/blog/mw4-dmz-dynamic-ops/', type: 'guide', date: '2026-10-31' },
}

export const hajinDbnHeadquarters = {
  kind: 'repositioned', art: [819, 735], square: 'G6', precision: 'building',
  sources: ['missionkey-hajin-dbn', 'missionkey-hajin-netshin'],
}

// Base-map pixels registered against in-game captures and the publisher's art.
// The keys preserve the related landmark report IDs and old links.
export const hajinThreatPlaces = {
  'the-fortress-prison-yard': {
    name: 'The Fortress Prison Yard', parent: '14th-political-prison', art: [258, 406], square: 'B3', precision: 'near',
    where: 'The walled grounds around the Citadel. The marker is in the open yard south of the Citadel.',
    sources: ['activision-hajin-threat', 'missionkey-hajin-prison', 'central-hajin-bunker-yard'],
  },
  'air-base-bunker-entrances': {
    id: 'area-air-base-bunker', name: 'Air Base Bunker', parent: 'chang-san-air-base', art: [202, 681], square: 'B6', precision: 'near',
    where: 'Underground below the south side of the Air Base. This is the approximate surface position of an Entrance Garage sighting.',
    sources: ['activision-hajin-threat', 'missionkey-hajin-airbase', 'central-hajin-bunker-yard'],
  },
  'south-korean-border-zone': {
    name: 'South Korean Border Zone', parent: 'haneul-nuclear-reactor', art: [995, 598], square: 'I5', precision: 'near',
    where: 'The HUD showed this name on the coastal road south of the reactor and separately east of Mirae Hospital. The marker shows the coastal sighting.',
    sources: ['activision-hajin-threat', 'central-hajin-border-zone'],
  },
  'nenshin-tech-complex': {
    name: 'Netshin Tech Complex', parent: 'the-grid', art: [785, 731], square: 'G6', precision: 'building',
    where: 'The twin high-rise west of DBN Headquarters. The map marks the complex.',
    sources: ['activision-hajin-threat', 'missionkey-hajin-netshin'],
  },
  'minsok-art-school': {
    name: 'Minsok Art School', parent: 'the-grid', art: [774, 770], square: 'G7', precision: 'building',
    where: 'The school complex by the southwest edge of The Grid.',
    sources: ['activision-hajin-threat', 'missionkey-hajin-minsok'],
  },
  theatre: {
    name: 'Theatre', parent: 'wolves-stadium', art: [728, 784], square: 'G7', precision: 'building',
    where: 'The open-air concert pavilion at the north end of the Wolves Stadium district.',
    sources: ['activision-hajin-threat', 'missionkey-hajin'],
  },
  'jinseo-park-towers': {
    name: 'Jinseo Park Towers', parent: 'hajin-river-heights', art: [850, 920], square: 'H8', precision: 'near',
    where: 'The apartment blocks by Jinseo Park, on the southeast side of the river.',
    sources: ['activision-hajin-threat', 'missionkey-hajin-jinseo'],
  },
}
