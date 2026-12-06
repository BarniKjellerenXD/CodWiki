# X01 floor registration

Reviewed 6 December 2026. The upper floor contains Main Warehouse. The lower floor contains Data Center and the Deep Vault approach. Numbered lab levels inside the vault are separate. The default view shows the upper floor. Existing links with an area still open its floor. Power Generators accepts either floor.

## Evidence and reuse

- [Mission Key map index](https://missionkey.io/mw4/dmz/maps/) (17 November) and [both full-size Tac Maps](https://missionkey.io/mw4/dmz/x01/map/) show the same framing, named rooms, stair symbols and major structures.
- [COD Central floor maps](https://codcentral.net/blog/mw4-dmz-map/) provide a second framing of the same game geography. Their first floor image is the lower floor. The six separate gameplay screenshots below supply independent local orientation checks. These are published player observations, not a new in-game run by CodWiki.
- [DMZHub](https://dmzhub.gg/maps/x01-black-site) exposed its public listing to the web reader. The interactive map challenged direct access. Its tiles, individual coordinates and live switch behavior were not verified or imported.
- [Infinity Ward Season 1 notes](https://www.callofduty.com/patchnotes/2026/11/call-of-duty-modern-warfare-4-season-1-patch-notes) (2–3 December update) establish Contested entry even from Neutral Hajin. They do not supply door geometry.
- Neither a redistribution grant for the captures nor a general map-art grant in [Activision's terms](https://www.activision.com/legal/terms-of-use) was established. No screenshots, textures, game icons, traced outlines, third-party vectors, tile sets or marker databases ship. Both SVGs are new CodWiki cartography. The author laid out generalized building masses, large partitions, circulation space, hatching and landmark symbols in a common survey frame after visually comparing the references. These plans preserve geography but omit small rooms, detailed openings and uncertain partitions. An empty gap does not imply a traversable doorway. For a photographic Tac Map replacement, obtain both full floors with permission covering the underlying game imagery and capture publication, or authorized original captures.

## Registration checks

Both SVGs span 1200 × 1100 units, east right and south down. No per-floor shift, rotation or zoom correction is needed. For reproducibility, on the Mission Key 3840 × 2160 stills the approximate frame conversion is x = (pixelX − 900) / 1.52 and y = (pixelY − 260) / 1.52. This is a geographic reference frame, not a distance in metres. For a separate visual check resize each COD Central 1320 × 1188 floor image to 850 × 765. The western circular shaft and middle generator give approximately u = 80 + 0.582x and v = 121 + 0.582y. Values below are rounded visual readings. Comparison is at landmark scale, not an error bound for doors.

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

The 15 area landmarks include the lower Logistics Tunnel. Generators appears on both layers. Six keyed approaches and eight paired stairs become clickable with zoom. The index and search also reach the approaches without precise taps. The optional site parameter uses existing room report IDs. Legacy area and floor links, the #areas anchor and all saved keys remain intact.

Remaining area-only links include the vault cards and DRC locker, Archive Closet, Super User access, emergency shafts and blank-card encoders. They retain the existing directions. Pinning these needs identifiable current HUD positions and matching room or interaction views. Numbered vault interiors also need separate aligned plans. No general loot, dynamic exits, enemy positions or route guidance is inferred from floor shading. This is a partial field map.

The additional Motor Pool approach uses the player arrow in the door view, checked against the preceding 181° catwalk view. Turning both south-facing minimaps north puts the door approach by the thin southern strip of the west workshop. It is above the workshop. The floor map cannot distinguish every elevation within a floor.

## Local browser checks

An isolated production build initially failed on direct entry because Leaflet started before Nuxt attached the client map element. Initialization now waits for that element. Chromium loaded both 1200-unit SVGs directly and through navigation from the DMZ hub. At 320, 390 and 1280 CSS pixels, the checks exercised floor selection, Executive search, the Small Test Chamber area link, drag, Fit, zoom, a stair transfer and the legacy lower-floor generator URL. Narrow views used emulated touch for taps and a mouse drag for pan. These checks do not establish physical-device pinch behavior. Inspection found crowded labels at 320 pixels. Moving Cargo Bay and Pump Station above their markers eliminated overview label intersections at the three tested sizes in a browser layout check. The integration preview remains the authority for final rendering.

The integrated checks also exercised touch drag and a two-contact pinch through Chromium's input protocol, both directions of a stair transfer, the additional Motor Pool approach, encoder aliases and a round trip through Stash. All six approach markers opened on their expected floors. Physical hardware and native Safari remain untested.
