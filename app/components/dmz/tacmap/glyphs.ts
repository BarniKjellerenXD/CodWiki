// 24-unit symbols shared by the maps, filter controls, lists and site cards.
export const GLYPHS: Record<string, string> = {
  poi: 'M12 3l9 9l-9 9l-9-9z',
  fortress: 'M4 21V7h3v3h3V7h4v3h3V7h3v14zM10 21v-5h4v5',
  area: 'M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  compound: 'M5 5h14v14H5zM9 9h6v6H9z',
  bank: 'M4 9l8-5 8 5H4m0 11h16M6 17v-5m6 5v-5m6 5v-5',
  police: 'M12 3l7 3v5c0 4.5-3 8-7 10c-4-2-7-5.5-7-10V6z',
  clinic: 'M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z',
  fire: 'M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.2 1-3.8 2.2-4.8c0 2 .8 3.3 2 3.8c-.4-3.4.3-6 .8-9z',
  gas: 'M5 21V5a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v16M3.5 21h12M5 10h9M14 9l3 3v5.5a1.5 1.5 0 0 0 3 0V9l-3-3',
  'marine-gas': 'M12 8v13M8 12h8M5 15a7 7 0 0 0 14 0M10 5a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
  uav: 'M12 11v10M9 21l3-10l3 10M8.5 7.5a5 5 0 0 1 7 0M5.5 4.5a9 9 0 0 1 13 0',
  'lt-tower': 'M8 21l2-11h4l2 11M7 10h10M9 10V6h6v4M12 3v3M9.5 16h5',
  'key-room': 'M3.5 15.5a4 4 0 1 0 8 0a4 4 0 1 0-8 0M10.5 12.5L20 3M16 7l3 3M13.5 9.5l2 2',
  'mission-exit': 'M11 3H3v18h8M7 12l4 4 8-9',
  station: 'M7 4h10a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM5 11h14M8 21l2-4M16 21l-2-4',
  landmark: 'M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11zM10 10a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
  route: 'M5 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0M15 4a2 2 0 1 0 4 0a2 2 0 1 0-4 0M9 18h6.5a3.5 3.5 0 0 0 0-7h-7a3.5 3.5 0 0 1 0-7H15',
  mission: 'M9 4h6v3H9zM7 5.5H6V21h12V5.5h-1M9 13l2 2l4-4',
  'supply-drop': 'M4 10a8 8 0 0 1 16 0M4 10l8 5l8-5M12 15v2M8 17h8v4H8z',
  x01: 'M3 3v18h18V3M12 2v13m-5-5 5 5 5-5',
  op: 'M12 3l2.6 5.6l6.1.7l-4.5 4.2l1.2 6l-5.4-3l-5.4 3l1.2-6L3.3 9.3l6.1-.7z',
  ammo: 'M4 17V8l2-4 2 4v9H4zm6 0V6l2-4 2 4v11h-4zm6 0V8l2-4 2 4v9h-4zM4 21h4m2 0h4m2 0h4',
  boss: 'M7 17c-3-1-4-3-4-6a9 9 0 0 1 18 0c0 3-1 5-4 6v4H7zM7 10l3 2m7-2-3 2M12 18v3',
  exfil: 'M10 3H4v18h6m-1-9h12m-5-5 5 5-5 5',
  infil: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  deploy: 'M5 21V4l5-1 5 2 5-1v10l-5 1-5-2-5 1',
  loot: 'M2 8l10-5 10 5v10l-10 4-10-4zM2 8l10 5 10-5M12 13v9M7 6l10 5',
  sam: 'M7 12c3-6 9-9 14-9 0 5-3 11-9 14l-5-5zm0 0H3l4-5 5-1m0 11v4l5-4 1-5M7 17l-4 4',
  bounty: 'M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M12 1v6m0 10v6M1 12h6m10 0h6M12 12h.01',
  lift: 'M7 20V4m-4 5 4-5 4 5m6-5v16m-4-5 4 5 4-5',
  stairs: 'M2 20h6v-5h5v-5h5V5h4M3 10l7-7m-6 0h6v6',
  encoder: 'M2 5h20v14H2zM3 10h18M6 15h4m7 0h1',
  printer: 'M6 8V2h12v6M6 17H2V8h20v9h-4M6 14h12v8H6zM17 11h1',
  overview: 'M2 5l7-2 6 2 7-2v16l-7 2-6-2-7 2zM9 3v16m6-14v16',
  // Individual landmarks on Hajin.
  prison: 'M3 5h18M3 19h18M6 3v18M12 3v18M18 3v18',
  airfield: 'M12 2v20M2 15v-2l10-6 10 6v2l-10-3zM8 21l4-3 4 3',
  ruins: 'M3 21h18M4 21V7l4 4 3-7v17m1-7 5-5 3 2v10m-13-6v1m9-2v2',
  farm: 'M12 22V6m0 6Q4 12 4 5q7 0 8 7m0 6Q4 18 4 11m8 1q8 0 8-7-7 0-8 7m0 6q8 0 8-7M12 3v2',
  village: 'M2 11l10-9 10 9M5 9v12h14V9M10 21v-7h4v7',
  hospital: 'M6 4v16M18 4v16M6 12h12',
  wharf: 'M3 11l9-3 9 3-3 7H6zM7 9V4h10v5M12 8v9M4 21h16',
  reactor: 'M12 12h.01M2 11A10 10 0 0 1 7 3l3 5-2 3zm14 0-2-3 3-5a10 10 0 0 1 5 8zm-6 5h4l3 5H7z',
  mall: 'M4 8h16l1 13H3zM8 11V6a4 4 0 0 1 8 0v5',
  array: 'M3 6l15 15C8 22 2 16 3 6zM10 13l6-6m-1-4q6 0 6 6M3 21l4-4',
  towers: 'M3 21V9h6V3h7v10h5v8zM9 10v11m7-8v8M12 7h1m-1 4h1',
  stadium: 'M2 9C2 2 22 2 22 9S2 16 2 9zm0 0 2 8c2 4 14 4 16 0l2-8',
  river: 'M2 8q5-5 10 0t10 0M2 14q5-5 10 0t10 0M2 20q5-5 10 0t10 0',
  // Not layers: intel and the key tracker's held mark.
  intel: 'M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7',
  held: 'M5 12l4 4l10-10',
}

