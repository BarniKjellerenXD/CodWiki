// Item cards and container observations are separate from recipes. A printer
// unlock is not a pickup location for the finished equipment.
import { itemLevels } from './dmz-item-levels.mjs'
import { centralItems, codmunityItems, containerSurvey } from './dmz-reference.mjs'

const equipment = {
  'sedative-inhaler': 'Hide from thermal sights, marking and standard radar for 60 seconds. Advanced UAV support can still detect you.',
  'smoke-grenade': 'Obscure a crossing or a revive. Thermal optics can still see through ordinary smoke.',
  'concussion-grenade': 'Slow movement and aiming before pushing a room.',
  'snapshot-grenade': 'Reveal nearby enemies through cover for a short time.',
  'shock-stick': 'Stick to a surface to shock nearby enemies and disrupt electronics.',
  'frag-grenade': 'A timed explosive that can bounce around cover.',
  'throwing-knife': 'A quiet thrown blade. Retrieve it after the throw.',
  'sticky-grenade': 'Sticks to the first surface hit before detonating.',
  'molotov-cocktail': 'Leaves a burning patch to block a doorway or escape route.',
  thermite: 'Sticks and burns through a target over time.',
  'ammo-box': 'Deploy a supply box for the squad to refill ammunition.',
  'spotter-scope': 'Scout and mark distant targets without a sniper scope.',
  'inflatable-decoy': 'Deploy a fake Operator to draw attention away from your position.',
  'revive-pistol': 'Fire at a downed teammate to revive them from cover.',
  'crossfire-fire-support': 'Mark two attack lines for airstrikes coming from opposite directions.',
  'vault-edition-deployment-kit': 'Open at the FOB for deployment supplies, including weapon insurance and an Operator Rescue Beacon.',
  'disposable-parachute': 'Survive one jump. Bring another before your next high drop.',
  'recon-drone': 'Pilot a camera drone to scout and mark targets for your team.',
  flash: 'Disorient enemies with a burst of light and sound.',
  stim: 'Recover health quickly and refresh Tactical Sprint.',
  ddos: 'Temporarily disrupt nearby electronics and sensors.',
  'decoy-grenade': 'Create fake combat noise to misdirect other players.',
  'zip-gun': 'A quick, single-shot backup for close range. Armor can absorb the hit.',
  'drill-charge': 'Attack the other side of a wall with a delayed explosive.',
  claymore: 'Cover an entrance with a directional explosive trap.',
  c4: 'Place the charge and trigger it remotely.',
  'tempered-armor-vest': 'Enhanced plates let you restore armor with fewer inserts.',
  '3-plate-helmet-armor-vest': 'Holds three plates and reduces headshot damage.',
  'large-secure-backpack': 'Carry a weapon and keep four items safe in secure slots.',

  '3-plate-ballistic-gel-vest': 'Holds three plates and regenerates armor over time.',
  'medium-scavenger-backpack': 'Carry extra resources and protect two items in secure slots.',
  'medium-weapon-backpack': 'Carry a spare weapon and protect one item in a secure slot.',
  'small-secure-backpack': 'Protect three items in secure slots even on a failed extraction.',
  'secure-scavenger-backpack': 'Carry extra resources and protect four items in secure slots.',
  'screamer-mine': 'Warns of a nearby enemy with an alarm and a flash.',
  'heartbeat-sensor': 'Scan for nearby targets before entering a building.',
  'proximity-mine': 'Triggers when an enemy approaches. Watch entrances and vehicle routes.',
  'trip-wire': 'Throw it across a doorway to set a wire-triggered explosive trap.',
  'portable-radar': 'Set down a local scanner to watch for movement.',
  'razor-wire-trap': 'Slow and damage enemies crossing a narrow passage.',
  rebreather: 'Take extra breaths underwater for flooded passages and longer dives.',
  'riot-shield': 'Block incoming fire from the direction you face.',
  'seeker-drone': 'Release a drone that searches for nearby enemies and marks them.',
  'smoke-wall': 'Launch a rocket that lays a line of smoke for a covered crossing.',
  'sam-airburst-turret': 'Place a portable air defense turret to intercept aerial threats.',
  'trophy-system': 'Intercept nearby incoming projectiles to protect a position.',
  'fulton-drop-marker': 'Mark a spot for Fulton extraction. Bank XII also needs three markers.',
  'bombing-run': 'Designate a path for an aerial bombing run.',
  'advanced-uav': 'Reveal enemy Operators, even with Thermal Padding. UAV calls are disabled in X01.',
  'artillery-beacon': 'Mark an area for an artillery barrage.',
  'impact-warhead': 'Call a heavy strike on the marked target. Useful against the battle tank.',
  'railgun-sentry': 'Deploy an automated electromagnetic sentry or carry it and aim manually.',
  'weak-night-vision-goggles': 'See in dark rooms with a lower-grade night vision image.',
  'elite-night-vision-goggles': 'Use enhanced night vision in unpowered facilities.',
  'consumable-box': 'Deploy and interact for buffs such as a Sedative Inhaler and Smelling Salts.',
  'medical-box': 'Deploy to refill healing supplies such as a Medkit and Pain Killers.',
  'hazmat-box': 'Deploy for radiation protection such as a mask and Radiation Blockers.',
  'utility-box': 'Deploy the box and interact with it for utility supplies.',
  'survivor-box': 'Deploy for survival supplies such as a Self-Revive Kit and Pain Killers.',
  'small-backpack': 'Starter inventory space with no secure slots.',
  'medium-backpack': 'One secure slot protects an item if extraction fails.',
  '2-plate-helmet-armor-vest': 'Two plates plus headshot protection.',
  'uav-fire-support': 'Reveal nearby Operators on the Tac-Map. UAV calls are disabled in X01.',
  'bomb-glider': 'Scout from above and guide an explosive payload toward a target.',
  'door-breacher-charge': 'Bypass one compatible lock. Save five if you are working toward Bank XIII.',
}

