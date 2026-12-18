# MW4 DMZ field guide

Reviewed 18 December 2026. This is the Season 1 reference behind `/dmz`. Both map guides share the field guide navigation and the [CodWiki monogram](branding/site-icon.json). The map artwork, grid registration and existing player storage keys are unchanged. Hajin includes two additional search areas for the Boathouse and Sky Heist keys. The separate Zombies guide stays at `/`.

## How to use the guide

| Goal | Start here |
| --- | --- |
| Find a room | Search `I-7` or `Songdo Wharf` in the guide. The Bank Branch Vault card should show the matching branch. A pickup link leads to a reported source. The door button opens the target. |
| Decide whether to extract something | Open an item for its reported FOB sell price, current upgrade requirements, trade uses, print costs and level rewards. A missing price means we have no reliable value. |
| Find a particular container | Open `/dmz/loot`, choose Hajin or X01 and narrow it to an area, a container type or both. Open Rigid Synthetics from `/dmz/loot?map=x01&area=Admin+Offices&container=Filing+Cabinet` to see 53 finds in 175 openings. Copying the item link here keeps the selected map, area and container. |
| Plan upgrades | Set completed tiers at `/dmz/upgrades`. Switch between the next tier in each line and every remaining tier. The totals assume you still need to gather the materials. |
| Check seasonal exchanges | `/dmz/items?view=resupply` records the six X01 exchanges as of December 18. Mark completed trades to update the remaining totals. |
| Compare traits | Use `/dmz/traits` for effects and comparisons, then `/dmz/operators#traits` for the planner. |
| Find an operation | Use `/dmz/intel/missions` for the six story starts, gear, reward keys and full reports. Orders still have their own tracker. |

Press `/` to focus the current page’s lookup. `Ctrl+K` opens site search. Records use stable `#key-`, `#item-`, `#trait-` and `#boss-` fragments. The former `/dmz/stash?view=items` and Stash area links still work. Saved entries, completed upgrade tiers and X01 trades use `codwiki-dmz-field-v1` in browser storage. Key marks, print plans, Orders and guide progress remain separate. The guide does not read an account or sync a player’s in-game stash.

## Using the maps

Open `/dmz/hajin` or `/dmz/x01` from Maps. The switch beside the title goes directly to the other map. Keys and Loot finder start with the current zone selected. On a phone, use the grid button beside the title for these shortcuts. On desktop, Escape opens and closes this menu without resetting the view.

Press `/` to search. Down Arrow focuses the first match, Enter opens it and Escape clears a search. On phones, matches appear above the map. After selecting a marker, tap Details below the map to jump to its directions. The full Hajin map still opens in a separate tab. X01 expands in place and searches both floors, including the stacked Deep Vault rooms. Use Copy link to share a selected location.

Select a quick filter for a single category. Open Filters to combine categories using checkboxes, or select Only beside one row. Overview restores the default map. The same symbol identifies a category in the controls and on the map. A white number opens a list ordered by distance from the marker. Groups with eight or more locations have their own search by name, category or grid.

[Hajin](dmz-hajin-registration.md) separates the 16 possible Free Roam and Dynamic Ops starts from the six story starts. A line connects a displaced symbol to its position. On [X01](dmz-x01-sites.md), choose Starts for the reported arrivals on each floor. Double arrows link paired landings inside the facility. The green exit symbols mark extraction points and shafts.

When a mapped area has survey data, its details link to the matching Loot finder sample. A room without its own sample can show the surrounding area, named on the link. A marker that covers two surveyed areas has separate links for each. For example, the Hajin reactor buildings have distinct counts for Reactor 01 and Reactor 02. Counts describe observed containers across the named area. They do not guarantee a drop at the marker.

## Evidence and limitations

