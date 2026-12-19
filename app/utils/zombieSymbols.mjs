// Original 24-unit pictograms on filled, dark-edged plates. This is the only
// source of SVG for the map, the filter key and the location list.
import { locationType } from './mapFilters.mjs'

const plates = {
  circle: 'M18 1.5a16.5 16.5 0 1 1 0 33 16.5 16.5 0 1 1 0-33',
  tile: 'M8 2h20q6 0 6 6v20q0 6-6 6H8q-6 0-6-6V8q0-6 6-6Z',
  hex: 'M18 1 33 9v18l-15 8L3 27V9Z',
  shield: 'M18 1 33 6v12q0 10-15 17Q3 28 3 18V6Z',
  oct: 'M10 2h16l8 8v16l-8 8H10l-8-8V10Z',
  arrow: 'M3 4h19l13 14-13 14H3Z',
  gem: 'M16 2q2-2 4 0l14 14q2 2 0 4L20 34q-2 2-4 0L2 20q-2-2 0-4Z',
  pin: 'M4 15a14 14 0 1 1 28 0c0 9-10 17-14 20C14 32 4 24 4 15Z',
}

const mark = (plate, color, fill, line = '') => ({ plate, color, fill, line })
const perk = (color, fill, line = '') => mark('circle', color, fill, line)
const gold = '#ffca56', green = '#73f4af', blue = '#71cbff', violet = '#d6a1ff'
const orange = '#ff9955', red = '#ff7476', white = '#f2f5ff', aqua = '#66f1ef', pink = '#ff91c9'
const bolt = 'M13 1 3 14h7L8 23l13-14h-8l3-8Z'
const heart = 'M12 22 3 13C-3 5 7-1 12 6c5-7 15-1 9 7Z'
const star = 'm12 1 3.3 7 7.7 1-5.6 5.5 1.3 7.5-6.7-3.6L5.3 22l1.3-7.5L1 9l7.7-1Z'
const cross = 'M9 2h6v7h7v6h-7v7H9v-7H2V9h7Z'
const bullets = 'M2 9l2.5-6L7 9v9H2Zm7.5 0L12 3l2.5 6v9h-5ZM17 9l2.5-6L22 9v9h-5ZM2 19h5v2H2Zm7.5 0h5v2h-5Zm7.5 0h5v2h-5Z'
const skull = 'M6 16a9 9 0 1 1 12 0v5h-3v-3h-2v3h-2v-3H9v3H6Zm0-7q0 7 5 3V10Zm12 0-5 1v2q5 4 5-3Z'
const plusUp = 'M2 10 12 2l10 8v5L12 7 2 15Zm0 8 10-8 10 8v5l-10-8-10 8Z'
const mapBook = 'm2 5 6-2 8 3 6-2v15l-6 2-8-3-6 2ZM8 3v15M16 6v15'
const flask = 'M8 1h8v3h-1v5l7 11q0 2-2 2H4q-2 0-2-2L9 9V4H8Zm3 3v6l-2 4h7l-3-4V4Z'