const extras = []
function add(id, name, kind, get, use, pin, extrasForItem = {}) {
  const spots = pin ? [pin.startsWith('x01:') ? { map: {
    label: pin.slice(4).replaceAll('-', ' '), href: '/dmz/x01?area=' + pin.slice(4) + '#areas', action: 'Show X01 area',
  } } : { pin }] : []
  extras.push({ id, name, kind, get, use, spots, sources: ['central-items'], ...extrasForItem })
}

for (const [id, name, use, get, pin] of [
  ['ballistic-flight-logs', 'Ballistic Flight Logs', 'Save five for Bank IV.', 'Try the safes in Compound Echo or at Cheonwang Peak Array.', 'compound-echo'],
  ['degraded-execution-footage', 'Degraded Execution Footage', 'Keep ten for Bank V and five for MIA Recovery II.', 'Search safes at Compound Echo and Cheonwang Peak Array.', 'compound-echo'],
  ['encrypted-archive', 'Encrypted Archive', 'Bank VI needs ten alongside Nuclear Program Files.', 'Try safes at Cheonwang Peak Array or Compound Echo, then gaming computers.', 'cheonwang-peak-array'],
  ['nuclear-program-files', 'Nuclear Program Files', 'Keep ten for Bank VI and five for MIA Recovery II.', 'Check safes at Wolves Stadium and Cheonwang Peak Array.', 'wolves-stadium'],
  ['cipher-code-ledger', 'Cipher Code Ledger', 'Bank VIII needs ten alongside Foreign Intelligence Targets.', 'Try Compound Echo safes first, then check Wolves Stadium.', 'compound-echo'],
  ['foreign-intelligence-targets', 'Foreign Intelligence Targets', 'Keep ten for Bank VIII and five for MIA Recovery III.', 'Check gaming computers in the X01 Deep Vault, or server blades at Netshin Tech Complex on Hajin.', 'x01:deep-vault'],
  ['sanctioned-assassination-list', 'Sanctioned Assassination List', 'Save ten for Bank IX and five for MIA Recovery IV.', 'Search military lockers in Deadtown or try safes at Chang-san Air Base. Finds are scarce.', 'chang-san-air-base'],
]) add(id, name, 'Valuable', get, use, pin, { sources: ['upgrade-table', 'central-container-survey'] })

const vehicle = 'Repair the radar truck with a Car Battery, Spark Plugs, an Alternator and a Vehicle Water Pump.'
for (const [id, name] of [['car-battery', 'Car Battery'], ['spark-plug', 'Spark Plugs'], ['alternator', 'Alternator'], ['vehicle-water-pump', 'Vehicle Water Pump']]) {
  add(id, name, 'Repair part', 'Search loose shelves inside gas station shops and back rooms. Also check the radar truck.',
    id === 'car-battery' ? 'Power the fuse box of a Hanex bank branch. ' + vehicle : vehicle,
    null, { spots: [{ layer: 'gas', where: 'Gas stations' }] })
}
for (const [id, name, get] of [
  ['tank-battery', 'Tank Battery', 'Check the hangar storage room at Chang-san Air Base.'],
  ['tank-plugs', 'Tank Plugs', 'At Chang-san Air Base, check garage workbenches and locker room floors.'],
  ['tank-water-pump', 'Tank Water Pump', 'No confirmed pickup. The air base marker shows the tank you repair.'],
  ['tank-alternator', 'Tank Alternator', 'Check workbenches in the dark bunker tunnels near Chang-san Air Base.'],
]) add(id, name, 'Repair part', get, 'Repair the tank at the Tank Depot with its battery, plugs, water pump and alternator.', 'chang-san-air-base')

