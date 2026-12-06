# X01 floor plans · 6 December 2026

The bright perimeter follows the selected floor. The faint footprint behind it shows how the other floor lines up. Hatching marks large obstructions or cutouts visible on the Tac Map. Fine lines pick out partitions, platforms and prominent fixtures. Short parallel treads locate stairs. The interactive layer supplies the selectable markers.

## What changed since 5147d5b

| Area | Corrections to the drawing |
| --- | --- |
| Upper north and east | Split the two projecting Cargo Bay passages into stepped ends. Rebuilt the loading stacks, central bends, gap into Control, east rooms and narrow approach to the three generators. |
| Upper west and center | Refined the west shaft surround, paired crossways, Admin atrium and stair recesses. Redrew the warehouse galleries, staggered southeast bays, central obstructions and neck into Motor Pool. |
| Upper south | Reshaped the cross passage east of Motor Pool, its north stair branch and south spur. Separated the workshop strips, stepped east annex and individual south recesses. |
| Lower north | Rebuilt the diagonal vault approach and junction, north Supply Depot partitions, inset west bays, Pump Station projection and generator connections. |
| Lower center and west | Opened the Medical Wing connection to the road in the drawing. Reworked the road loop, lab outlines, assembly line, side rooms, western recesses and narrow southern return. |
| Lower east | Redrew the Data Center approach, north annex, server groups, middle aisle and stepped east and south projections. Repeated fixtures indicate groups. Individual rack counts and access lanes remain approximate. |
| Deep Vault detail | Both views now use the same 45-degree gallery centered near (297, 220), including the six side bays, end chamber, cross passages and southeast approach. The inset covers x = 175–405 and y = 98–328. Each numbered selection still represents a different elevation within that shared footprint. |

## Evidence and artwork

I reviewed both 3840 × 2160 [Mission Key game captures](https://missionkey.io/mw4/dmz/x01/map/) at full resolution, using the [labeled Cargo Bay shaft view](https://missionkey.io/mw4/dmz/x01/exfil/) to identify the grid. The extraction guide dates to 17 November 2026. The standalone map viewer gives no separate capture date. I compared both 1320 × 1188 [COD Central floor views](https://codcentral.net/blog/mw4-dmz-map/#x01) from the guide updated 4 December 2026. They show another framing of the same game geography. Their agreement checks placement. Door observations and the limits of the stacked vault evidence are in the [registration log](dmz-x01-registration.md).

The SVGs are original CodWiki vector drawings. I measured landmarks, widths and junctions, grouped small structures and drew the lines, fills, hatching, equipment symbols and grid in the existing survey frame. All reference imagery stayed in the research workspace. I found no redistribution grant for those images. Publishing the actual Tac Map captures would require permission covering the game artwork and the captures. The published plans contain only local vector geometry and text.

## Grid and registration

Both plans span 1200 × 1100, with east and south positive. In a Mission Key still, subtract (900, 260) from the pixel position and divide both coordinates by 1.52. On the upper still the first visible vertical grid lines are near pixel columns 904, 1127 and 1350. The first visible horizontal lines are near rows 389, 612 and 835. Lower readings agree within roughly one pixel. The Cargo shaft is in E2 just west of the E/F line. These checks put the northwest corner of B2 at (2.7, 85) with a pitch of 146.7 units. The drawing labels columns B–I and rows 1–8. The outer rows are cropped.

The previous eight stair pairs align across the two floors. A further down-stair symbol sits at approximately (663, 149) in upper Cargo Bay and an up-stair symbol at (690, 129) in lower Supply Depot. Both are in F2. The drawings place each at its observed position. A direct traversal between these offset endpoints remains unverified.

The grid also explains several differences between reported areas and marker squares. The plotted approaches for 106 and 406 sit just south of D2 in D3. The surveillance marker is in D4, east of the reported C squares. The flooded approach is in G3, near the southeast corner of F2. Pump Station spans G3 and H3. These readings refer to the plotted points. A nearby room, a lower level or a reported search area can occupy a different square.

### Second framing

The COD Central grid gives the approximate pixel conversion (130 + 0.897x, 189 + 0.897y), independent of room choices. I checked the following corners against the corresponding full-size views. Pixel readings are rounded to the visible stroke.

| Landmark | Plan x, y | Predicted pixel | Observed pixel |
| --- | --- | --- | --- |
| Upper west Cargo projection, northwest corner | 522, 61 | 598, 244 | 598, 244 |
| Upper generator east projection, northeast corner | 1055, 357 | 1076, 509 | 1076, 509 |
| Upper Admin south spur, southwest corner | 143, 652 | 258, 774 | 258, 773 |
| Upper Motor Pool east annex, southeast corner | 784, 975 | 833, 1064 | 832, 1063 |
| Lower vault end chamber, western corner | 204, 158 | 313, 331 | 313, 331 |
| Lower Pump projection, northwest corner | 935, 191 | 969, 360 | 968, 360 |
| Lower Medical west spur, northwest corner | 128, 519 | 245, 655 | 245, 654 |
| Lower south return, southwest tip | 592, 964 | 661, 1054 | 661, 1053 |

## Visual checks and limits

I rendered the old and new SVGs on the same dark background and compared the two full plans and vault inset at full size and at 380 px. I also inspected enlarged reference sections for the diagonal gallery, road junctions, Admin, Cargo, Motor Pool and server groups. The XML parses, and the X01 registration suite passed. These checks cover the base artwork. The interactive desktop and phone checks cover marker overlap, search, switching and navigation.

Small openings, equipment and intermediate heights remain generalized. Wall gaps cannot establish a usable door, an unlocked route or a current exit. Distinct floor plans inside the Deep Vault still need aligned observations for each stacked level. This review used published game views and included no new live traversal or independent verification of DMZHub tiles.
