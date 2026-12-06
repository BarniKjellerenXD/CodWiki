// Additional Printer cards. The original recipe IDs and their loot reports live
// in dmz-intel-data.mjs. Keep field and FOB cards distinct when both exist.
const menuCapture = 'codcentral-mw4-dmz-3d-printer-recipes'
const progression = 'callofduty-call-of-duty-modern-warfare-5'
const fieldRun = 'italianochi-x01-printer'
const loot = 'Loot and extract the recipe card'
const uncommon = 'Uncommon Ingredient Printing upgrade'
const epic = 'Epic Ingredient Printing upgrade'
const inX01 = 'Use the field Printer in Production Assembly'

export const printerRecipeSources = {
  'italianochi-x01-printer': { label: 'ItalianoChi: all nine X01 recipes from an in-game raid', url: 'https://www.youtube.com/watch?v=0Ukr60kJxPk', type: 'video', date: '2026-11-07' },
  'codcentral-mw4-dmz-ingredient-locations': { label: 'COD Central: ingredient locations and in-game printing upgrade screens', url: 'https://codcentral.net/blog/mw4-dmz-ingredient-locations/', type: 'guide', date: '2026-11-23' },
  'central-fob-radiation-blockers': { label: 'COD Central: Radiation Blockers recipe screenshot', url: 'https://codcentral.net/mw4-dmz/items/radiation-blockers/', type: 'guide', date: '2026-11-25' },
  'central-fob-keycard': { label: 'COD Central: FOB Staff Emergency Exfil Keycard recipe and X01 menu screenshots', url: 'https://codcentral.net/mw4-dmz/items/staff-emergency-exfil-keycard/', type: 'guide', date: '2026-11-25' },
  'codex-fob-keycard': { label: 'DMZ Codex: FOB Staff Emergency Exfil Keycard recipe recheck', url: 'https://dmzcodex.com/recipes/fob-staff-emergency-exfil-keycard/', type: 'guide', date: '2026-12-02' },
  'central-fob-survivor-box': { label: 'COD Central: Survivor Box recipe screenshot', url: 'https://codcentral.net/mw4-dmz/items/survivor-box/', type: 'guide', date: '2026-11-25' },
  'central-fob-revive-pistol': { label: 'COD Central: Revive Pistol recipe screenshot', url: 'https://codcentral.net/mw4-dmz/items/revive-pistol/', type: 'guide', date: '2026-12-02' },
  'dmzhub-printer-menu': { label: 'DMZHUB: community 3D Printer recipe catalogue', url: 'https://dmzhub.gg/3d-printer', type: 'guide' },
  'final-exfil-recipe-crosscheck': { label: 'Final Exfil: recipe comparisons with DMZHUB and launch captures', url: 'https://finalexfil.com/wiki/recipe/recipes', type: 'guide', date: '2026-11-24' },
  'dmzmap-printer-crosscheck': { label: 'DMZMap.com: ingredient recipe cross-check', url: 'https://dmzmap.com/3d-printer', type: 'guide', date: '2026-11-25' },
}

function recipe(station, kind, name, materials, unlock, sources, note) {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  return {
    id: `${station === 'x01' ? 'x01-' : ''}${slug}-recipe`,
    category: 'crafting',
    type: 'Crafting',
    name: `${name}${station === 'x01' ? ' (X01)' : ''} recipe`,
    summary: station === 'x01' ? 'Print at the field Printer in Production Assembly using ingredients carried in X01.' : `Print at the FOB. ${unlock}.`,
    details: [['Printer', station === 'x01' ? 'X01 field Printer' : 'FOB'], ['Category', kind], ['Unlock', unlock], ['Materials', materials]],
    note,
    confidence: 'confirmed',
    sources,
    added: '2026-12-06',
  }
}

const levelRows = [
  ['Consumables', 'Sedative Inhaler', 3, '15 Synthetics + 15 Chemicals'],
  ['Tacticals', 'Smoke Grenade', 4, '10 Synthetics + 10 Chemicals'],
  ['Tacticals', 'Concussion Grenade', 4, '10 Synthetics + 10 Chemicals'],
  ['Tacticals', 'Snapshot Grenade', 9, '10 Synthetics + 10 Chemicals'],
  ['Tacticals', 'Spotter Scope', 12, '50 Synthetics + 5 Electronic Sensors'],
  ['Tacticals', 'Shock Stick', 17, '10 Synthetics + 10 Chemicals'],
  ['Lethals', 'Frag Grenade', 7, '10 Chemicals + 10 Metals'],
  ['Lethals', 'Semtex', 23, '10 Chemicals + 10 Metals'],
  ['Lethals', 'Molotov Cocktail', 36, '10 Chemicals + 10 Metals'],
  ['Lethals', 'Thermite', 41, '10 Chemicals + 10 Metals'],
  ['Field Upgrades', 'Ammo Box', 12, '15 Synthetics + 15 Metals'],
  ['Field Upgrades', 'Inflatable Decoy', 52, '15 Synthetics + 15 Electronics'],
  ['Fire Support', 'Care Package', 28, '20 Electronics + 2 Control Unit + 2 Rigid Synthetics'],
  ['Fire Support', 'UAV', 31, '30 Electronics + 2 Structural Alloy + 5 Electronic Sensors'],
]