const artwork = {
  'power-switch': mark('tile', green, '', 'M12 2v10M6 5a9 9 0 1 0 12 0'),
  generator: mark('hex', '#e0ff61', bolt),
  'pack-a-punch': mark('hex', gold, plusUp),
  arsenal: mark('tile', green, 'M1 5h21v5l-8 1-2 4H9L7 20H2l3-10H1Zm9 6-1 2h2l1-2Z', 'M17 18h5m-2.5-2.5v5'),
  'upgrade-station': mark('hex', green, 'm12 1 11 10h-7v11H8V11H1Z'),
  'armor-station': mark('shield', green, cross),
  'perk-machine': perk(blue, 'M7 1h10v3H7Zm1 4h8v3l3 4v9q0 2-2 2H7q-2 0-2-2v-9l3-4Zm3 7v2H8v3h3v2h2v-2h3v-3h-3v-2Z'),
  wunderfizz: mark('hex', aqua, 'M3 3h5l2 11 2-7 3 7 2-11h5l-5 18h-4l-1-5-1 5H7Z'),
  'perk-reward': mark('circle', pink, 'M2 9h20v4H2Zm2 6h6v7H4Zm10 0h6v7h-6Z', 'M12 8c-14 1-6-13 0 0 6-13 14 1 0 0'),
  'cursed-peeks': mark('circle', violet, 'M7 10Q0-1 6 0q3 0 5 9h2q2-9 5-9 6 0-1 10 4 2 3 7c-2 8-14 8-16 0q-1-5 3-7Zm0 4v3h3v-3Zm7 0v3h3v-3Z'),
  'wall-buy': mark('tile', orange, 'M0 7h6l2-2h6v2h6v2h4v3h-6l-4 2 2 5-4 1-2-6H8l-1 5H3l2-7-5 2Z'),
  'mystery-box': mark('oct', '#a99fff', 'M10 15v-2c0-4 6-4 6-7s-6-3-7 1L5 6C6-2 20-2 20 6c0 5-6 5-6 9Zm0 3h4v4h-4Z'),
  'ammo-cache': mark('tile', '#cdff65', bullets),
  'armor-buy': mark('shield', blue, 'M4 5h5v13H4Zm7 0h4v16h-4Zm6 0h3v12h-3Z'),
  'crafting-table': mark('tile', orange, 'M14 2q4-2 7 0l-5 5 2 3 5-5q2 10-8 9L6 23l-5-5 10-9q-2-4 3-7Z'),
  gobblegum: mark('circle', pink, 'M12 2a5 5 0 1 1 0 10 5 5 0 1 1 0-10M6 12a4.6 4.6 0 1 1 0 9.2A4.6 4.6 0 1 1 6 12m12 0a4.6 4.6 0 1 1 0 9.2A4.6 4.6 0 1 1 18 12'),
  'fuel-station': mark('tile', gold, 'M3 2h12v18h2v2H1v-2h2Zm3 3v5h6V5Z', 'M14 12q4-1 4 3c0 5 4 5 4 0V8l-4-4'),
  doghouse: mark('tile', orange, 'M1 11 12 1l11 10h-3v10h-5v-6a3 3 0 0 0-6 0v6H4V11Z'),
  'buildable-part': mark('hex', violet, 'M3 6h6a3.5 3.5 0 1 1 6 0h4v6a3 3 0 1 1 0 5v5h-6a3 3 0 1 0-5 0H3v-5a3 3 0 1 0 0-5Z'),
  'quest-item': mark('gem', pink, 'm12 1 8 9-8 13-8-13Zm0 4-4 5 4 7Z'),
  key: mark('circle', gold, 'M1 16a7 7 0 0 1 9-7L18 1h5v4h-3v4h-3v3h-3a7 7 0 1 1-13 4Zm4 0v3h3v-3Z'),
  clue: mark('tile', '#ffe9ab', 'M4 1h11l5 5v17H4Zm3 7v2h10V8Zm0 5v2h10v-2Zm0 5v2h6v-2Z'),
  'code-symbol': mark('tile', violet, '', 'M9 2 6 22M18 2l-3 20M3 8h19M2 16h19'),
  'music-item': mark('circle', pink, 'M8 4 22 1v15c0 5-9 6-9 1q0-4 6-4V7l-8 2v10c0 5-10 6-10 1q0-4 7-4Z'),
  'dig-site': mark('hex', gold, 'm2 13 6-6 8 8-6 6q-8 2-9 1Z', 'm11 13 7-7m-3-3 7 7 1-6-3-3Z'),
  collectible: mark('oct', aqua, star),
  'power-up': mark('gem', green, bolt),
  'door-buy': mark('tile', gold, 'M4 2h16v18h2v2H2v-2h2Zm3 3v15h3V7l7-2Zm5 7v3h2v-3Z'),
  'fast-travel': mark('arrow', aqua, 'M1 5h5l6 7-6 7H1l6-7Zm9 0h5l6 7-6 7h-5l6-7Z'),
  teleporter: mark('circle', aqua, 'M10 3h4v10h5l-7 7-7-7h5Z', 'M5 10c-5 2-5 10 2 11m12-11c5 2 5 10-2 11'),
  portal: mark('circle', violet, '', 'M22 12C22-1 3-1 3 12s16 13 16 2c0-8-10-8-10-2q0 4 4 2'),
  zipline: mark('tile', aqua, 'M12 10a3 3 0 1 1 0 6 3 3 0 1 1 0-6', 'M1 9 23 2M7 12l1 3 5 3 4 4m-5-4-5 3m0-9-1-4'),
  'launch-pad': mark('arrow', blue, 'M2 19 8 5l3 6L22 5l-5 12-6-3Z', 'M3 22h14'),
  exfil: mark('arrow', green, 'M1 9h10V3l11 9-11 9v-6H1Z'),
  'entry-point': mark('arrow', gold, '', 'M1 12h11M8 7l5 5-5 5M15 5h3v14h-3'),
  trap: mark('oct', red, 'M2 4l6 5 4-6 4 6 6-5-2 10-8 6-8-6Zm4 6 1 3 5 4 5-4 1-3-2 3-4-5-4 5Z'),
  turret: mark('oct', orange, 'M1 6h13v3h9v4h-9v2H2Z', 'm8 14-5 8m5-8 5 8'),
  workbench: mark('hex', '#eab9ff', 'm3 2 10 1 8 7-4 4-4-4L5 22H1L9 7 3 6Z'),
  'ritual-site': mark('gem', violet, 'M12 1q10 9 7 16-1 4-7 5 6-5 0-10-6 5-2 10-10-3-3-16l3 4Z'),
  'quest-mechanism': mark('tile', violet, 'M8 1h8v3l3 2 3-1 2 7-3 2-1 3 1 2-6 4-2-2h-2l-2 2-6-4 1-3-1-2-3-2 2-7 3 1 3-2Zm4 6a5 5 0 1 0 0 10A5 5 0 1 0 12 7Z'),
  'fishing-site': mark('circle', blue, 'm1 5 6 4Q14 1 23 12 14 23 7 15l-6 4 2-7Zm15 4v3h3V9Z'),
  'challenge-starter': mark('shield', orange, 'M6 3h12v6q0 5-4 6v3h4v3H6v-3h4v-3q-4-1-4-6Z', 'M6 6H2q0 6 5 6m11-6h4q0 6-5 6'),
  radio: mark('tile', pink, 'M2 8h20v14H2Zm3 3v3h9v-3Zm11 0v4h3v-4ZM5 17v2h14v-2Z', 'm3 8 15-6'),
  amplifier: mark('tile', blue, 'M1 8h5l6-6v20l-6-6H1Z', 'M15 8q4 4 0 8m4-12q7 8 0 16'),
  orb: mark('gem', aqua, 'M12 5a7 7 0 1 1 0 14 7 7 0 1 1 0-14M8 9v3h3V9Z'),
  npc: mark('pin', gold, 'M12 1a5 5 0 1 1 0 10 5 5 0 1 1 0-10M3 21q0-8 9-8t9 8Z'),
  'weapon-crate': mark('tile', orange, 'M1 4h22v16H1Zm3 3v10h16V7Z', 'M5 7l14 10M5 17 19 7'),
  'arcade-machine': mark('tile', pink, 'M3 1h18v10l-2 4v7H5v-7l-2-4Zm3 3v6h12V4Zm1 10v2h4v-2Zm8 0v2h2v-2Z'),
  reactor: mark('hex', green, 'M9 2h6l-2 6h-2ZM2 8l6 3v3l-6 3Zm20 0v9l-6-3v-3ZM8 17h8l2 5H6Zm4-8a3 3 0 1 1 0 6 3 3 0 1 1 0-6'),
  'collection-unit': mark('tile', aqua, 'M10 1h4v7h5l-7 7-7-7h5ZM2 12h3v6h14v-6h3v10H2Z'),
  robot: mark('tile', white, 'M2 6h20v15H2Zm4 5v4h4v-4Zm8 0v4h4v-4Z', 'M12 6V2'),
  'teddy-bear': mark('circle', orange, 'M3 9A4 4 0 1 1 9 4h6a4 4 0 1 1 6 5c5 17-23 17-18 0Zm3 1v3h3v-3Zm9 0v3h3v-3Zm-6 5 3 4 3-4Z'),
  'named-area': mark('circle', white, 'm1 8 11-7 11 7v2H1Zm2 4h4v6H3Zm7 0h4v6h-4Zm7 0h4v6h-4ZM1 20h22v2H1Z'),
  'spawn-area': mark('pin', green, star),
  'boss-arena': mark('oct', red, skull),
  'reference-landmark': mark('pin', white, 'M10 1h4v5h5v2h-2l3 14H4L7 8H5V6h5Zm0 9v4h4v-4Z'),
  quest: mark('gem', violet, 'M9 2h6l-1 12h-4Zm0 15h6v5H9Z'),
  travel: mark('arrow', blue, 'M10 1h3v22h-3ZM1 4h17l4 4-4 4H1Zm19 10v5H4l-3-3 3-2Z'),
  equipment: mark('tile', orange, 'M7 3h10v4h6v14H1V7h6Zm3 2v2h4V5ZM4 11v3h6v2h4v-2h6v-3Z'),
  weapon: mark('shield', orange, 'M2 2h20v5l-9 3-3 6H8l-1 6H2L5 8H2Zm7 8v3h1l1-3Z'),
  overview: mark('tile', white, '', mapBook),
  route: mark('tile', violet, 'M5 2a4 4 0 1 1 0 8 4 4 0 1 1 0-8M19 14a4 4 0 1 1 0 8 4 4 0 1 1 0-8', 'M5 6h12q7 0 3 5M19 18H6q-6 0-2-5'),
  unknown: mark('pin', white, 'M12 6a5 5 0 1 1 0 10 5 5 0 1 1 0-10'),
}