// Shape and pictogram both carry meaning. Never rely on hue or font glyphs.
const plates = {
  round: 'M16 1.5a14.5 14.5 0 1 1 0 29 14.5 14.5 0 1 1 0-29',
  square: 'M6 2h20q4 0 4 4v20q0 4-4 4H6q-4 0-4-4V6q0-4 4-4Z',
  cut: 'M7 2h18l5 5v18l-5 5H7l-5-5V7Z',
  danger: 'M10 1.5h12l8.5 8.5v12L22 30.5H10L1.5 22V10Z',
  shield: 'M16 1l14 5v9q0 10-14 16Q2 25 2 15V6Z',
  hex: 'M16 1l14 7v16l-14 7-14-7V8Z',
  flat: 'M5 4h22q4 0 4 4v16q0 4-4 4H5q-4 0-4-4V8q0-4 4-4Z',
  pointer: 'M2 4h19l10 12-10 12H2Z',
}
const aliases: Record<string, string> = {
  keys: 'key-room', door: 'key-room', spawn: 'deploy', exit: 'exfil', encounter: 'boss', objective: 'mission',
}
const places: Record<string, string> = {
  '14th-political-prison': 'prison', 'chang-san-air-base': 'airfield', deadtown: 'ruins', 'imjin-farmland': 'farm',
  'cheongun-village': 'village', 'haneul-nuclear-reactor': 'reactor', 'mirae-general-hospital': 'hospital', 'nurigo-mall': 'mall',
  'cheonwang-peak-array': 'array', 'the-grid': 'towers', 'songdo-wharf': 'wharf', 'wolves-stadium': 'stadium',
  'hajin-river-heights': 'river',
}
const backgrounds: Record<string, keyof typeof plates> = {
  fortress: 'cut', area: 'hex', compound: 'square', police: 'shield', bank: 'flat', clinic: 'square',
  gas: 'square', ammo: 'cut', 'lt-tower': 'hex', boss: 'danger', exfil: 'pointer', 'mission-exit': 'pointer',
  loot: 'hex', sam: 'shield', bounty: 'round', mission: 'square', op: 'hex', x01: 'cut', station: 'flat', infil: 'flat',
  'supply-drop': 'shield', lift: 'square', stairs: 'cut', encoder: 'flat', printer: 'square', overview: 'flat',
}
const colors: Record<string, string> = {
  poi: '#f4f8ff', fortress: '#ffbc86', area: '#b7cfde', compound: '#d6d999',
  bank: '#6fe5b4', police: '#8cbcff', clinic: '#8eed95', fire: '#ff936b', gas: '#ffdd81',
  'marine-gas': '#99e7ff', ammo: '#c4ed75', uav: '#a2e4ff', 'lt-tower': '#ffc195',
  'key-room': '#ffbf45', boss: '#ff7769', deploy: '#68c0ff', infil: '#f6e093', exfil: '#50f0c2', sam: '#ff9c54',
  'mission-exit': '#7bebd6', bounty: '#ff99c8', station: '#a3c5ff', landmark: '#e4eafa',
  loot: '#c8a1ff', route: '#ff7ac6', mission: '#fff0a9', op: '#ffb382', 'supply-drop': '#e4a3ff', x01: '#91e3ff',
  lift: '#94aaff', stairs: '#9adae9', encoder: '#e7a4f6', printer: '#ffa479', overview: '#edf1f8', held: '#71e2b3',
}
export const layerColor = (id: string) => colors[aliases[id] || id] || '#ffca6e'

