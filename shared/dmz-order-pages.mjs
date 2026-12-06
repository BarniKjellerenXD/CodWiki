// Later order pages, summarized from in-game reports and cross-checked by map.
export const dmzOrderSources = {
  'dmzhub-hajin-orders': { label: 'DMZHub · Hajin Orders index', url: 'https://dmzhub.gg/orders', type: 'guide' },
  'dmzhub-x01-orders': { label: 'DMZHub · X01 Orders index', url: 'https://dmzhub.gg/orders/x01', type: 'guide' },
  'gamersheroes-orders-report': { label: 'Gamers Heroes · Hajin objectives from play', url: 'https://www.gamersheroes.com/game-guides/modern-warfare-4-mw4-dmz-orders-companion-guide/', type: 'guide' },
  'dmzmap-hajin-order-crosscheck': { label: 'DMZMap.com · Hajin Orders cross-check', url: 'https://dmzmap.com/orders', type: 'guide', date: '2026-11-26' },
  'dmzcodex-x01-orders': { label: 'DMZ Codex · X01 objectives and routes', url: 'https://dmzcodex.com/guides/x01-orders-guide/', type: 'guide', date: '2026-12-02' },
  'gamerfuzion-x01-final-orders': { label: 'GamerFuzion · X01 page 5 solo run', url: 'https://www.gamerfuzion.com/modern-warfare-4-dmz-x01-orders-page-5-wheelson-generator-power-flooded-barracks-keycard-solo/', type: 'guide', date: '2026-11-10' },
  'x01-page-four-gameplay': { label: 'X01 page 4 · Gameplay', url: 'https://www.youtube.com/watch?v=X_n9rRvkhvo', type: 'video', date: '2026-11-06' },
}

const hajinSources = ['codcentral-mw4-dmz-orders', 'dmzhub-hajin-orders', 'gamersheroes-orders-report', 'dmzmap-hajin-order-crosscheck']
const x01Sources = ['codcentral-mw4-dmz-orders', 'dmzhub-x01-orders', 'dmzcodex-x01-orders']
const rescue = 'Operator Rescue Beacon · Weapon Insurance Contract'

function task(id, text, max) {
  return max ? { id, text, max } : { id, text }
}

function order(id, name, summary, tasks, note) {
  return { id, name, summary, tasks, note }
}

function page(chapter, rewards, orders, { map = 'hajin', extraSources = [], rewardNote } = {}) {
  const sources = [...(map === 'x01' ? x01Sources : hajinSources), ...extraSources]
  return {
    chapter,
    reward: `$20,000 · ${rewards}`,
    rewardNote,
    orders: orders.map(entry => ({ ...entry, chapter, map, confidence: 'confirmed', sources })),
  }
}