for (const [id, name, get, pin] of [
  ['dud-mortar-round', 'Dud Mortar Round', 'G8, southwest of Hajin River Heights. Search debris beneath the bridge by a concrete pillar.', 'hajin-river-heights'],
  ['reeds-helmet', 'Reed’s Helmet', 'I7, beach southwest of Songdo Pier. Check the sand beneath the overturned armored vehicle.', 'songdo-pier'],
  ['rexs-goggles', 'Rex’s Goggles', 'B6, between Deadtown and the air base. Check the rocks by the body on the riverbank.', 'deadtown'],
  ['north-korean-bayonet', 'North Korean Bayonet', 'G5, in the woods east of the hospital. Search sandbags along the trench.', 'area-south-korean-border-zone'],
  ['ju-kwons-glasses', 'Ju-Kwon’s Glasses', 'G7, southeast of Wolves Stadium. Search rubble in front of the shops.', 'wolves-stadium'],
]) add(id, name, 'Valuable', get, 'Hajin collectible. No known base upgrade requirement.', pin)

for (const [id, name, get, area] of [
  ['r-18-grade-3-bio-toxin', 'R-18 Grade 3 Bio-Toxin', 'Search the Deep Vault or the flooded barracks under the Supply Depot.', 'deep-vault'],
  ['gilded-guardian-of-allegiance', 'Gilded Guardian of Allegiance', 'One reported find in a Medical Wing cash register.', 'medical-wing'],
  ['gilded-medal-of-absolute-loyalty', 'Gilded Medal of Absolute Loyalty', 'Check shelves, cabinets and safes in locked rooms.'],
  ['weapons-grade-isotope', 'Weapons Grade Isotope', 'Search rooms that need a keycard. The published finds were behind locks.'],
  ['animal-trial-records-r-4', 'Animal Trial Records R-4', 'Search safes, weapons lockers and open shelving.'],
  ['human-trial-records-r-18', 'Human Trial Records R-18', 'Check desks, shelves, safes and basic weapons lockers.'],
  ['ceramic-pup-of-loyalty', 'Ceramic Pup of Loyalty', 'Look in safes and on benches or cabinets in hidden and locked rooms.'],
  ['r-4-bio-compound', 'R-4 Bio-Compound', 'Check counters, refrigerators, safes and weapons lockers.'],
  ['medal-of-unquestioning-service', 'Medal of Unquestioning Service', 'Check filing cabinets, safes and weapons lockers in hidden or locked rooms.'],
  ['gilded-maritime-relic', 'Gilded Maritime Relic', 'Search desks, shelves and safes.'],
]) add(id, name, 'Valuable', 'X01 · ' + get, id === 'gilded-maritime-relic'
  ? 'Check Grigori’s X01 Resupply trades before selling. Rewards have rotated.'
  : 'Extract and sell at the FOB. No known base upgrade or permanent recipe needs this.', area && 'x01:' + area)

add('3-5-plate-armor-vest', '3.5-Plate Armor Vest', 'Plate carrier', 'Print in X01 or check the shelves in the flooded Supply Depot barracks.', 'Provides three and a half plates of protection.', 'x01:supply-depot')
add('large-weapon-backpack', 'Large Weapon Backpack', 'Backpack', 'Previously offered in X01 Resupply. Check current stock before collecting trade materials.', '18 regular slots and two secure slots. Only one extra weapon slot worked in a reported test.')
add('sere-kit', 'SERE Kit', 'Kit', 'Complete Hajin Orders page 18.', 'Contains a Medkit, Self-Revive, Weapon Insurance Contract and Operator Rescue Beacon.')
add('secure-restock-kit', 'Secure Restock Kit', 'Kit', 'Season 1 Battle Pass tier 78 or the Wager Match reward.', 'Open for two each of Medium Secure Backpacks, Armor Boxes and Ammo Boxes.')
add('seasonal-contraband', 'Seasonal Contraband', 'Event item', 'During the December event, check containers on Hajin and X01.', 'Check the Special printer tab before selling. Two buy a Self-Revive, three a Revive Pistol and eight a Parachute.')
add('reactive-armor-fragment', 'Reactive Armor Fragment', 'Event item', 'Check a destroyed Battle Tank during the Battle Tank Threat Briefing.', 'Extract ten for the Advanced SERE Kit when the briefing is active. The November run ended.', null, { sources: ['central-events'] })
add('agentic-targeting-core', 'Agentic Targeting Core', 'Event item', 'Deathstalker wreckage during the Dec 3–15 event. The event has ended.', 'Ten cores counted toward the Advanced SERE Kit event reward.', null, { sources: ['central-events'] })
add('weapon-insurance-contract', 'Weapon Insurance Contract', 'Kit', 'Check Orders rewards and SERE Kits.', 'Protect carried weapons against loss when extraction fails.')
add('ammo-pack', 'Ammo Pack', 'Supply', 'Loot defeated AI or check supply containers.', 'Replenish ammunition. Ammo Scavenger increases the amount collected.')