// Filled details stay legible even at the smallest scale.
const silhouettes: Record<string, string> = {
  'key-room': 'M9.2 9.2a6.2 6.2 0 1 0 5.6 5.6l3-3 2.4 2.4 2-2-2.4-2.4 1.4-1.4 2.4 2.4 2-2-2.4-2.4 1.4-1.4-3-3-9 9zM5.6 16a2.4 2.4 0 1 1 4.8 0 2.4 2.4 0 1 1-4.8 0',
  boss: 'M12 1C.6 1-1 14 5 17v4h3v-3h2v4h4v-4h2v3h3v-4C25 14 23.4 1 12 1zM5 9l6 2q0 4-4 4-3-1-2-6m14 0-6 2q0 4 4 4 3-1 2-6',
  ammo: 'M2 18V6l2.5-4L7 6v12zm7.5 0V5l2.5-4 2.5 4v13zM17 18V6l2.5-4L22 6v12zM2 20h5v3H2zm7.5 0h5v3h-5zm7.5 0h5v3h-5z',
  deploy: 'M3 23V3c8-6 12 4 19-1v13c-6 5-11-4-16 0v8z',
  clinic: 'M8 2h8v6h6v8h-6v6H8v-6H2V8h6z',
  airfield: 'M10 4q2-6 4 0l.6 5L23 14v3l-9-3v4l3 2v2l-5-1-5 1v-2l3-2v-4l-9 3v-3l8.4-5z',
  fire: 'M11 1q8 4 6 10l3-4q6 15-8 16C3 23 0 13 6 7l2 5q4-4 3-11M12 13q-6 8 0 8t0-8',
}

export function markerSpec(id: string, place?: string) {
  const key = aliases[id] || id
  const glyph = key === 'poi' && place ? places[place] || 'poi' : key
  const fill = silhouettes[glyph]
  return {
    plate: plates[backgrounds[key] || 'round'], color: layerColor(key),
    path: fill || GLYPHS[glyph] || GLYPHS.landmark!, solid: !!fill,
    inset: backgrounds[key] === 'pointer' ? 'translate(3.5 5.5) scale(.87)' : 'translate(5.5 5.5) scale(.875)',
  }
}

// Leaflet builds its markers outside Vue. Only fixed SVG paths and palette
// values enter this markup. Marker titles and all other data use textContent.
export function svg(id: string, place?: string) {
  const { plate, color, path, solid, inset } = markerSpec(id, place)
  return `<svg class="map-badge" width="28" height="28" viewBox="0 0 32 32" aria-hidden="true"><path d="${plate}" style="fill:${color};stroke:#0b1017;stroke-width:2.2;stroke-linejoin:round"/><path d="${path}" transform="${inset}" fill-rule="evenodd" style="fill:${solid ? '#10151d' : 'none'};stroke:${solid ? 'none' : '#10151d'};stroke-width:2.8;stroke-linejoin:round;stroke-linecap:round"/></svg>`
}
