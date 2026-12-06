# DMZ maps and lookup review

Reviewed 6 December 2026 on `feature/dmz-section-overhaul`. The comparison starts at `34411f3`. The [earlier route checklist](dmz-audit-2026-12-06.md) covers Orders, progression, operators, bosses, Side Ops, Intel and the other DMZ routes. This pass changes the two maps, their shared records, search, Stash, Armory and Printer. It leaves the guide and Zombies content alone.

## What changed and what remains open

| Area | Change | Evidence limit |
| --- | --- | --- |
| [Hajin registration and layer checklist](dmz-hajin-registration.md) | Matched roads, bridges, shorelines and roofs. Seven clinics needed substantial moves. Deadtown stayed put and NuriGO moved one base pixel. All nine show building targets, with the selected symbol lifted off the roof. | B5 and E7 footage shows window access. No clinic entrance was surveyed. A fortress symbol on the inherited artwork covers part of B5. Both the reported and drawn grid cells work in search for seven markers near grid lines. |
| Other Hajin sites | Compared with the rejected build, 91 existing pin positions and 24 existing report positions changed, including reports tied to moved buildings. Retained all 144 pin IDs, 257 report IDs and the route. Added a fixed Deadtown UAV, Bubun Yard and 16 reports. Totals are 146 pins and 273 reports. | A registration correction is distinct from an individual sighting. Approximate services, including marine fuel, remain qualified. The category checklist identifies unmatched counts, rotating pools and unsupported competitor-only layers. |
| Added reports | Tong-il west-bank and River Heights riverside exfils, Songdo Wharf and Hanex roof SAM sites, Rice Mill bounty, three clinic cabinet reports, Outskirts pharmacy cabinets, the casino phone and six Neutral Story starts. | Only Story starts form a new selectable category. The six start markers represent squares. They do not cover ordinary ground deployments. |
| [X01 floor registration](dmz-x01-registration.md) | Replaced the area grid with two original north-up floor plans, pan, zoom, Fit, 15 landmarks and eight paired stairs. Added nine approaches, three stations and three objective areas. Fourteen of 16 key destinations now open a specific marker. Orders, Stash and Printer link to the relevant floor. | This is a partial geographic map. Archive Closet and the Core Room locker remain area-only. Three cards share the entrance marker. The barracks marker locates an approach. Small partitions, exact thresholds and deeper vault interiors need further evidence. DMZHub's live X01 switch could not be independently tested. |
| AI threat | Removed the inferred polygons. Ratings start off. The threat switch shows the highest enabled rating at each of 13 major locations. Zoom reveals named subareas. Tap a location for the breakdown or collapse the scale to free space. | The [Activision Deep Dive](https://www.callofduty.com/blog/2026/10/call-of-duty-modern-warfare-4-dmz-deep-dive-hajin) of 5 October documents 35 named ratings. Only 26 have a matching map label, including those sharing a major marker. Others remain in the breakdown. These are starting AI ratings. Use the live HUD for changes. |
| [Keys, items, materials and Printer](dmz-lookup-audit.md) | Ranked names, aliases, rooms, locations and squares. First results put pickup, use or door and supported map links ahead of collapsed details. Spotlight links directly to Stash items. | 67 of 236 item, resource, valuable and recipe results have a map action. Five point to a crafting station. Other results include level rewards, crafting and records without a defensible location. See the lookup checklist for unknown pickups, disputed locks and text-only artwork policy. |

## Story start evidence

The [COD Central deployment survey](https://codcentral.net/blog/mw4-dmz-spawn-locations/) from late October and its mission runs provide the squares below. These are a single publisher. Each marker opens the whole search square. Additional reports support context only. All links in this section were checked on 6 December.

| Neutral mission | Square | Landmark |
| --- | --- | --- |
| [Silent Ledger](https://codcentral.net/blog/mw4-dmz-operation-silent-ledger/) | F5 | Cheongun Village near the casino. See also [Mission Key](https://missionkey.io/mw4/dmz/objectives/story-missions/silent-ledger/). |
| [Critical Extraction](https://codcentral.net/blog/mw4-dmz-operation-critical-extraction/) | G5 | Wooded slope near the expressway. |
| [Fallen Ember](https://codcentral.net/blog/mw4-dmz-operation-fallen-ember/) | H5 | Tunnel near Compound Delta. |
| [Shopping Hacks](https://codcentral.net/blog/mw4-dmz-operation-shopping-hacks/) | H6 | NuriGO tram car. |
| [Grid Assault](https://codcentral.net/blog/mw4-dmz-operation-grid-assault/) | G6 | Corridor under The Grid. [Players discuss these adjacent starts](https://www.reddit.com/r/DMZ/comments/1xwmmi0/shopping_hacks_spawn_is_too_close_to_grid_assault/). |
| [Iron Citadel](https://codcentral.net/blog/mw4-dmz-operation-iron-citadel/) | B7 | Forest trail south of the air base. |

## Publication limits

The [Season 1 notes](https://www.callofduty.com/patchnotes/2026/11/call-of-duty-modern-warfare-4-season-1-patch-notes) and [Activision Tac Map](https://www.callofduty.com/guides/modernwarfare4/dmz-maps/hajin) provide rules and first-party geography. [DMZHub](https://dmzhub.gg/maps/hajin) and [dmzmap.net](https://dmzmap.net/hajin) were comparison sources. Their artwork and databases are excluded. The new X01 SVGs are original, generalized cartography based on visible geography. The linked registration record lists reference captures, control points and uncertainty.

The existing Hajin image is the same Activision Deep Dive crop as in the rejected preview. Its provenance is recorded in [the asset manifest](mw4-dmz-assets.json). I could not establish CodWiki's redistribution permission from the repository or [Activision's terms](https://www.activision.com/legal/terms-of-use). Attribution alone does not establish permission. Before public release, confirm the existing grant or replace the base with authorized art. No new external images were added. A screenshot-quality X01 base would require licensed, aligned upper and lower game captures. More exact locations require dated HUD and interaction evidence on the correct floor. Item thumbnails need a matching, permitted inventory image set. The preview uses item names and types.

## Reproducing the review

1. Run `npm test` and `npm run build`. Serve the built Nuxt output and run `npm run check:seo -- ORIGIN`.
2. With Playwright and Chromium available, run each of `scripts/check-dmz-routes.cjs`, `scripts/check-dmz-flows.cjs`, `scripts/check-dmz-map-workspace.cjs` and `scripts/check-dmz-acceptance.cjs` with Node and the origin. Use isolated contexts for saved-state checks. These cover the borderless tab, Bank and fire filters, Orders, saved keys, old links, the threat toggle, searches, floor controls, stairs and map handoffs.
3. Run `node scripts/capture-dmz-comparison.cjs ORIGIN OUTPUT_DIRECTORY` on each revision. Compare 35 states on both 1440 × 900 desktop and 390 × 664 emulated touch viewport (390 × 844 screen profile). The clinic links use each revision's opening zoom. The separate roof pairs use maximum zoom followed by Zoom to, at equal image scale within each viewport. Floor pairs center the selected floor. The area pairs retain section entry framing. Queries use the same text with the field blurred.
4. Inspect the actual images. Check roof displacement, B5 obstruction, legibility of both floor plans, absence of fabricated boundaries and whether the first result and its action clear the phone navigation. The separately delivered comparison contains the deployment captures and tested revision. Browser emulation does not verify a physical handset, native Safari or the live game.