const worldRows = [
  ['Consumables', 'Smelling Salts', '30 Chemicals + 3 Detonators'],
  ['Plate Carriers', '2-Plate Helmet Armor Vest', '50 Synthetics + 3 Structural Alloy + 10 Reactive Metals'],
  ['Plate Carriers', '3-Plate Ballistic Gel Vest', '2 Experimental Compounds + 4 Stabilized Reagents + 10 Biomaterials'],
  ['Backpacks', 'Medium Scavenger Backpack', '50 Metals + 3 Nylon Cloth + 10 Rigid Synthetics'],
  ['Backpacks', 'Medium Weapon Backpack', '50 Synthetics + 3 High-Tenacity Fibers + 10 Rigid Synthetics'],
  ['Backpacks', 'Small Secure Backpack', '50 Metals + 3 Structural Alloy + 10 Rigid Synthetics'],
  ['Backpacks', 'Secure Scavenger Backpack', '2 Military Composites + 4 Nylon Laminate + 10 Reactive Metals'],
  ['Tacticals', 'Screamer Mine', '10 Synthetics + 10 Chemicals'],
  ['Tacticals', 'Heartbeat Sensor', '25 Synthetics + 25 Chemicals'],
  ['Lethals', 'Proximity Mine', '10 Chemicals + 10 Metals'],
  ['Lethals', 'Trip Wire', '15 Chemicals + 15 Metals'],
  ['Field Upgrades', 'Portable Radar', '15 Synthetics + 15 Electronics'],
  ['Field Upgrades', 'Razor Wire Trap', '15 Electronics + 15 Metals'],
  ['Field Upgrades', 'Rebreather', '15 Synthetics + 15 Chemicals'],
  ['Field Upgrades', 'Riot Shield', '15 Synthetics + 15 Metals'],
  ['Field Upgrades', 'Seeker Drone', '15 Synthetics + 15 Electronics'],
  ['Field Upgrades', 'Smoke Wall', '15 Electronics + 15 Chemicals'],
  ['Field Upgrades', 'SAM Airburst Turret', '30 Metals + 3 Detonators'],
  ['Field Upgrades', 'Trophy System', '15 Electronics + 3 Control Unit'],
  ['Field Upgrades', 'Fulton Drop Marker', '1 Prototype RF Module + 3 Comms Module + 5 Control Unit'],
  ['Fire Support', 'Bombing Run', '30 Chemicals + 2 Nitro Compounds + 5 Control Unit'],
  ['Fire Support', 'Advanced UAV', '2 Comms Module + 3 Nitro Compounds + 5 Electronic Sensors'],
  ['Fire Support', 'Artillery Beacon', '2 Volatile Explosives + 3 Nitro Compounds + 5 Detonators'],
  ['Fire Support', 'Impact Warhead', '2 Turned Components + 3 Nitro Compounds + 5 Detonators'],
  ['Fire Support', 'Railgun Sentry', '2 Power Regulator + 3 Nitro Compounds + 5 Control Unit'],
  ['Fire Support', 'Crossfire', '2 Prototype RF Module + 3 Volatile Explosives + 5 Electronic Sensors'],
  ['Gear', 'Weak Night Vision Goggles', '25 Metals + 5 Control Unit'],
  ['Gear', 'Durable Gas Mask', '30 Chemicals + 1 High-Tenacity Fibers + 5 Biomaterials'],
  ['Gear', 'Elite Night Vision Goggles', '2 Power Regulator + 3 CPU + 5 Electronic Sensors'],
]