// Match the actual machine name, including legacy labels such as
// “Upstairs Jugger-Nog”. A shared or rotating machine keeps the bottle.
const machines = {
  juggernog: perk('#ff6c71', heart),
  quickrevive: perk('#72eaff', cross),
  speedcola: perk('#62ec88', 'M20 3v8h-8Z M4 21v-8h8Z', 'M4 9C7 1 15 1 18 8M6 17c5 7 13 2 14-2'),
  staminup: perk('#ffbb39', 'm7 3 7 4-1 5 9 4v4H1v-6h3Z', 'M2 9h2M2 5h3'),
  doubletap: perk('#ffa45f', 'M3 9 6.5 2 10 9v9H3Zm11 0 3.5-7L21 9v9h-7ZM3 19h7v3H3Zm11 0h7v3h-7Z'),
  melee: perk('#ff9c77', 'M4 13V6h3V3h3v3h1V2h3v4h1V3h3v5h1V6h3v8l-5 5H9l-7-6V9h3Zm4 7h10v3H8Z'),
  phd: perk('#d49bff', flask),
  deadshot: perk('#f5f5fe', 'M12 9a3 3 0 1 1 0 6 3 3 0 1 1 0-6', 'M12 4a8 8 0 1 1 0 16 8 8 0 1 1 0-16M12 1v5m0 12v5M1 12h5m12 0h5'),
  elementalpop: perk('#ff8bc4', 'M10 0h4v7l6-5 3 4-7 5 8 2-2 4-7-2 4 7-5 1-2-7-2 7-5-1 4-7-7 2-2-4 8-2-7-5 3-4 6 5Z'),
  deathperception: perk('#ff7160', 'M0 12q12-18 24 0-12 18-24 0Zm5 0q7 11 14 0-7-11-14 0Zm7-3a3 3 0 1 1 0 6 3 3 0 1 1 0-6'),
  vultureaid: perk('#ff9198', 'M1 4 9 8l3-3 7 3-5 2v4l9-9-4 10-7 7-8-7Z'),
  wisptea: perk('#78ebcc', 'M3 12h15v3q9-2 3 5l-6 1-1 2H7Z', 'M8 9q-4-3 0-7m6 7q-4-3 0-7'),
  mulekick: perk('#82e580', 'M1 4h7v5H6v5a6 6 0 1 0 12 0V9h-2V4h7v5h-1v5a10 10 0 1 1-20 0V9H1Z'),
  widowswine: perk('#ff83ad', 'M9 7h6l2 8-5 7-5-7Z', 'm9 10-5-3V3m11 7 5-3V3M9 12H2m13 0h7M8 15l-5 4m13-4 5 4'),
  tombstone: perk('#c0b5ff', 'M4 20V10a8 8 0 1 1 16 0v10h2v2H2v-2Zm7-14v3H8v3h3v5h2v-5h3V9h-3V6Z'),
  electriccherry: perk('#9ac9ff', 'M6 11a5 5 0 1 1 0 10 5 5 0 1 1 0-10m12 0a5 5 0 1 1 0 10 5 5 0 1 1 0-10', 'M6 14 13 2l5 12'),
}
// Keep landmarks white so a power room, lab or garage cannot be mistaken
// for a buyable item. Specialize only names that describe the landmark.
const landmark = (fill, line = '') => mark('circle', white, fill, line)
const landmarks = {
  forest: landmark('M12 0 4 11h4l-6 8h8v4h4v-4h8l-6-8h4Z'),
  house: landmark('M1 11 12 1l11 10v3l-3-2v10h-6v-7h-4v7H4V12l-3 2Z'),
  water: landmark('', 'M2 7q2-3 5 0t5 0 5 0 5 0M2 13q2-3 5 0t5 0 5 0 5 0M2 19q2-3 5 0t5 0 5 0 5 0'),
  chapel: landmark('M1 21V11l5 3v-4l6-5 6 5v4l5-3v10h-9v-5h-4v5Z', 'M12 1v6M9 3h6'),
  garage: landmark('M2 9h20v10h-2v3h-3v-3H7v3H4v-3H2Zm3 3v3h4v-3Zm10 0v3h4v-3Z', 'M4 10l3-7h10l3 7'),
  stairs: landmark('M1 17h6v-5h5V7h5V2h6v20H1Z'),
  clock: landmark('', 'M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20M12 6v7l4 2'),
  tower: landmark('M5 22 9 8h6l4 14h-5v-5h-4v5ZM4 7l8-6 8 6Z'),
  grave: landmark('M9 1h6v6h6v5h-6v10H9V12H3V7h6Z'),
  rocket: landmark('M3 21 5 14l2-1C6 8 14 2 22 2c0 9-7 15-11 15l-1 3Zm11-13v4h4V8Z'),
  plane: landmark('M10 3q2-5 4 0v5l9 6v3l-9-3v5l3 2v2l-5-1-5 1v-2l3-2v-5l-9 3v-3l9-6Z'),
  harbor: landmark('M1 14 11 10v11H6Zm12-4 10 4-5 7h-5ZM5 10V5h5V1h4v4h5v5l-7-3Z'),
  lab: landmark(flask),
  factory: landmark('M2 2h4l1 10 7-5v5l8-5v15H2Zm3 13v3h3v-3Zm6 0v3h3v-3Zm6 0v3h3v-3Z'),
  gate: landmark('M2 22V7l10-6 10 6v15h-6V11a4 4 0 0 0-8 0v11Z'),
  road: landmark('M1 22 7 2h4l-1 20Zm13 0L13 2h4l6 20Z'),
  books: landmark('M2 5h5v16H2Zm7-3h5v19H9Zm6 4 4-1 4 15-4 1Z'),
  globe: landmark('', 'M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20M12 2q-8 10 0 20 8-10 0-20M2 12h20'),
}
const landmarkNames = [
  [/clock tower/i, 'clock'], [/lighthouse|tower/i, 'tower'], [/rocket|cosmodrome|launch area/i, 'rocket'],
  [/\bplane\b|airfield|airport/i, 'plane'], [/upstairs|stair|upper floor/i, 'stairs'],
  [/garage|truck|bus depot|parking/i, 'garage'], [/ship|dock|boathouse|harbou?r/i, 'harbor'],
  [/backyard|garden|forest|woods/i, 'forest'], [/lake|island|waterfall|canal|beach|waterfront/i, 'water'],
  [/church|chapel|cathedral/i, 'chapel'], [/grave|cemetery|burial|sepulcher|tomb\b/i, 'grave'],
  [/\blab(s|orator(y|ies))?\b|testing/i, 'lab'], [/factory|forge|foundry|workshop|power (room|station)/i, 'factory'],
  [/entrance|gate|tunnel|passage/i, 'gate'], [/house|farm|cabin|lodge|barn/i, 'house'],
  [/road|avenue|street|alley|junction|cul-de-sac|exit 115/i, 'road'],
  [/archive|library|study|book/i, 'books'], [/observatory|stargazer|planetarium/i, 'globe'],
]
const aliases = { area: 'named-area', perk: 'perk-machine', upgrade: 'upgrade-station', ammo: 'ammo-cache' }
const machineNames = Object.keys(machines)
const definitions = { ...artwork, ...machines, ...landmarks }

