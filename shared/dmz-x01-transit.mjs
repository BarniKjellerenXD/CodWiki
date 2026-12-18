// Observations registered against 26 landmarks, see docs/dmz-x01-sites.md.
// These are potential starts. The independent H6 observation retains its HUD position.
const starts = [
  ['cargo-west', 'warehouse', 'cargo-bay', 'West Cargo Bay', 'E2', [530, 92],
    'At the northwest edge of the bay. The emergency shaft is just southeast and needs a staff card.', 'cargo-shaft'],
  ['cargo-east', 'warehouse', 'cargo-bay', 'East Cargo Bay', 'F1', [701, 73],
    'Near the north wall above F2. Look southwest inside the bay for the ammo and armor cache.', 'ammo-cargo'],
  ['warehouse-sw', 'warehouse', 'main-warehouse', 'Southwest Main Warehouse', 'E5', [527, 661],
    'On the southwest corner of the hall. The Bounty Station is northeast along the west side of the building.', 'bounty-station'],
  ['admin-south', 'warehouse', 'admin-offices', 'South Admin Offices', 'C5', [150, 622],
    'Start along the southwest office wall near the B/C grid line. The C5 resupply is just northeast.', 'ammo-admin'],
  ['admin-north', 'warehouse', 'admin-offices', 'North Admin Offices', 'B4', [101, 390],
    'On the northwest edge of the offices. The vent room is southeast of this corner in C4.', 'admin-vent-room'],
  ['admin-east', 'warehouse', 'admin-offices', 'East Admin Offices', 'D5', [378, 606],
    'At the southeast edge of the offices, east of the south stairs. Look north for the surveillance room.', 'admin-footage'],
  ['control-east', 'warehouse', 'control-room', 'East Control Room', 'H3', [967, 302],
    'Near the eastern wall above the generators. The floor lift to Pump Station is southwest of here.', 'east-lift-upper'],
  ['tunnel-east', 'warehouse', 'logistics-tunnel', 'East Logistics Tunnel', 'G6', [797, 764],
    'The upper approach sits just south of the southeast stairs. Look toward Motor Pool to the southwest for supplies.', 'ammo-motor'],
  ['motor-south', 'warehouse', 'motor-pool', 'South Motor Pool', 'F8', [702, 992],
    'At the far south end of Motor Pool. Check west for an active exfil before heading into the vehicle hall.', 'motor-pool-lift'],
  ['depot', 'vault', 'supply-depot', 'Supply Depot', 'F2', [602, 167],
    'In a storeroom on the west side of the depot. The blank keycard encoder is southeast of this start.', 'supply-encoder'],
  ['data-east', 'vault', 'data-center', 'East Data Center', 'I4', [1144, 507],
    'Near the eastern end of the server wing. Look southwest in I5 for the encoder along the east wall.', 'data-encoder'],
  ['tunnel-west', 'vault', 'logistics-tunnel', 'West Logistics Tunnel', 'D6', [398, 688],
    'West of the south loop near Medical Wing. The field printer is northeast on the Assembly mezzanine.', 'field-printer'],
  ['medical-south', 'vault', 'medical-wing', 'South Medical Wing', 'D5', [336, 601],
    'On the southern edge of the wing. The south stairs are just west. The card-operated shaft is farther northwest.', 'medical-shaft'],
  ['medical-west', 'vault', 'medical-wing', 'West Medical Wing', 'C5', [159, 526],
    'At the west end by the C4/C5 line. Head east along the wing for the ammo and armor cache.', 'ammo-medical'],
  ['pump-ne', 'vault', 'pump-station', 'Northeast Pump Station', 'H2', [943, 222],
    'Near the northeast corner above the generators. Check the west side of this stretch for the north floor lift.', 'north-lift-lower'],
].map(([id, floor, area, name, grid, at, where, next]) => ({
  id: id + '-arrival', area, name: name + ' start', grid, at, where, next,
  floor,
  kind: 'spawn', precision: 'Reported start area',
  aliases: [name + ' spawn', 'arrival', 'infil', 'starting point', 'deployment'],
  sources: ['x01-map', 'x01-starts', 'x01-entry'],
}))

// Keep a separate destination on each floor so bookmarks and searches resolve
// to the correct landing. Both ends use the same horizontal map coordinates.
const lifts = [
  ['west', 'C4–C5', [285, 535], 'admin-offices', 'Admin Offices', 'medical-wing', 'Medical Wing',
    'Near the C4/C5 line between the two staircases. The emergency shaft is a separate, keyed exit on the lower floor.'],
  ['north', 'G2', [882, 223], 'control-room', 'Control Room', 'pump-station', 'Pump Station',
    'Look on the north side, near the G2/H2 line. This is the northern of the two lifts by the generators.'],
  ['east', 'H3', [918, 319], 'control-room', 'Control Room', 'pump-station', 'Pump Station',
    'On the east side near the entrance to Power Generators. The lower resupply is just west of the lift.'],
].flatMap(([id, grid, at, upper, upperName, lower, lowerName, hint]) =>
  [true, false].map(up => ({
    id: id + '-lift-' + (up ? 'upper' : 'lower'), area: up ? upper : lower, grid, at,
    floor: up ? 'warehouse' : 'vault', kind: 'lift', precision: 'Reported floor connection',
    name: (up ? upperName : lowerName) + ' · ' + id + ' lift',
    where: (up ? 'Down to ' + lowerName : 'Up to ' + upperName) + '. ' + hint,
    next: id + '-lift-' + (up ? 'lower' : 'upper'),
    aliases: ['switch floor', 'floor change', 'elevator', 'ascender', 'transfer', upperName, lowerName],
    sources: ['x01-map', 'floor-icons'],
  })))

export const x01Transit = [...starts, ...lifts]
