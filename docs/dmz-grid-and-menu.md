# Map coordinates and DMZ station menu

Reviewed 6 December 2026. This follows the [X01, Stash and text review](dmz-x01-preview.md). That review links the location evidence, original artwork notes and earlier section checklist.

## Reading the grid

- **Hajin** uses the existing Tac Map calibration, A–J and 1–9. The special B0 reference remains local to the northern approach. It does not establish a full extra row. The existing Grid squares toggle controls the edge labels and grid lines together.
- **X01** uses the [measured floor grid](dmz-x01-floor-upgrade.md), B–I and 1–8 within the drawing. The upper and lower views share an origin. The Deep Vault inset uses the corresponding part of the lower grid. Its stacked levels still share an outline.
- Letters and numbers follow the visible portions of the registered cells through zoom, pan, resize and floor changes. They ignore pointer input. Placement takes account of the open panel, phone dock, map controls and cutouts. A very narrow sliver of a cell or a crowded edge can have no room for another legible label. Pan or zoom to bring more of the cell into view. Blank space outside the registered map has no inferred coordinates.

## Opening the station menu

Press Escape on a DMZ page, including the separate Hajin map tab or expanded X01. The same station screen used on the DMZ landing page opens over the current view. Press Escape again or use Close menu to return. Selecting a different station navigates there. The landing page already shows the menu.

The desktop sidebar and phone dock have a **DMZ menu** action. In the borderless Hajin tab, open Filters to find it in the map panel. On expanded X01, open Filters and choose DMZ menu. That dismisses the filter editor and keeps the applied layers. If a dialog such as Filters, an illustration or Settings is already open, Escape dismisses that dialog first. Use the expand button to leave the expanded X01 view.

## Checks

`scripts/check-dmz-grid-menu.cjs` compares station links with the landing page, exercises the keyboard and pointer or touch actions, checks focus restoration and retained map state, projects the reference grids against the rendered artwork, and drags from the labels. It covers desktop, two portrait widths and phone landscape. The existing X01, route, workspace and progress suites cover the other flows. Browser phone tests use Chromium emulation.