export function symbolFor(location) {
  const type = locationType(location)
  if (type === 'named-area' || type === 'reference-landmark') {
    const match = landmarkNames.find(([pattern]) => pattern.test(location.label))
    if (match) return match[1]
  }
  if (type === 'perk-machine' || type === 'perk') {
    const name = location.label.toLowerCase().replace(/[^a-z]/g, '')
    const matches = machineNames.filter(key => name.includes(key))
    if (matches.length === 1) return matches[0]
  }
  // The Urzikstan atlas stores these different services under broader types.
  if (type === 'travel') {
    if (location.id.startsWith('exfil-')) return 'exfil'
    if (location.id.startsWith('portals-entry-')) return 'entry-point'
    if (location.id.startsWith('portal')) return 'portal'
    if (location.id.startsWith('spawn-locations')) return 'spawn-area'
  }
  if (type === 'equipment' && location.id.startsWith('gas-station-')) return 'fuel-station'
  return type
}

// No location strings or data attributes are interpolated into the SVG.
export function symbolSvg(key) {
  const id = Object.hasOwn(aliases, key) ? aliases[key] : key
  const { plate, color, fill, line } = Object.hasOwn(definitions, id) ? definitions[id] : artwork.unknown
  const scale = plate === 'gem' ? .83 : plate === 'pin' ? .86 : 1
  const offset = (36 - 24 * scale) / 2
  const top = plate === 'pin' ? offset - 3 : offset
  return `<svg viewBox="0 0 36 36" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <path d="${plates[plate]}" fill="${color}" stroke="#0c1017" stroke-width="2.6" stroke-linejoin="round"/>
    <g transform="translate(${offset} ${top}) scale(${scale})">
      ${fill ? `<path d="${fill}" fill="#0c1017" fill-rule="evenodd"/>` : ''}
      ${line ? `<path d="${line}" stroke="#0c1017" stroke-width="2.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
    </g>
  </svg>`
}