export const dmzAdditionalOrderPages = [
  page('Page 10', 'Large Backpack · Basic Triage Kit', [
    order('crashed-crate', 'Crashed Crate', 'Recover Lost Supply Drops and finish a Loot Radio Tower Side Op.', [
      task('pg10-lost-drops', 'Retrieve 3 Lost Supply Drops.', 3),
      task('pg10-loot-radio-tower', 'Finish a Loot Radio Tower Side Op.'),
    ]),
    order('surprise-me', 'Surprise Me', 'Run Dynamic Ops, then use Random Mission Deploy for a story completion.', [
      task('pg10-dynamic-ops', 'Finish 5 Dynamic Ops.', 5),
      task('pg10-random-story', 'Finish a Story Mission launched through Random Mission Deploy.'),
    ]),
    order('healer-page-10', 'Healer', 'Use metal supplies to make an Armor Box at the FOB.', [
      task('pg10-reactive-metals', 'Print or extract 3 Reactive Metals.', 3),
      task('pg10-extract-metals', 'Extract a total of 30 Metals.', 30),
      task('pg10-print-armor-box', 'Print an Armor Box.'),
    ]),
  ]),
  page('Page 11', 'Defibrillator · Inflatable Decoy · C4 recipe', [
    order('information-power', 'Information Power', 'Take a paid Lieutenant lead from the Boss Board and bring down a Lieutenant.', [
      task('pg11-buy-lieutenant-intel', 'Buy Lieutenant intel at the FOB Boss Board.'),
      task('pg11-kill-lieutenant', 'Defeat a Lieutenant during a deployment.'),
    ]),
    order('arms-deal', 'Arms Deal', 'Use the FOB Gunsmith for a purchase and a custom build.', [
      task('pg11-buy-gunsmith-gun', 'Purchase a gun from the Gunsmith.'),
      task('pg11-three-attachments', 'Use the Gunsmith to fit at least 3 attachments to a weapon.'),
    ]),
    order('friendly-face', 'Friendly Face', 'Use the social ping wheel in Hajin.', [
      task('pg11-request-truce', 'Choose Request Truce on the ping wheel.'),
    ], 'Use a Contested deployment if the Truce action is unavailable in Neutral.'),
  ]),
  page('The Grid 1/2', '3-Plate Armor Vest recipe · Triage Kit', [
    order('im-over-here', "I'm Over Here", 'Draw the attention of a drone with a decoy, then clear drones of both types.', [
      task('grid-distract-drone', 'Use an Inflatable Decoy to distract a drone.'),
      task('grid-combat-drones', 'Destroy 8 Combat Drones.', 8),
      task('grid-heavy-combat-drones', 'Destroy 3 Heavy Combat Drones.', 3),
    ]),
    order('worth-every-penny', 'Worth Every Penny', 'Purchase a weapon at the Vendor and use Rare gear or better in the field.', [
      task('grid-vendor-weapon', 'Buy a weapon at the FOB Vendor.'),
      task('grid-rare-weapon-kills', 'Defeat 50 enemies with a Rare or higher-rarity weapon.', 50),
    ]),
    order('no-time-the-grid', 'No Time', 'Make a timed Dynamic Op run.', [
      task('grid-dynamic-op-under-eight', 'Finish a Dynamic Op in less than 8 minutes.'),
    ]),
  ]),
  page('The Grid 2/2', `Recon Equipment Kit · ${rescue}`, [
    order('opulent', 'Opulent', 'Chain Side Ops during the same deployment.', [
      task('grid-six-side-ops', 'Complete 6 Side Ops in one deployment.', 6),
    ]),
    order('civil-service', 'Civil Service', 'Go from NuriGO Mall to City Hall and extract with the ledger fragments.', [
      task('grid-enter-mall', 'Enter NuriGO Mall.'),
      task('grid-find-city-hall', 'Locate City Hall near NuriGO Mall.'),
      task('grid-extract-ledger', 'Take the Financial Ledger Fragments from the second floor of City Hall and exfil with them.'),
    ]),
    order('operation-grid-assault', 'Operation Grid Assault', 'Finish the story mission that closes The Grid chapter.', [
      task('grid-assault-story', 'Complete the Operation Grid Assault Story Mission.'),
    ]),
  ]),
  page('Page 14', 'Structural Alloy ×2 · Stock Rod ×2', [
    order('lethal-tools', 'Lethal Tools', 'Print Lethals at the FOB and use that equipment category in Hajin.', [
      task('pg14-print-lethals', 'Print 6 Lethals.', 6),
      task('pg14-lethal-kills', 'Eliminate 13 enemy soldiers using Lethals.', 13),
    ]),
    order('committed', 'Committed', 'Time an extraction after radiation starts to move.', [
      task('pg14-exfil-after-radiation', 'Exfil once the radiation begins spreading.'),
    ]),
    order('nothing-is-secure', 'Nothing Is Secure', 'Open safes and leave a run with a valuable loadout and backpack.', [
      task('pg14-open-safes', 'Open 4 safes.', 4),
      task('pg14-extract-value', 'Exfil with $20,000 in combined backpack and loadout value.'),
    ]),
  ]),
  page('Page 15', 'CPU ×2 · Nylon Cloth ×2 · Inflatable Decoy', [
    order('fire-insurance', 'Fire Insurance', 'Print Thermite for a vehicle challenge.', [
      task('pg15-print-thermite', 'Print 5 Thermite Lethals.', 5),
      task('pg15-stick-vehicles', 'Stick Thermite to 5 enemy-occupied vehicles.', 5),
    ]),
    order('quiet', 'Quiet', 'Loot The Grid without taking damage.', [
      task('pg15-grid-containers', 'Search 10 containers in The Grid without getting hurt.', 10),
    ]),
    order('mechanic', 'Mechanic', 'Restore a Radar Truck and use its enemy marks.', [
      task('pg15-repair-radar-truck', 'Repair a Radar Truck.'),
      task('pg15-radar-enemies', 'Defeat 19 enemies marked by the Radar Truck.', 19),
    ]),
  ]),
  page("Hornet's Nest 1/2", 'Large Backpack recipe · Weapon Restock Kit', [
    order('goliath', 'Goliath', 'Land two types of equipment on the Colossus Commander.', [
      task('hornet-colossus-lethal', 'Hit the Colossus with Thermite or a Drill Charge.'),
      task('hornet-colossus-shock', 'Hit the Colossus with a Shock Stick.'),
    ]),
    order('click-boom', 'Click, Boom', 'Print C4 and complete the two separate C4 combat counters.', [
      task('hornet-print-c4', 'Print 5 C4 Charges.', 5),
      task('hornet-armored-c4-kills', 'Eliminate 12 armored enemies using C4.', 12),
      task('hornet-c4-group-kill', 'Eliminate 5 enemies in a single C4 detonation.'),
    ]),
    order('navigate-with-care', 'Navigate With Care', 'Use the Polaris infil option and recover a convoy item.', [
      task('hornet-pay-polaris', 'Purchase the Polaris Dagor A1 infil option.'),
      task('hornet-clear-convoy', 'Clear a North Korean Convoy.'),
      task('hornet-extract-chemical-components', 'Recover the convoy’s Chemical Components and exfil with them.'),
    ], 'Operation Silent Ledger unlocks the Polaris infil.'),
  ]),
  page("Hornet's Nest 2/2", `Helmeted Armor Kit · ${rescue}`, [
    order('jail-break', 'Jail Break', 'Fight through the prison grounds and the Citadel itself.', [
      task('hornet-soldiers-prison', 'Defeat 15 enemies within the 14th Political Prison.', 15),
      task('hornet-reinforcement-helicopter', 'Destroy a Reinforcement Helicopter.'),
      task('hornet-soldiers-citadel', 'Defeat 10 enemies inside the Citadel.', 10),
    ]),
    order('keep-out', 'Keep Out', 'Collect a Lieutenant Key and recover a weapon from a Lieutenant room.', [
      task('hornet-three-lieutenants', 'Defeat 3 Lieutenants.', 3),
      task('hornet-loot-lieutenant-key', 'Loot a Lieutenant Key.'),
      task('hornet-loot-lieutenant-gun', 'Enter a Lieutenant room and loot the Lieutenant’s gun.'),
    ]),
    order('operation-iron-citadel', 'Operation Iron Citadel', 'Finish the Story Mission at the end of Hornet’s Nest.', [
      task('hornet-iron-citadel-story', 'Complete the Operation Iron Citadel Story Mission.'),
    ]),
  ]),
  page('Page 18', 'Nitro Compounds ×2 · SERE Kit', [
    order('how-bulletproof', 'How Bulletproof?', 'Advance three separate combat counters in Hajin.', [
      task('pg18-enemy-soldiers', 'Defeat 30 enemy soldiers.', 30),
      task('pg18-armored-soldiers', 'Defeat 15 armored soldiers.', 15),
      task('pg18-lieutenants', 'Defeat 5 Lieutenants.', 5),
    ]),
    order('abandoned', 'Abandoned', 'Search below NuriGO Mall for K9 Battery Cores.', [
      task('pg18-enter-mall-underground', 'Enter the underground area beneath NuriGO Mall.'),
      task('pg18-k9-kills', 'Destroy 10 K9s.', 10),
      task('pg18-extract-k9-cores', 'Exfil with 3 Pristine K9 Battery Cores.', 3),
    ]),
    order('locksmith', 'Locksmith', 'Loot keys and use them on locked rooms.', [
      task('pg18-loot-keys', 'Loot 5 keys.', 5),
      task('pg18-unlock-rooms', 'Unlock 3 locked rooms.', 3),
    ]),
  ]),
  page('Page 19', 'Binding Catalyst ×2 · Explosives Equipment Kit', [
    order('avionics', 'Avionics', 'Gather printer materials and make a UAV.', [
      task('pg19-electronic-sensors', 'Print or extract 5 Electronic Sensors.', 5),
      task('pg19-structural-alloy', 'Exfil with a Structural Alloy.'),
      task('pg19-print-uav', 'Print a UAV at the FOB.'),
    ]),
    order('philanthropist', 'Philanthropist', 'Check the weekly story requirement in the FOB Deploy menu.', [
      task('pg19-weekly-random-missions', 'Finish the current weekly Random Mission Deploy challenge.'),
    ], 'Use the current weekly challenge counter to check how many Story Missions you still need.'),
    order('multi-talented', 'Multi-Talented', 'Mix SAM Sites, supply drops, and compound clears.', [
      task('pg19-sam-sites', 'Capture 6 SAM Sites.', 6),
      task('pg19-supply-drops', 'Open 12 Supply Drops.', 12),
      task('pg19-compounds', 'Clear 4 compounds.', 4),
    ]),
  ]),
  page('Page 20', '3-Plate Armor Vest · Bomb Glider', [
    order('ears-everywhere', 'Ears Everywhere', 'Find the broadcaster at Cheonwang Peak Array and collect its logs.', [
      task('pg20-enter-peak-array', 'Enter Cheonwang Peak Array.'),
      task('pg20-hack-broadcast', 'Hack the broadcast system upstairs in the DBN TV Building at Cheonwang Peak Array.'),
      task('pg20-loot-voice-logs', 'Collect the Encrypted Voice Logs from the hacked system.'),
    ]),
    order('the-vault-hajin', 'The Vault', 'Restore power and open a Hanex branch vault at Cheongun Village or Wolves Stadium.', [
      task('pg20-enter-hanex-branch', 'Enter either Hanex branch at Cheongun Village or Wolves Stadium.'),
      task('pg20-bank-power', 'Restore power to the branch’s vault controls.'),
      task('pg20-open-hanex-vault', 'Enter the vault.'),
    ]),
    order('massive-damage', 'Massive Damage', 'Disable the reactive armor on the Hajin Tank Commander before taking it down.', [
      task('pg20-disable-tank-armor', 'Use DDOS on the tank until its reactive armor goes offline.'),
      task('pg20-hit-tank-rocket', 'Hit the tank with a rocket.'),
      task('pg20-destroy-tank', 'Destroy the tank.'),
    ]),
  ]),
  page('Page 21', `Triage Kit · ${rescue}`, [
    order('hard-carry', 'Hard Carry', 'Bring materials back to the FOB 3D Printer for a Large Backpack.', [
      task('pg21-nylon-laminate', 'Print or extract 2 Nylon Laminate.', 2),
      task('pg21-structural-alloy', 'Exfil with 5 Structural Alloy.', 5),
      task('pg21-large-backpack', 'Print a Large Backpack.'),
    ]),
    order('stalking-the-stalker', 'Stalking the Stalker', 'Advance three separate Deathstalker challenges.', [
      task('pg21-deathstalker-sam', 'Use a SAM Site to destroy 3 Deathstalkers.', 3),
      task('pg21-deathstalker-launcher', 'Destroy a Deathstalker with a launcher.'),
      task('pg21-deathstalker-ddos', 'Use DDOS on a Deathstalker.'),
    ]),
    order('operation-fallen-ember', 'Operation Fallen Ember', 'Complete the Operation Fallen Ember Story Mission.', [
      task('pg21-fallen-ember-story', 'Complete Operation Fallen Ember.'),
    ]),
  ]),
  page('Page 22', 'High-Tenacity Fibers ×2 · Trap Equipment Kit', [
    order('drc', 'DRC', 'Open one of the listed DRC Weapon Lockers in Hajin.', [
      task('pg22-drc-locker', 'Loot a DRC Weapon Locker at the Chang-san Air Base Armory, Haneul Nuclear Reactor, or NuriGO Mall Labs.'),
    ]),
    order('unstoppable', 'Unstoppable', 'Hunt both boss types and exfil with Lieutenant Dog Tags.', [
      task('pg22-commanders', 'Defeat 10 Commanders.', 10),
      task('pg22-lieutenants', 'Defeat 15 Lieutenants.', 15),
      task('pg22-lieutenant-tags', 'Exfil with 5 Lieutenant Dog Tags.', 5),
    ]),
    order('astronaut', 'Astronaut', 'Loot in radiation and make three departures on the final white helicopter.', [
      task('pg22-radiation-containers', 'Loot 21 containers inside radiation without taking radiation damage.', 21),
      task('pg22-final-helicopter-exfils', 'Extract 3 times aboard the white final-exfil helicopter.', 3),
    ]),
  ]),
  page('Page 23', 'Printed Circuit Board ×2 · Recon Equipment Kit', [
    order('rule-of-three', 'Rule of Three', 'Collect textile ingredients and print a three-plate carrier.', [
      task('pg23-ballistic-fabric', 'Print or extract 2 Ballistic Fabric.', 2),
      task('pg23-nylon-cloth', 'Exfil with 5 Nylon Cloth.', 5),
      task('pg23-three-plate-carrier', 'Print a three-plate carrier.'),
    ]),
    order('temp-job', 'Temp Job', 'Build up completions across Side Ops.', [
      task('pg23-forty-side-ops', 'Complete 40 Side Ops.', 40),
    ]),
    order('no-time-page-23', 'No Time', 'Finish four Dynamic Ops in the same deployment.', [
      task('pg23-four-dynamic-ops', 'Complete 4 Dynamic Ops in one deployment.', 4),
    ]),
  ]),
  page('Page 24', 'Gold Bar ×2 · Advanced SERE Kit', [
    order('high-quality-loot', 'High Quality Loot', 'Extract with manuals, recipes, and an Ultra weapon.', [
      task('pg24-weapon-manuals', 'Extract 2 Weapon Manuals.', 2),
      task('pg24-recipes', 'Extract 4 Recipes.', 4),
      task('pg24-ultra-weapon', 'Extract an Ultra weapon.'),
    ]),
    order('you-wont-see-me', "You Won't See Me", 'Make a five-attachment sniper build and use it in Hajin.', [
      task('pg24-build-sniper', 'Build a sniper rifle with at least 5 attachments at the Gunsmith.'),
      task('pg24-sniper-kills', 'Defeat 100 enemies with a sniper rifle carrying at least 5 attachments.', 100),
    ]),
    order('upper-class', 'Upper Class', 'Build up $250,000 in earnings from operations or story missions.', [
      task('pg24-earn-ops-cash', 'Earn $250,000 by completing Dynamic Ops or Story Missions.'),
    ]),
  ], { extraSources: ['mw4-season-1-patch-notes'] }),
  page('X01 1/5', 'Medium Scavenger Backpack · Encodable Blank Keycard ×2', [
    order('x01-fresh-start', 'Fresh Start', 'Begin the X01 Orders track by getting inside the facility.', [
      task('x01-enter', 'Enter X01 from the FOB Deploy menu or the Hajin transfer.'),
    ]),
    order('x01-sight-seeing', 'Sight Seeing', 'Search unopened containers in two X01 areas. Each room has its own counter.', [
      task('x01-main-warehouse-containers', 'Search 5 unopened containers in the Main Warehouse.', 5),
      task('x01-control-room-containers', 'Search 5 unopened containers in the Control Room.', 5),
    ]),
    order('x01-first-win', 'First Win', 'Leave X01 alive through one of the facility’s active exits.', [
      task('x01-successful-exfil', 'Extract from X01 successfully.'),
    ]),
  ], { map: 'x01' }),
  page('X01 2/5', 'Medical Box recipe · Consumable Box recipe', [
    order('x01-explorer', 'Explorer', 'Find a hidden stash in Production Assembly and search TECH Lab containers.', [
      task('x01-production-stash', 'Locate the hidden stash in Production Assembly.'),
      task('x01-tech-lab-containers', 'Search 5 unopened containers in the TECH Lab.', 5),
    ]),
    order('x01-crafting-material', 'Crafting Material', 'Use the in-facility crafting and keycard stations as landmarks.', [
      task('x01-visit-printer', 'Visit the X01 3D Printer.'),
      task('x01-visit-encoder', 'Visit any Keycard Encoder Station in X01.'),
    ]),
    order('x01-video-footage', 'Video Footage', 'Find the video search prompt in the Admin Offices surveillance room.', [
      task('x01-admin-video', 'Use the surveillance room monitors to search for Ri’s video footage.'),
    ]),
  ], { map: 'x01' }),
  page('X01 3/5', 'Specter Fabric Sample · Hazmat Box', [
    order('x01-streaming-service-1', 'Streaming Service Ep. 1', 'Use the marked feed console and clear enemies in the Control Room.', [
      task('x01-control-video-feed', 'Intercept Ri’s feed at the marked console in the Control Room.'),
      task('x01-control-room-enemies', 'Defeat 10 enemies in the Control Room.', 10),
    ]),
    order('x01-streaming-service-2', 'Streaming Service Ep. 2', 'Intercept a feed in the Medical Wing and loot healing supplies there.', [
      task('x01-medical-video-feed', 'Intercept Ri’s feed at the marked console in the Medical Wing.'),
      task('x01-medical-healing-items', 'Loot 10 healing items in the Medical Wing.', 10),
    ], 'Reloaded requires fresh loot pickups. Dropping and picking up the same item no longer advances this task.'),
    order('x01-streaming-service-3', 'Streaming Service Ep. 3', 'Get the Data Center video log and eliminate three robot dogs anywhere in X01.', [
      task('x01-data-center-video-log', 'Use the marked Data Center terminal to obtain Ri’s video log.'),
      task('x01-eliminate-three-k9s', 'Destroy 3 robot dogs in X01.', 3),
    ]),
  ], { map: 'x01', extraSources: ['mw4-season-1-patch-notes'], rewardNote: 'Reports differ on whether the Hazmat Box reward is a recipe or a usable item.' }),
  page('X01 4/5', '3-Plate Ballistic Gel Vest · SR-16 Bio Agent Sample · Staff Emergency Exfil Keycard', [
    order('x01-racing-the-hour', 'Racing the Hour', 'Find the release override in the Bio Lab.', [
      task('x01-override-bio-lab-release', 'Use the canister chamber controls to override the release in the Bio Lab.'),
    ]),
    order('x01-the-vault', 'The Vault', 'Take down The Captain and collect the Vault Access Keycard.', [
      task('x01-defeat-the-captain', 'Eliminate The Captain in X01.'),
      task('x01-obtain-vault-access-card', 'Pick up the X01 Vault Access Keycard by The Captain’s body.'),
    ]),
    order('x01-complete-defusal', 'Complete Defusal', 'Use the Deep Vault gate and finish both objectives inside.', [
      task('x01-enter-deep-vault', 'Enter through the X01 Deep Vault gate.'),
      task('x01-neutralize-vault-objective', 'Use the Neutralize Bioweapon interaction in the core room.'),
      task('x01-defeat-blix', 'Defeat Blix inside the Deep Vault.'),
    ], 'Reloaded changed the exit sequence after the core room is breached.'),
  ], { map: 'x01', extraSources: ['x01-page-four-gameplay', 'mw4-season-1-patch-notes'], rewardNote: 'Reports differ on whether the Staff Emergency Exfil Keycard reward is a recipe or a usable card.' }),
  page('X01 5/5', 'Argonaut Armor · Large Scavenger Backpack · Parachute', [
    order('x01-door-opener', 'Door Opener', 'Use the Wheelson encounter to reach the Power Generators objective.', [
      task('x01-destroy-wheelson', 'Destroy the Wheelson in the Logistics Tunnel.'),
      task('x01-cut-generator-power', 'Shut off X01 power from the Power Generators.'),
    ]),
    order('x01-water-wading', 'Water Wading', 'Use the power shutdown to reach the flooded barracks below the Supply Depot.', [
      task('x01-enter-flooded-barracks', 'Enter the flooded barracks under Supply Depot after cutting power.'),
      task('x01-exfil-super-user-keycard', 'Collect the Super User Data Access Keycard and extract with it.'),
    ]),
    order('x01-source-code', 'Source Code', 'Get the Data Center downloads and exfil from the same deployment.', [
      task('x01-download-codes-and-exfil', 'Interact with all 3 code terminals in the Data Center dark room, then exfil in the same match.'),
    ]),
  ], { map: 'x01', extraSources: ['gamerfuzion-x01-final-orders', 'mw4-season-1-patch-notes'] }),
]
