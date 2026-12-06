# X01 floor registration

> Earlier review. See the [current X01 and Stash review](dmz-x01-preview.md) for revised grids, floor drawings, location counts and item illustrations.

Reviewed 6 December 2026. The upper floor contains Main Warehouse. The lower floor contains Data Center and the Deep Vault approach. Numbered lab levels inside the vault are separate. The default view shows the upper floor. Existing links with an area still open its floor. Power Generators accepts either floor.

## Evidence and reuse

- [Mission Key map index](https://missionkey.io/mw4/dmz/maps/) (17 November) and [both full-size Tac Maps](https://missionkey.io/mw4/dmz/x01/map/) show the same framing, named rooms, stair symbols and major structures.
- [COD Central floor maps](https://codcentral.net/blog/mw4-dmz-map/) provide a second framing of the same game geography. Their first floor image is the lower floor. The six separate gameplay screenshots below supply independent local orientation checks. These are published player observations, not a new in-game run by CodWiki.
- [DMZHub](https://dmzhub.gg/maps/x01-black-site) exposed its public listing to the web reader. The interactive map challenged direct access. Its tiles, individual coordinates and live switch behavior were not verified or imported.
- [Infinity Ward Season 1 notes](https://www.callofduty.com/patchnotes/2026/11/call-of-duty-modern-warfare-4-season-1-patch-notes) (2–3 December update) establish Contested entry even from Neutral Hajin. They do not supply door geometry.
- Neither a redistribution grant for the captures nor a general map-art grant in [Activision's terms](https://www.activision.com/legal/terms-of-use) was established. No screenshots, textures, game icons, traced outlines, third-party vectors, tile sets or marker databases ship. The two full SVG plans and the shared vault detail are new CodWiki cartography. The author laid out generalized building masses, large partitions, circulation space, hatching and landmark symbols in a common survey frame after visually comparing the references. These plans preserve geography but omit small rooms, detailed openings and uncertain partitions. An empty gap does not imply a traversable doorway. For a photographic Tac Map replacement, obtain both full floors with permission covering the underlying game imagery and capture publication, or authorized original captures.

## Registration checks

Both full plans span 1200 × 1100 units, east right and south down. No per-floor shift, rotation or zoom correction is needed. For reproducibility, on the Mission Key 3840 × 2160 stills the approximate frame conversion is x = (pixelX − 900) / 1.52 and y = (pixelY − 260) / 1.52. This is a geographic reference frame, not a distance in metres. For a separate visual check resize each COD Central 1320 × 1188 floor image to 850 × 765. The western circular shaft and middle generator give approximately u = 80 + 0.582x and v = 121 + 0.582y. Values below are rounded visual readings. Comparison is at landmark scale, not an error bound for doors.

| Landmark | Floor | SVG x,y | Predicted u,v | Read u,v |
|---|---|---:|---:|---:|
| West circular shaft | Upper | 98,522 | 137,425 | 140,423 |
| Middle generator | Both | 944,377 | 629,340 | 629,340 |
| Admin atrium center | Upper | 326,528 | 270,428 | 270,427 |
| Motor Pool west lower block center | Upper | 507,908 | 375,649 | 375,648 |
| NW end of diagonal vault wing, west corner | Lower | 205,157 | 199,212 | 201,213 |
| Bio Lab large block NW | Lower | 660,435 | 464,374 | 464,373 |
| South spur tip | Lower | 605,963 | 432,681 | 434,678 |

Eight matching stair symbols appear on both Mission Key floors. The shared centers are (291,465), (296,607), (464,539), (655,402), (798,401), (816,581), (602,716) and (807,716). Switching via a stair retains the viewport. This is not a claim that every transition is usable at every moment. The Logistics Tunnel marker indicates the southwest stretch of the lower road loop, not a fixed patrol.

## Door evidence

Each linked COD Central screenshot shows a player near a door. Rotate its heading-up minimap clockwise by the HUD compass bearing to recover north, match the features listed below and estimate the player position. The coordinates are deliberately labeled **approximate approaches**. No threshold is surveyed. Compass headings describe the screenshot orientation, not travel instructions.

| Key | Floor | HUD | Nearby controls | x,y |
|---|---|---:|---|---:|
| [Chol-Min](https://codcentral.net/blog/mw4-dmz-x01-chol-mins-stash-room-key/) | Upper catwalk | 179° | West wall, two narrow bays and south strip of Motor Pool | 472,935 |
| [Executive](https://codcentral.net/blog/mw4-dmz-x01-executive-room-keycard/) | Upper | 272° | Admin atrium and southern stair | 271,575 |
| [Audit](https://codcentral.net/blog/mw4-dmz-x01-audit-room-keycard/) | Upper | 62° | Twin east warehouse blocks and east stair | 752,588 |
| [Superintendent](https://codcentral.net/blog/mw4-dmz-x01-superintendents-office-keycard/) | Upper | 278° | West warehouse stair and north inset walkway | 533,462 |
| [Maintenance](https://codcentral.net/blog/mw4-dmz-x01-maintenance-room-keycard/) | Lower | 288° | Assembly printer and south stair | 530,670 |
| [Small Test Chamber](https://codcentral.net/blog/mw4-dmz-x01-small-test-chamber-keycard/) | Lower | 98° | Tech Lab block and road to its south | 582,483 |

## Additional registration and evidence

See the [floor drawing review](dmz-x01-art-detail.md) for changes to the room groups, edges and landmarks. The coordinates below use the same frame. All references were reviewed on 6 December 2026.

Five measurements use the map panels in [COD Central’s Orders guide](https://codcentral.net/blog/mw4-dmz-orders/) (updated 4 December). They were aligned to the corresponding Mission Key still with local image features and a robust similarity fit, then checked visually against room context. Inputs are approximate pixels in the 1600 × 700 two-panel captures, measured from the top left. The residuals describe alignment of shared map features. A good fit cannot establish a pickup, floor height or door threshold.

| Marker | Floor | Input x,y | Matching features / median residual in reference pixels | Output x,y | Interpretation |
| --- | --- | --- | --- | --- | --- |
| Supply Depot encoder | Lower | 410,405 | 228 / 0.39 | 716,220 | Kiosk east of center. [Encoder menu](https://codcentral.net/blog/mw4-dmz-x01-maintenance-room-keycard/) updated 30 November. |
| Flooded barracks | Lower | 410,390 | 187 / 0.35 | 741,247 | Approach beneath the east end of Supply Depot. No submerged interior or precise Super User pickup. |
| Field printer | Lower | 418,395 | 217 / 0.35 | 553,607 | Printer symbol and office on the west mezzanine of Production Assembly. |
| Explorer stash | Lower | 410,390 | 189 / 0.26 | 619,545 | North storeroom vicinity. Use the yellow tool cabinet as a nearby landmark. |
| Surveillance room | Upper | 414,390 | 669 / 0.38 | 363,522 | Desk objective east of the Admin atrium. Room vicinity only. |

Four further markers use separate visual checks.

- **Data Center encoder, lower (1098,553).** The kiosk symbol near pixel (2569,1101) matches the east alcove north of the server rows in the [Audit Room encoder capture](https://codcentral.net/blog/mw4-dmz-x01-audit-room-keycard/) (updated 30 November, 93° HUD). The two encoder menus offer different cards.
- **Medical Wing shaft, lower (283,520).** The east-facing door view matches eight nearby wing corners, placing the player near (277,521). The ping agrees with the approach a few units east. Checked against the west shaft, north stair and eastern junction.
- **Cargo Bay shaft, upper (557,108).** The ping and its icon anchor fall within a few units of one another when aligned on seven building corners, including the two north projections. The adjoining road and northwest-facing bay edge distinguish it from the lower exit. Both shaft approaches use [Mission Key’s exit views](https://missionkey.io/mw4/dmz/x01/exfil/) (guide updated 17 November) and [COD Central’s Staff Keycard evidence](https://codcentral.net/mw4-dmz/items/staff-emergency-exfil-keycard/) (25 November). Neither is a guaranteed active exit.
- **Deep Vault gate, lower (376,304).** Six local corners at the angled bays and branch elbow align the [106](https://codcentral.net/blog/mw4-dmz-x01-deep-vault-106-keycard/) and [301](https://codcentral.net/blog/mw4-dmz-x01-deep-vault-301-keycard/) views (updated 22 November). The 330° and 344° views put the player near (376,304) and (375,323). One approximate approach near D3 serves all three cards. Room labels refer to the larger vault complex or separate interior levels. A DRC locker key cannot substitute for a gate card.

## Inside the Deep Vault

The southeast gate opens onto a lift. The HUD repeats a common footprint at different heights. The detail view uses the same horizontal coordinates as the lower plan, cropped to x = 175–405 and y = 98–328. Each tab shows just its own observed approach. For example, 106 and 406 nearly coincide in plan but require different levels. The new drawing groups the diagonal galleries and bays and leaves uncertain partitions open. It cannot show a route between levels. Room 202 has a map observation and no saved key. The other room links retain their existing Stash IDs. The gate remains available on the full lower map.

I checked these five COD Central views on 6 December. In each 1920 × 1080 capture I used the center of the HUD player arrow near (134,161). I matched the ends of the paired side projections, northwest chamber corners and central vault symbol to the full lower reference still, fitting a rotation, uniform scale and translation. For example, 106 has controls (56,69) → (1314,462), (190,149) → (1473,621), (137,237) → (1369,727) and (104,152) → (1351,594). The heading is a separate check on rotation. I transformed the arrow with that fit, then applied the common frame conversion above. The residual measures agreement between map features. The arrow gives an approximate standing position. The old reported search squares remain available even where the approach square differs.

| View and update date | Level | HUD heading | Fitted clockwise rotation | Median residual in full reference pixels | Approach and square |
| --- | --- | ---: | ---: | ---: | --- |
| [106](https://codcentral.net/blog/mw4-dmz-x01-deep-vault-106-keycard/) · 22 Nov | 1 | 14° | 14.01° | 0.72 | 323,236 · D2 |
| [202](https://codcentral.net/blog/mw4-dmz-x01-deep-vault-202-code/) · 22 Nov | 2 | 258° | 258.30° | 0.96 | 284,227 · C2 |
| [301](https://codcentral.net/blog/mw4-dmz-x01-deep-vault-301-keycard/) · 22 Nov | 3 | 260° | 260.40° | 0.76 | 267,213 · C2 |
| [406](https://codcentral.net/blog/mw4-dmz-x01-deep-vault-406-keycard/) · 30 Nov | 4 | 1° | 1.57° | 0.56 | 320,238 · D2 |
| [DRC locker](https://codcentral.net/blog/mw4-dmz-x01-vault-drc-locker-key/) · 2 Dec | Core Room | 323° | 322.81° | 1.18 | 228,141 · C2 |

## Rotating lifts

The [Mission Key extraction footage](https://missionkey.io/mw4/dmz/x01/exfil/) and [facility stills](https://missionkey.io/mw4/dmz/x01/map/) were reviewed on 6 December (17 November guide). Two observations are linked from First Win. Check the active exit in game. Other reported lift areas lack comparable positions.

- **Tech Lab, lower E4 (508,460).** The blue icon near (513,272) appears about 1.5 seconds into the 1600 × 900 Production Assembly clip. The map in that frame aligns to the full lower still at approximately (1575.65 + 1.20 × (x − 432), 734.51 + 1.20 × (y − 85)). The fit used 339 matching features with a median residual of 0.38 reference pixels. The west wall by (1670,958) is a visual cross-check.
- **Production Assembly, lower G5 (766,614).** The icon at about (2065,1194) on the full lower still falls in the east room toward Data Center. The final departure footage shows matching short parallel bays and nearby paired stairs. This is one possible final location.

## Coverage and limits

There are 15 area landmarks, eight paired stairs and 22 additional selectable targets. Those include six room approaches on the main plans, two shafts, one gate, five stacked approaches, three stations, three objective areas and two possible lifts. Search and the index reach them without precise taps. Labels move or hide as space runs out. Existing area, floor, #areas and key-site links still work.

Of 16 existing key destinations, six open room approaches on the main plans, four open vault detail approaches, two open shafts, two open encoders and one opens the flooded barracks approach. Only Archive Closet still opens a broad area. The [Archive Closet tooltip](https://missionkey.io/mw4/dmz/loot/keys/archive-closet/) (17 November) says upstairs inside the Data Center server rooms on the lower facility map. A further 6 December check found differing floor labels in [DMZ Codex](https://dmzcodex.com/guides/x01-archive-closet-guide/), [LlavesDMZ4](https://llavesdmz4.com/en/archive-closet/) and [MW4 Intel](https://mw4intel.app/dmz/x01-archive-closet). The shared landmark is the server rooms. None provided a reproducible door registration. To place it, obtain an identifiable interaction view with the same run’s HUD, facing direction and landmarks or a marked Tac Map. To draw distinct vault levels, obtain per-level surveyed walls and connections or aligned floor captures with publication permission. No generic loot spawns or walkable routes were inferred from shading.

The additional Motor Pool approach uses the player arrow in the door view, checked against the preceding 181° catwalk view. Turning both south-facing minimaps north puts the door approach by the thin southern strip of the west workshop. It is above the workshop. The floor map cannot distinguish every elevation within a floor.

## Local browser checks

An isolated production build initially failed on direct entry because Leaflet started before Nuxt attached the client map element. Initialization now waits for that element. Chromium loaded both 1200-unit SVGs directly and through navigation from the DMZ hub. At 320, 390 and 1280 CSS pixels, the checks exercised floor selection, Executive search, the Small Test Chamber area link, drag, Fit, zoom, a stair transfer and the legacy lower-floor generator URL. Narrow views used emulated touch for taps and a mouse drag for pan. These checks do not establish physical-device pinch behavior. Inspection found crowded labels at 320 pixels. Moving Cargo Bay and Pump Station above their markers eliminated overview label intersections at the three tested sizes in a browser layout check. The integration preview remains the authority for final rendering.

The integrated checks also exercised touch drag and a two-contact pinch through Chromium's input protocol, both directions of a stair transfer, the additional Motor Pool approach, encoder aliases and a round trip through Stash. All six approach markers opened on their expected floors. Physical hardware and native Safari remain untested.


A later visual pass found that the Medical Wing dot intercepted shaft taps, two return links reset to the first destination, and the phone dock covered some selected destinations. Close area dots now yield to actionable markers, links preserve the selected shaft or encoder, and the plan returns into view after following a link below it. The short-phone check inspects the center of the selected symbol and its label at 320 × 620. The desktop and phone checks also exercise both shafts, both encoders, three card links to different levels, the shared entrance, the Core Room, both rotating lifts, the flooded approach, the printer and the two room objectives.
