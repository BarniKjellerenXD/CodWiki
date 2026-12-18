# X01 location survey

## December 18 update

The main plans now have 69 destinations in the floor index. The 68 facility records include five locations on the separate Deep Vault levels. The six measured key approaches also appear on the main plans. Named areas and stairs are counted separately. The December 6 tables below preserve the earlier survey.

### Starts and floor changes

[COD Central’s revised deployment survey](https://codcentral.net/blog/mw4-dmz-spawn-locations/#x01-spawn-locations) and [interactive map](https://codcentral.net/blog/mw4-dmz-map/#x01-map) agree on nine possible upper and seven lower arrivals. Both references come from the same publisher. The blue flags mark reported areas. Each links to a useful first stop on the same floor. The east Logistics Tunnel arrival is on the upper approach in G6. The west arrival in D6 is on the lower loop. The map keeps the [observed H6 start](https://codcentral.net/blog/mw4-dmz-how-to-get-into-x01/#arrival) at (922, 733).

The double arrows show three connections with one landing on each floor. These link Admin Offices to Medical Wing near the C4/C5 boundary and Control Room to Pump Station at G2 and H3. The western landing plots in C5. The exit filter uses the [extraction routes](https://missionkey.io/mw4/dmz/x01/exfil/) and keyed shafts. A floor change leaves the player inside X01. Check the live map for active exits. Reports still disagree on the floor for the I3 exfil.

### Registration and Archive Closet

I fitted separate linear transforms to the 1200 × 1100 CodWiki frame. For horizontal and vertical percentages `u` and `v` on the reference map, the fitted coordinates are `x = 14.71387u − 145.4605` and `y = 13.27380v − 212.3971`. The 26 controls were ten stair locations, ten resupplies, two encoders, two emergency shafts, the printer and the bounty terminal. After rounding, 24 controls were within 3.2 art units. The two west stairs differed by 7.6 and 9.1 units. The H6 start was excluded from the fit and projected to (921, 732). These differences measure map alignment. Wall positions, floor offsets and live spawns have additional uncertainty.

The previous H5 search marker at (965, 558) is superseded by an approximate approach at (983, 642). [The filmed route](https://codcentral.net/blog/mw4-dmz-x01-archive-closet-key/) shows an upstairs approach along the storage shelves, past the window to a grey door with a red no-entry sign. Confirm the Archive Closet prompt there. The G6 east start, reciprocal lifts and updated destination are in `shared/dmz-x01-transit.mjs` and `shared/dmz-x01-sites.mjs`. No fresh in-game run was performed.

## December 6 survey

Reviewed December 6, 2026. The location dataset grew from 16 to 47 facility markers. Six existing keyed approaches and the named floor areas are separate. This survey adds resupply, a Bounty Station, exits, hidden rooms, encounters, Orders, an arrival observation, and an Archive Closet search area. Published player captures supply the evidence. A CodWiki in-game replay is still needed to verify live behavior and exact doors. CodWiki ships its own floor art, marker symbols, measured positions and descriptions. The source captures are linked for review.

## Registration

The [floor registration](dmz-x01-registration.md) has the shared north-up frame and image origin. I aligned new screenshots with the corresponding clean 3840 × 2160 Mission Key floor still using local image features and a robust fit for rotation, scale and translation. The fit statistics measure shared geometry. A map symbol can identify a facility on the plan. A gameplay HUD arrow locates the player, an annotation locates an observation, and a room-scale report supplies a search area. These grades are retained in each marker's details.

For the original [Tac Map resupply and exit layers](https://missionkey.io/mw4/dmz/maps/?map=x01), upper and lower use different crop frames. The 1920 × 1863 upper resupply still fits reference pixels approximately as `(1.1594u + 689.0, 1.1594v)` over 6,426 matching features with 0.61 px median residual. The 1920 × 1744 lower still fits as `(1.1108u + 854.1, 1.1108v + 133.9)` over 7,092 features with 0.54 px residual. I checked the bay's north edge, warehouse alcoves, lower vault spur and east generator circles. The live game grid places approximate square edges every 146.7 units from B2 at (2.7,85). Facility grids and reported aliases are distinct.

## Resupply and services

The ten Ammo/Armor Cache symbols below are visible in the two Mission Key captures. The guide's map index was checked December 6. Selected caches also appear with location context in [COD Central's Captain](https://codcentral.net/blog/mw4-dmz-the-captain/) (December 2), [Chol-Min](https://codcentral.net/blog/mw4-dmz-chol-min/) (December 4), [Admin Offices vent room](https://codcentral.net/blog/mw4-dmz-x01-admin-offices-hidden-room/) (November 25) and [Orders](https://codcentral.net/blog/mw4-dmz-orders/) (December 4) observations. [Mission Key's generator guide](https://missionkey.io/mw4/dmz/x01/areas/power-generators/) (November 17) corroborates the H3 generator cache.

| Floor | Resupply location | Grid | Map x,y |
| --- | --- | --- | ---: |
| Upper | Southwest Admin Offices | C5 | 188,582 |
| Upper | South Cargo Bay | F2 | 659,194 |
| Upper | South of the Main Warehouse hall | F5 | 686,573 |
| Upper | East Motor Pool hall | F7 | 663,866 |
| Lower | Northwest vault footprint | C2 | 254,156 |
| Lower | West Medical Wing | C5 | 250,526 |
| Lower | Tunnel north of Tech Lab | F4 | 605,384 |
| Lower | North Production Assembly | F5 | 608,544 |
| Lower | North entrance to Power Generators | H3 | 905,319 |
| Lower | South Data Center extension | H6 | 986,729 |

The upper Bounty Station symbol fits at **(584,555), E5**, west of Main Warehouse. I registered the native symbol in the 1330 × 960 screenshot using the Cargo Bay corridor, Control Room, generators and Warehouse staircase. The fit matched 1,211 features with 0.39 px median residual. The station supports Wanted Operator lookup and bounty payment. [COD Central Bounty Station capture, November 7](https://codcentral.net/blog/mw4-dmz-bounty-system/#bounties-in-x01)

Both existing encoders and the field printer keep their original markers. The new Power Generators objectives point to **lower west console (884,374), H3** and **upper power supply (930,340), H3**. These use the centers of the marked areas in the two 1600 × 700 Orders panels. The west panel fits on 385 features with 0.30 px median residual, and the stairs panel fits on 603 with 0.38 px residual. The panels show the wall monitor console and the upper stairs terminal. The site details link to the same Door Opener Order. [COD Central's Orders capture, December 4](https://codcentral.net/blog/mw4-dmz-orders/) [Mission Key Power Generators guide, November 17](https://missionkey.io/mw4/dmz/x01/areas/power-generators/)

## Exits and arrival

| Addition | Floor | Map x,y | Evidence and limitation |
| --- | --- | ---: | --- |
| Motor Pool lift | Upper | 665,978 | The F8 south end reported by [Mission Key](https://missionkey.io/mw4/dmz/x01/exfil/) (November 17) agrees with the marker in [COD Central's X01 map](https://codcentral.net/blog/mw4-dmz-map/#x01) (December 4). I read its position against the south spur, three southwest Motor Pool bays and the east extension using the COD Central floor registration. A live lift varies by match. |
| Power Generators crank gate | Lower | 959,347 | H3 generator hall search area. [Infinity Ward](https://www.callofduty.com/patchnotes/2026/11/call-of-duty-modern-warfare-4-season-1-patch-notes) fixed the crank-gate shaft on November 10. [Mission Key](https://missionkey.io/mw4/dmz/x01/areas/power-generators/) (November 17) describes the lower gate and separate upper power control. [DMZMap](https://dmzmap.com/x01/map) corroborates H3. The exact wheel position needs footage or a Tac Map ping. |
| South Data Center arrival | Lower | 922,733 | [COD Central](https://codcentral.net/blog/mw4-dmz-how-to-get-into-x01/#when-you-arrive) (December 4) shows the spawn banner in front of the orange doors. I registered the HUD to the south extension and two corners of the server block with 91 matching features and 0.50 px median residual, then read the player arrow. This is one recorded arrival. |

The Tech Lab and Assembly lifts and the Cargo Bay and Medical Wing keycard shafts retain their original links. Community sources put the I3 east lift on different floors, including [DMZMap's lower-floor account](https://dmzmap.com/x01/map) and the [DMZ Interactive Map upper-floor account](https://dmzinteractivemap.com/guides/dmz-exfil-locations) (November 25). The east lift and additional reported final exits still need a registered capture. The set of observed starts is also incomplete. COD Central reports 16 and DMZMap reports 12.

## Keys, loot and encounters

| Marker | Floor and square | Map x,y | Evidence and precision |
| --- | --- | ---: | --- |
| Archive Closet | Lower · H5 | 965,558 | The [Mission Key card tooltip](https://missionkey.io/mw4/dmz/loot/keys/archive-closet/) (November 17) names H5 and an upstairs room inside Data Center. [DMZ Codex](https://dmzcodex.com/guides/x01-archive-closet-guide/) (November 9) reports the named locked prompt in two runs. Marker at the H5 server-room vicinity on the Data Center Tac Map view. The doorway, acquisition and contents remain unverified. The saved key report now resolves this area directly. |
| Admin Offices vent room | Upper · C4 | 234,516 | [COD Central route video and crater approach](https://codcentral.net/blog/mw4-dmz-x01-admin-offices-hidden-room/) (November 25). Approach measured from the original minimap in the view looking at the ledge. 202 matched features, 0.67 px median error. The author shows the safe and reports Human Trial Records in two runs. |
| Motor Pool hidden hatch | Upper · E7 | 443,875 | The [hatch route and in-game view](https://codcentral.net/blog/mw4-dmz-x01-motor-pool-hidden-room/) (November 21) locate the area in the west container stack. I checked the annotated opening frame against hall corners and the southern extension. Container contents vary by run. |
| Motor Pool cracked wall | Upper · E8 | 467,991 | [Cracked wall route and gameplay](https://codcentral.net/blog/mw4-dmz-x01-motor-pool-tank-wall-room/) (November 21). The entrance corridor is at the southwest edge in its opening map frame. Access is conditional on the Motor Pool encounter. |
| Argonaut Armor | Lower · C2 | 233,162 | [Collection prompt](https://codcentral.net/mw4-dmz/items/argonaut-armor/) (November 25) and the [Core Room loot observation](https://codcentral.net/blog/mw4-dmz-x01-vault-drc-locker-key/) (December 2) identify the Core Room. The 333° HUD was matched to the diagonal vault footprint with 39 features and 0.96 px median error. The marker represents the northwest room vicinity. Pickup availability can vary. |
| The Captain | Upper · F4 | 630,390 | One sighting at the Cargo Bay to Warehouse corridor. The raw Tac Map helmet symbol matches the [Reloaded capture](https://codcentral.net/blog/mw4-dmz-the-captain/) (December 2). [GamerFuzion](https://www.gamerfuzion.com/modern-warfare-4-dmz-x01-orders-page-4-the-captain-deep-vault-core-room-keycard-solo/) independently saw him in the Bio Lab and reported a Room 301 card. The Captain roams across X01. |
| Wheelson | Lower · E4 | 444,479 | [COD Central Orders](https://codcentral.net/blog/mw4-dmz-orders/) (December 4) marked a sighting west of Tech Lab. The map panel fit 602 features with 0.31 px median residual. [COD Central's Wheelson run](https://codcentral.net/blog/mw4-dmz-wheelson/) (December 2) describes the loop and shows the Remote Module pickup in the tunnel. |
| Tae-Hyun | Lower · H5 | 1005,605 | [COD Central server hall footage and map](https://codcentral.net/blog/mw4-dmz-tae-hyun/) (November 20) show the encounter in the dark server hall and a Deep Vault 106 result. The plotted marker is the named hall vicinity. The guide illustration's icon is offset east, so I used the hall and H5 text to anchor the search. |
| Chol-Min | Upper · E7 | 500,899 | [COD Central Motor Pool map and footage](https://codcentral.net/blog/mw4-dmz-chol-min/) (December 4) places him in the lower vehicle hall at the back of Motor Pool. The guide map fits against the southwest bay. The separate stash-door marker is on the catwalk. |
| Blix | Lower · C2 | 286,213 | [COD Central's encounter captures](https://codcentral.net/blog/mw4-dmz-blix/) (December 4) and the [GamerFuzion Orders run](https://www.gamerfuzion.com/modern-warfare-4-dmz-x01-orders-page-4-the-captain-deep-vault-core-room-keycard-solo/) show the alert after opening the Core Room. The marker identifies the vault footprint. The encounter and exact position vary. |

## Orders and corrected squares

Mission Key's task stills and the associated original run reports identify the following search areas. Precise console positions remain to be surveyed.

| Target | Floor | Map x,y | Evidence |
| --- | --- | ---: | --- |
| Control Room video feed | Upper | 883,270 | [Streaming Service Ep. 1](https://missionkey.io/mw4/dmz/objectives/orders/x01/streaming-service-ep-1/). Check under the large screen in the Control Room. |
| Medical Wing video feed | Lower | 305,546 | [Streaming Service Ep. 2](https://missionkey.io/mw4/dmz/objectives/orders/x01/streaming-service-ep-2/) and [GamerFuzion's Medical Wing run](https://www.gamerfuzion.com/modern-warfare-4-dmz-x01-orders-page-3-control-room-medical-wing-data-center-solo/). Track the Order for the marked office monitor. |
| Data Center video log | Lower | 1008,657 | [Streaming Service Ep. 3](https://missionkey.io/mw4/dmz/objectives/orders/x01/streaming-service-ep-3/). Look for the marked console in the lower part of Data Center. |
| Data Center dark room | Lower | 1017,562 | [Source Code](https://missionkey.io/mw4/dmz/objectives/orders/x01/source-code/) and [GamerFuzion's three-interaction run](https://www.gamerfuzion.com/modern-warfare-4-dmz-x01-orders-page-5-wheelson-generator-power-flooded-barracks-keycard-solo/). Marker represents the server-room search area. |
| Bio Lab release override | Lower | 734,473 | [Racing the Hour](https://missionkey.io/mw4/dmz/objectives/orders/x01/racing-the-hour/) and [GamerFuzion's canister room run](https://www.gamerfuzion.com/modern-warfare-4-dmz-x01-orders-page-4-the-captain-deep-vault-core-room-keycard-solo/). Marker gives the Bio Lab vicinity. |

The flooded barracks still opens the key's established G3 approach under east Supply Depot. [GamerFuzion's Page 5 run](https://www.gamerfuzion.com/modern-warfare-4-dmz-x01-orders-page-5-wheelson-generator-power-flooded-barracks-keycard-solo/) reports a Super User pickup beside a footlocker near the bunks. The flooded interior's exact position is still open. The recalibrated live grid also puts the 106 and 406 approaches in D3, the surveillance room in D4 and the flooded-barracks approach in G3. D2, C4/C5 and F2 remain searchable as earlier reported squares. Existing Stash IDs and URLs remain in use.

The hidden Assembly stash also appears in Loot under its established ID and still links to Explorer. Direct checks cover reported-square alias recovery, map bounds, ten resupply points on their correct floors, the two generator control floors and the Archive Closet's saved key handoff. Run `node --test tests/dmz-x01-registration.test.mjs tests/dmz-x01-sites.test.mjs`.
