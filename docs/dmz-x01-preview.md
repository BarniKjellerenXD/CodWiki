# X01, Stash and map text review

Reviewed 6 December 2026 against the previous feature preview at `5147d5b`. The [route audit](dmz-audit-2026-12-06.md) and [previous review](dmz-follow-up.md) cover the earlier section-wide work. The records below supersede their X01 and image coverage counts.

| Checked | Change | Evidence or remaining gap |
| --- | --- | --- |
| X01 upper, lower and Deep Vault | Redrew both registered plans, detailed the vault inset, added the in-game grid and faint opposite-floor context. | [Measurements and eight landmark comparisons](dmz-x01-floor-upgrade.md). The match is for those landmarks. Small partitions and level changes are simplified. The five vault selections share one observed footprint. |
| Location coverage | Added 31 facilities to the previous 16. Ten resupply points, five encounters, seven objective sites, four loot locations, two exits, one Bounty Station, one observed start and the Archive Closet search area. Six previously plotted key approaches remain separate. | [Coordinates, dates, sources and certainty](dmz-x01-sites.md). Five stacked vault targets are reached through the vault detail. Not every facility is a simultaneous pin. |
| Grid and floor links | Corrected the plotted squares for 106 and 406 to D3, surveillance to D4 and flooded barracks to G3. Retained older grid aliases. The generator console and power supply open different floors. Boss Board links to reported sightings. Argonaut opens its collection vicinity. | Archive Closet points to upstairs server rooms in H5. Its precise door, several consoles and exact crank position remain unresolved. The east I3 lift is mentioned without a pin because reports disagree on the floor. Only one start is registered. Bosses move. |
| Floor navigation | Both floors support pan, zoom, Fit, expansion, search, four quick filters and twelve selectable layers. Only can switch to the other floor if needed. Layer choices persist locally and explicit links take precedence. Auto reveals detail on zoom. Crowded symbols open a location list. | Eight stair pairs align. The additional offset F2 symbols appear separately. Switching floors keeps position and implies no verified path between those two endpoints. Counts describe layer membership, so a shaft can count under both Keys and Exits. |
| Keys, loot and Printer | Added 58 enlargeable illustrations with per-item reference links. Search accepts current and older room grids. | [Item artwork, references, exclusions and reuse checks](dmz-item-art.md). The illustrations are approximate. |
| Hajin and navigation text | Restored normal-width type on map controls, map prose and station labels. Kept numeric counts legible and the inline toolbar on one line at the reported desktop width. | No Hajin coordinates or threat data changed in this pass. The [clinic review](dmz-hajin-registration.md) and [threat notes](dmz-threat-registration.md) still apply. The inherited Hajin image needs a documented reuse grant or replacement. |
| Compatibility | Retained legacy links, progress IDs, borderless Hajin map, SEO and non-DMZ data. | Tests cover stored IDs and progress. Physical phones, console gameplay and live match rotations were unavailable. DMZHub's interactive X01 switch challenged access, so it supplies no independent pixel validation here. |

## Repeatable checks

Run the Node suite and production build. Against the built origin run the scripts below using Chromium. The workspace script accepts PLAYWRIGHT_MODULE, CHROMIUM_BIN and an optional DMZ_SHOTS directory. Inspect the pictures as well as the assertions.

- `scripts/check-dmz-x01-workspace.cjs` covers 1362×723 desktop, 320×620 and 390×844 touch portraits and 844×390 landscape. It tests layer selection, persistence, grouping, cross-floor searches, expansion, Escape, thumbnail details and the Hajin toolbar.
- `scripts/check-dmz-acceptance.cjs` covers clinic and legacy pins, threat, touch zoom, approaches, vault levels, stairs and handoffs.
- `scripts/check-dmz-flows.cjs`, `scripts/check-dmz-map-workspace.cjs` and `scripts/check-dmz-routes.cjs` cover saved progress, Orders, keys, Bank and fire filters, borderless and fullscreen map paths, and route widths.
- `scripts/capture-dmz-comparison.cjs` captures matching clinic, threat and lookup states on successive builds.