function reference(id, name, kind, get, use, intel) {
  add(id, name, kind, get, use, null, { intel, sources: ['codmunity-items', 'callofduty-call-of-duty-modern-warfare'] })
}
reference('tourniquet', 'Tourniquet', 'Consumable', 'Available when downed without a Self-Revive.', 'Get back up wounded. Use a Medkit or Bandage to recover.', 'health-and-the-tourniquet')
reference('steel-dog-tag', 'Steel Dog Tag', 'Dog tag', 'Start a fresh Operator at Steel.', 'Exfil with XP to level the tag and gain trait points.', 'dog-tag-levels')
reference('survival-kit', 'Survival Kit', 'Kit', 'Check level and Order rewards at the FOB.', 'Open at the FOB for the supplies listed on the kit.')
reference('dog-tag-case', 'Dog Tag Case', 'FOB station', 'Unlock the station at DMZ level 20.', 'Store extracted tags here. Upgrade it to expand capacity.', 'dog-tag-case-station')
reference('radiation-gear', 'Radiation Gear', 'Gear', 'Search fire stations and chemical cabinets.', 'Take protection and a gas mask before entering the reactor.', 'radiation-gear')
reference('hazmat-suit', 'Hazmat Suit', 'Gear', 'Listed as radiation gear. No fixed pickup is documented.', 'Use for radiation protection. Carry a gas mask as well.', 'radiation-gear')
for (const [id, name] of [['scavengers','The Scavenger'], ['bales','Bale'], ['rozes','Roze'], ['goranis','Gorani']]) {
  reference(id + '-dog-tag', name + '’s Dog Tag', 'Dog tag', 'Defeat ' + name + ' and check the dropped loot.', 'Extract the Lieutenant’s tag for Boss Board progression.', 'lieutenant-dog-tags')
}
for (const weapon of ['', 'APOC-338', 'Patriot XMR', 'RPG-8', 'Cronen Squall', 'Mojave', 'PILA']) {
  reference('weapon-manual' + (weapon ? '-' + weapon.toLowerCase().replace(' ', '-') : ''), (weapon ? weapon + ' ' : '') + 'Weapon Manual',
    'Weapon manual', 'Check weapons lockers and processed Irradiated Containers. The weapon varies.', 'Extract for Gunsmith progression on the matching weapon.', 'weapon-manuals')
}
export const extraLoot = extras

const pickupNotes = {
  'irradiated-container': 'Check yellow chemical cabinets in clinics and fire station storage, or search the reactor grounds.',
  'disposable-parachute': 'Search fire stations or print one from DMZ level 55.',
  'nylon-laminate': 'Try military storage areas and high-end residences. Print it from Nylon Cloth.',
}

const label = word => word[0].toUpperCase() + word.slice(1)
export function enrichLoot(item) {
  const ref = codmunityItems[item.id]
  const card = centralItems[item.id]
  const survey = containerSurvey[item.id]
  const rarity = card?.rarity || item.rarity || (ref?.rarity && label(ref.rarity))
  const unlocks = itemLevels[item.id] || []
  const sources = [...item.sources]
  if (ref) sources.push('codmunity-items')
  if (card || equipment[item.id]) sources.push('central-items')
  if (survey) sources.push('central-container-survey')
  if (['sedative-inhaler', 'uav-fire-support', 'advanced-uav'].includes(item.id)) sources.push('mw4-season-1-patch-notes')
  if (item.id === 'irradiated-container') sources.push('reddit-clinics-banks')
  return {
    ...item,
    use: equipment[item.id] || item.use,
    get: pickupNotes[item.id] || item.get,
    rarity, unlocks,
    otherRarity: ref?.rarity && label(ref.rarity) !== rarity ? label(ref.rarity) : undefined,
    sell: card?.sell ?? (['gold-bar', 'gold-skull'].includes(item.id) ? 25000 : undefined),
    category: ref?.category || item.detailType || item.kind,
    survey,
    search: [...(item.search || []), ...unlocks.map(row => 'DMZ level ' + row.level + ' ' + row.kind)],
    locations: [...(item.locations || []), ...(survey?.containers || []), ...(survey?.places || [])],
    sources: [...new Set(sources)],
  }
}