The guide uses the [official FOB guide](https://www.callofduty.com/blog/2026/10/call-of-duty-modern-warfare-4-dmz-how-to-play-forward-operating-base-guide), [launch progression](https://www.callofduty.com/blog/2026/10/call-of-duty-modern-warfare-4-ready-for-launch-progression-prestige) and [Season 1 patch notes](https://www.callofduty.com/patchnotes/2026/11/call-of-duty-modern-warfare-4-season-1-patch-notes) for rules and patches. The review is based on published sources. It was not a personal in-game test. Check the dates and evidence links on individual Intel entries for older material.

- The [CODMunity traits](https://codmunity.gg/dmz/traits) table had 97 rows. The review mapped the 60 rows it did not flag as leaked and excluded the other 37. [COD Central’s trait coverage](https://codcentral.net/blog/mw4-dmz-traits/) and existing player reports cover further entries. The resulting guide has 66 base traits and 12 Prestige versions. Minor rolls vary between Operators.
- The [CODMunity item list](https://codmunity.gg/dmz/items) and [loot tracker](https://codmunity.gg/dmz/loot-tracker) each listed 173 items including 35 keys. The index linked to 118 item pages. Those pages supplied 57 item-level records and 17 door descriptions. The 291 item directory entries include 92 separate recipe cards. The printer’s 110 recipes also include 18 craftable materials with their recipes on the material itself.
- A general reference value can differ from the FOB sale price. Sale prices use [COD Central item cards](https://codcentral.net/mw4-dmz/items/) and existing documented prices for Gold Bars and Gold Skulls. Three conflicting rarity labels are shown on the item cards. One-time level rewards stay separate from recipe unlocks. The launch table takes precedence for the four starter recipes where [CODMunity progression](https://codmunity.gg/dmz/progression) differs from the individual pages. Level 34 remains disputed.
- Six [CODMunity crafting](https://codmunity.gg/dmz/crafting) costs differ from the [FOB printer records](https://codcentral.net/blog/mw4-dmz-3d-printer-recipes/). The calculator uses the more complete recipe evidence for Armor Box, Bomb Glider, Disposable Parachute, Door Breacher Charge, Radiation Blockers and Self-Revive Kit. These rows link directly to the evidence. X01 recipes have separate station IDs.
- [COD Central keys](https://codcentral.net/blog/mw4-dmz-keys/), [DMZMap](https://dmzmap.com/keys), [X01 Archive Closet](https://codcentral.net/blog/mw4-dmz-x01-archive-closet-key/) and [player reports on clinics, stations and banks](https://www.reddit.com/r/DMZ/comments/1yhr69i/looting_guide_clinics_fire_stations_banks/) complement existing map reports and videos. The 86 key and lock records cover 99 room or access records. A grid is sometimes an approach or search area. Black Keycard and Police Station Key have no verified door. [Hajin DMZ Keys](https://hajindmzkeys.com/areas/police-stations/) connects the level 19 kit key to station armories, while [PortalSpin](https://portalspin.com/mw4-dmz/keys/police-station-key/) leaves that use open. [CODMunity](https://codmunity.gg/dmz/items/black-keycard) lists The Chemist for the Black Keycard. [Final Exfil](https://finalexfil.com/wiki/mechanic/keys) also records the report without identifying its door. A boss lead, key sighting or single opening cannot guarantee a drop.
- The 34 upgrade tiers use [DMZ FOB Tracker](https://dmzfobtracker.com/upgrades) and [DMZMap](https://dmzmap.com/upgrades). [Squad Up HQ](https://squadup-hq.com/fob.html) and [MobaAura](https://mobaaura.com/mw4/dmz/fob/) support materials-only costs for Vendor I and MIA Recovery I–II. The remaining seven undocumented cash prices stay null. Known cash totals exclude them.
- [COD Central’s event record](https://codcentral.net/blog/mw4-dmz-events/) and [backpack change reports](https://www.reddit.com/r/DMZ/comments/1yln3gg/new_backpack_added_with_xo1_resupply_run/) inform the dated X01 Resupply view. Its December 15–January 5 trades can rotate. Check the event screen before spending anything.
- The weapons screen dates its examples and links to the [CODMunity DMZ builds](https://codmunity.gg/mw4-dmz), [COD Central weapon data](https://codcentral.net/mw4-meta/) and player discussions. Balance patches can change a build’s usefulness.

## Loot data attribution and calculations

Adapted from [MW4 DMZ Loot Table by COD Central](https://codcentral.net/blog/mw4-dmz-loot-data/), licensed under [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). Changes include mapping item names to local IDs, counting an item once per container, grouping by map, area and container type, and calculating observed shares. The license covers the data. No screenshots or streamed footage from that dataset are included.

The pre-season sample covers 10,376 containers on Hajin from October 20 through November 3. The Season 1 data covers 16,682 Hajin and 8,515 X01 openings from November 10–28. Unidentified slots and limited samples make these observed shares unsuitable as guaranteed drop rates. All-area totals include containers with no named area. Generic rarity groups for keys and weapons do not imply a particular named item. A missing row is inconclusive.

The item panels rank container types with at least 30 openings and named areas with at least 40. The map suggestion uses the mapped area and container combination with the most recorded matches, requiring at least ten openings and two finds. The full finder can show smaller samples. An area link only uses a location already on the map.

## Refresh and verify

Normal builds use local data. Crawling is a manual review step. After installing dependencies, run the following from the repository root.

```sh
node scripts/collect-dmz-reference.mjs --details
node scripts/review-dmz-reference.mjs
python scripts/prepare-dmz-loot.py
```

The collector reads public CODMunity tables with a delay between requests. It parses literal data with Acorn without executing downloaded JavaScript. Use `--resume --details` after an interrupted detail pass and `--offline --details` to reprocess cached HTML. Files under `.cache/dmz/` are for review only. Compare the candidate `.cache/dmz/item-levels.mjs` with `shared/dmz-item-levels.mjs`. Review all changed slugs, new trait flags, labels, recipe differences and source dates before promoting facts. The reference, upgrade and event tables in `shared/` are curated. Importing an upstream page never changes them automatically.

The loot preparation script uses Python 3.10+ and its standard library. It downloads the [Season 1 openings](https://codcentral.net/assets/data/mw4-dmz-loot-openings-season-1.csv) and [published totals](https://codcentral.net/assets/data/mw4-dmz-loot-data-season-1.csv), checks all 9,540 published item and container totals, and writes `shared/dmz-loot-counts.mjs`. Use `--offline --check` to compare the checked-in counts against a cached download. Recheck minimum sample rules and snapshot dates when the dataset changes.

Run `npm run build` to regenerate search and desktop navigation, then `npm test`. For browser checks use the optional Playwright setup in `scripts/check-dmz-map-workspace.cjs`. Pass the running site origin to `scripts/check-dmz-field.cjs`, `scripts/check-dmz-markers.cjs`, the routes, flows, acceptance, grid-menu and both map workspace checkers, and `npm run check:seo -- <origin>`.

The overview banner in `public/dmz/field-guide.webp` is original AI-generated illustration. It does not depict a surveyed location. Existing map and item artwork retain their credits in [the item art notes](dmz-item-art.md) and the map documentation.