const ingredientRows = [
  ['Biomaterials', '20 Synthetics + 20 Chemicals', uncommon],
  ['Control Unit', '20 Electronics + 20 Metals', uncommon],
  ['Detonators', '20 Electronics + 20 Chemicals', uncommon],
  ['Electronic Sensors', '20 Synthetics + 20 Electronics', uncommon],
  ['Reactive Metals', '20 Chemicals + 20 Metals', uncommon],
  ['Rigid Synthetics', '20 Synthetics + 20 Metals', uncommon],
  ['Alloyed Plating', '100 Metals + 3 Structural Alloy', epic],
  ['Ballistic Fabric', '100 Synthetics + 3 High-Tenacity Fibers', epic],
  ['Comms Module', '100 Electronics + 3 CPU', epic],
  ['Nylon Laminate', '100 Synthetics + 3 Nylon Cloth', epic],
  ['Power Regulator', '100 Electronics + 3 Printed Circuit Board', epic],
  ['Stabilized Reagents', '100 Chemicals + 3 Binding Catalyst', epic],
  ['Turned Components', '100 Metals + 3 Stock Rod', epic],
  ['Volatile Explosives', '100 Chemicals + 3 Nitro Compounds', epic],
]

const x01Rows = [
  ['Plate Carriers', '3.5-Plate Armor Vest', '1 Specter Fabric Sample + 2 Power Regulator + 5 Structural Alloy'],
  ['Field Upgrades', 'Survivor Box', '1 SR-16 Bio Agent Sample + 2 Ballistic Fabric + 3 High-Tenacity Fibers'],
  ['Fire Support', 'Argonaut Armor', '1 Specter Fabric Sample + 2 Alloyed Plating + 5 High-Tenacity Fibers'],
  ['Keys', 'Encodable Blank Keycard', '6 Printed Circuit Board + 8 Control Unit'],
  ['Keys', 'Staff Emergency Exfil Keycard', '2 CPU + 4 Printed Circuit Board + 8 Control Unit'],
  ['Ingredients', 'Experimental Compounds', '2 Volatile Explosives + 5 Binding Catalyst'],
  ['Ingredients', 'Military Composites', '2 Nylon Laminate + 5 Nylon Cloth'],
  ['Ingredients', 'Nano-Structured Alloy', '2 Turned Components + 5 Structural Alloy'],
  ['Ingredients', 'Prototype RF Module', '2 Power Regulator + 5 CPU'],
]

export const additionalPrinterRecipes = [
  ...levelRows.map(([kind, name, level, materials]) => recipe('fob', kind, name, materials, `DMZ level ${level}`, [progression, menuCapture])),
  ...worldRows.map(([kind, name, materials]) => recipe('fob', kind, name, materials, loot, [menuCapture, 'final-exfil-recipe-crosscheck'])),
  ...ingredientRows.map(([name, materials, unlock]) => recipe('fob', 'Ingredients', name, materials, unlock, [menuCapture, 'codcentral-mw4-dmz-ingredient-locations', 'dmzmap-printer-crosscheck'])),
  recipe('fob', 'Consumables', 'Radiation Blockers', '30 Chemicals + 3 Biomaterials', loot, ['central-fob-radiation-blockers', 'dmzmap-printer-crosscheck']),
  recipe('fob', 'Field Upgrades', 'Revive Pistol', '2 Power Regulator + 3 Binding Catalyst + 5 Detonators', 'DMZ level 25 on the Printer card', ['central-fob-revive-pistol', progression], 'The published level track omits this recipe at level 25 and shows a single Revive Pistol at level 64.'),
  recipe('fob', 'Field Upgrades', 'Consumable Box', '120 Synthetics + 2 High-Tenacity Fibers + 4 Biomaterials', 'X01 Orders page 2', [menuCapture, 'dmzhub-printer-menu']),
  recipe('fob', 'Field Upgrades', 'Medical Box', '100 Metals + 1 Stabilized Reagents + 4 Binding Catalyst', 'X01 Orders page 2', [menuCapture, 'dmzhub-printer-menu']),
  recipe('fob', 'Field Upgrades', 'Hazmat Box', '120 Synthetics + 1 Alloyed Plating + 4 Nylon Cloth', 'X01 Orders page 3', [menuCapture, 'dmzhub-printer-menu']),
  recipe('fob', 'Field Upgrades', 'Utility Box', '1 Nano-Structured Alloy + 2 Comms Module + 6 Printed Circuit Board', loot, [menuCapture, 'dmzhub-printer-menu']),
  recipe('fob', 'Field Upgrades', 'Survivor Box', '1 SR-16 Bio Agent Sample + 3 Stabilized Reagents + 6 Nitro Compounds', loot, ['central-fob-survivor-box', 'dmzhub-printer-menu']),
  recipe('fob', 'Keys', 'Staff Emergency Exfil Keycard', '80 Electronics + 6 Printed Circuit Board + 10 Control Unit', 'X01 Orders page 4', ['central-fob-keycard', 'codex-fob-keycard']),
  ...x01Rows.map(([kind, name, materials]) => recipe('x01', kind, name, materials, inX01, [fieldRun, menuCapture])),
]
