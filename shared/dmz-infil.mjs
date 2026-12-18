// The survey and walkthroughs are one publisher.
// Additional accounts corroborate landmarks, not independent point coordinates.
const starts = [
  ['Silent Ledger', 'F5', 'Cheongun Village, near Heavenly Luck Casino.', 'cheongun-village', 'ledger-start'],
  ['Critical Extraction', 'G5', 'Wooded slope by Expressway No. 1 on the hospital approach.'],
  ['Fallen Ember', 'H5', 'Expressway tunnel south of Compound Delta, near the reactor.'],
  ['Shopping Hacks', 'H6', 'Inside a tram car at NuriGO Mall.', 'nurigo-mall', 'mall-grid-starts'],
  ['Grid Assault', 'G6', 'In a corridor beneath The Grid.', 'the-grid', 'mall-grid-starts'],
  ['Iron Citadel', 'B7', 'Forest trail south of Chang-san Air Base.'],
]
const slug = name => name.toLowerCase().replaceAll(' ', '-')
export const startSources = {
  'start-survey': { label: 'COD Central · Hajin and X01 starts, 16 Dec', url: 'https://codcentral.net/blog/mw4-dmz-spawn-locations/', type: 'guide' },
  'ledger-start': { label: 'Mission Key · Silent Ledger', url: 'https://missionkey.io/mw4/dmz/objectives/story-missions/silent-ledger/', type: 'guide' },
  'mall-grid-starts': { label: 'Player report · Shopping Hacks and Grid Assault starts', url: 'https://www.reddit.com/r/DMZ/comments/1xwmmi0/shopping_hacks_spawn_is_too_close_to_grid_assault/', type: 'reddit' },
  ...Object.fromEntries(starts.map(([name]) => ['start-' + slug(name), {
    label: 'COD Central · ' + name, url: 'https://codcentral.net/blog/mw4-dmz-operation-' + slug(name) + '/', type: 'guide',
  }])),
}
export const startReports = starts.map(([name, square, where, anchor = null, context]) => ({
  id: 'story-start-' + slug(name), type: 'infil', name: name + ' · Story start',
  anchor, gridOnly: true, squares: [square], where: where + ' Neutral Story Mission only.',
  confidence: 'reported', sources: ['start-survey', 'start-' + slug(name)], ...(context ? { context: [context] } : {}),
}))

// Approximate approaches in the CodWiki art frame. The follow-up pin is a
// separate landmark to navigate to, never evidence for the deployment itself.
const perimeter = [
  ['B1', 'Jayon Warehouses', 'jayon-warehouses', [175, 150], 'russian-border-crossing-west',
    'On the northwest side of the warehouses. Follow the river east toward the C1 crossing.'],
  ['C1', 'North Fork', 'russian-border-crossing-west', [295, 180], 'marine-gas-c2',
    'Near the west border crossing on the riverbank. Look southeast for the C2 boat pumps.'],
  ['D2', 'Revolution Dam', 'revolution-dam', [450, 300], 'police-d2',
    'Use the road across the dam to get your bearings. The police station is just southwest.'],
  ['D3', 'Tong-il Village', 'tong-il-village', [485, 415], 'clinic-d3',
    'Check the D3 village approach. The clinic is southwest of the reported start, south of the lieutenant tower.'],
  ['E4', 'Border crossing', 'russian-border-crossing', [565, 450], 'gas-e4',
    'At the bridge approach above Cheongun Outskirts. Follow the south side toward the E4 fuel stop.'],
  ['G4', 'Hajin River', 'russian-border-crossing-east', [740, 450], 'ammo-f4',
    'In the shallows west of the east border crossing. Look southwest across the grid line for a Cheongun resupply.'],
  ['I5', 'Oamsik shore', 'oamsik-turtle-islands', [995, 615], 'ammo-h5',
    'Along the northern shore of the turtle islands. The nearest marked ammo cache is northwest in H5.'],
  ['I6', 'Shoreline Station', 'shoreline-station', [1015, 720], 'gas-i6',
    'On the east coast southeast of the station. Look south along the water for the I6 fuel stop.'],
  ['I7', 'Songdo Pier', 'songdo-pier', [1015, 870], 'ammo-i7',
    'On the I7 waterfront. Look northwest for the ammo cache or northeast for the boat pumps.'],
  ['I9', 'South Island east', 'south-island', [1000, 1025], 'lt-tower-h8',
    'At the southeast edge of the island. The H8 lieutenant tower is northwest across the island.'],
  ['H9', 'South Island south', 'south-island', [845, 1070], 'marine-gas-g9',
    'Along the southern edge near the G9 line. Head west along the water to find the boat pumps.'],
  ['F9', 'Below River Heights', 'hajin-river-heights', [690, 1045], 'ammo-f8',
    'Southwest of the Heights. The F8 ammo cache is northwest toward Compound Bravo.'],
  ['E9', 'East Namjin', 'namjin-riverside', [565, 1050], 'gas-e9',
    'Use the E9 fuel stop to orient yourself. Namjin Riverside is northwest from this end of the shore.'],
  ['D9', 'West Namjin', 'namjin-riverside', [400, 1060], 'fire-d8',
    'West of Namjin by the southern boundary. Look northeast in D8 for the fire station beside the gas station.'],
  ['A8', 'South of Deadtown', 'deadtown', [135, 950], 'gas-b7',
    'In the southwest corner below Deadtown. The B7 fuel stop is northeast, west of the lieutenant tower.'],
  ['A7', 'West of Deadtown', 'deadtown', [90, 795], 'clinic-b7',
    'At the western edge of A7. Head east into B7 for the clinic north of the gas station.'],
]

export const edgeStarts = perimeter.map(([square, area, anchor, art, nextPin, where]) => ({
  id: 'edge-start-' + square.toLowerCase(), type: 'deploy', name: area + ' · ' + square + ' start',
  anchor, squares: [square], placement: { art, precision: 'near' }, where, nextPin,
  note: 'Possible spawn for Free Roam or Dynamic Operations. Check your grid on deployment.',
  confidence: 'reported', sources: ['start-survey', 'codcentral-map'], added: '18 Dec 2026',
}))
