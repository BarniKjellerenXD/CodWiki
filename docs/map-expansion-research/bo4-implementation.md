# Black Ops 4 Zombies maps

Open **Map** in a guide, then choose a floor. Click a room to see its exits and arrival floors. Choose **Directions** for a route from spawn or use **Start here** to change the start. Select **Show on map** in Quick Parts or Full Details to go straight to that step. **Back to guide** restores the step.

| Guide | Plans | Rooms and landings | Pins | Connections | Guide steps | Presets | Pin sets | References |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| [IX](https://codzmwiki.com/guides/bo4-ix#map) | 4 | 27 | 120 | 35 | 29 | 3 | 10 | [Video](https://www.youtube.com/watch?v=dy3DHzd885o) · [Plan](bo4-previews/bo4-ix.png) |
| [Voyage of Despair](https://codzmwiki.com/guides/bo4-voyage-of-despair#map) | 9 | 44 | 215 | 79 | 26 | 8 | 12 | [Video](https://www.youtube.com/watch?v=8hGYETQ89hw) · [Plan](bo4-previews/bo4-voyage-of-despair.png) |
| [Blood of the Dead](https://codzmwiki.com/guides/bo4-blood-of-the-dead#map) | 7 | 42 | 175 | 51 | 44 | 5 | 10 | [Video](https://www.youtube.com/watch?v=zcpc4crEyzc) · [Plan](bo4-previews/bo4-blood-of-the-dead.png) |
| [Classified](https://codzmwiki.com/guides/bo4-classified#map) | 5 | 19 | 100 | 28 | 20 | 4 | 7 | [Video](https://www.youtube.com/watch?v=OVKxASPJQII) · [Plan](bo4-previews/bo4-classified.png) |
| [Dead of the Night](https://codzmwiki.com/guides/bo4-dead-of-the-night#map) | 6 | 45 | 196 | 66 | 40 | 8 | 12 | [Video](https://www.youtube.com/watch?v=P6OHnXQIwCM) · [Plan](bo4-previews/bo4-dead-of-the-night.png) |
| [Ancient Evil](https://codzmwiki.com/guides/bo4-ancient-evil#map) | 3 | 33 | 140 | 52 | 25 | 6 | 11 | [Video](https://www.youtube.com/watch?v=8jovR3YeNng) · [Plan](bo4-previews/bo4-ancient-evil.png) |
| [Alpha Omega](https://codzmwiki.com/guides/bo4-alpha-omega#map) | 3 | 33 | 189 | 50 | 30 | 7 | 11 | [Video](https://www.youtube.com/watch?v=bt3loRgocIk) · [Plan](bo4-previews/bo4-alpha-omega.png) |
| [Tag der Toten](https://codzmwiki.com/guides/bo4-tag-der-toten#map) | 4 | 42 | 231 | 69 | 31 | 9 | 12 | [Video](https://www.youtube.com/watch?v=fBugCQVMZb4) · [Plan](bo4-previews/bo4-tag-der-toten.png) |
| **Total** | 41 | 285 | 1366 | 430 | 245 | 50 | 85 | |

[Build report](bo4-implementation.json) · [Route tests](../../tests/bo4-routes.test.mjs) · [Voyage side view tests](../../tests/cutaway.test.mjs)

The 1,366 pins include 1,111 items, search sites, obstacles and landmarks plus 255 travel endpoints. A bidirectional staircase can have two pins and one connection. Some rooms have multiple landings on a single level, and some names repeat across floors. Candidate pins represent places to search. Players will only see a subset of those items in a given match.

## Using the maps

- **Find a location.** Press `/` or type a HUD name, item, weapon or landmark in the search field. Exact room names put that room and its contents first. Pick a result to open its floor. Numbered markers list the nearby pins. Zoom in to separate them.
- **Filter a run.** The six shortcuts cover power and Pack-a-Punch, perks, weapons, crafting, travel and quests. Shape, color and symbol identify a pin. Open **Filters** to combine types, choose **Only**, select a themed set, or narrow by spawn status and main or side quest. Sets can include both components and their workbench.
- **Track a search.** Mark checked locations and hide them for the rest of the run. The set counter follows the current search. **Start new run** clears checked locations together with that guide’s run progress. Filter preferences are local to the device and map.
- **Follow directions.** Orange lines indicate the next move. Select a step or use the arrows. Read unlocks, one-way warnings and point costs before committing. The planner favors fewer room transitions, with a small penalty for special travel. It does not optimize elapsed time or include the cost of buying every door. Boss waves move the player automatically.
- **Share a spot.** Use **Copy link** on a room or pin. A guide or shared link can highlight a spot even if its category is hidden.

## Voyage of Despair

The selected design combines a stable overhead view, a side view for finding the correct height, and a route with one instruction at a time. The other controls support that combination. These are the options considered and implemented.

| Option | Most useful when | Trade-off and decision |
|---|---|---|
| Aligned overhead plans | Following a hallway or choosing a side of the ship | Default view. The bow always points left and starboard stays above. Unused hull space keeps the decks aligned. |
| Side profile | Finding the vertical relationship between two rooms | Keep as a second view. It compresses port and starboard, so **Open deck** returns to the detailed landing. |
| Stair and drop labels | Choosing a flight without losing the destination | Blue arrows go up and amber arrows go down. Each points at its own departure. Hide them while checking crowded item locations. |
| Ship locator and section jumps | Crossing the long hull on a phone | The small ship shows the current window. Bow, Midships and Stern jump to occupied sections. A tightly grouped machinery floor opens on the three rooms together. |
| HUD and deck search | Seeing the same room name at several heights | Search all landings for the room or use a signed deck number such as `-3 Cargo`. Deck numbers are relative to these plans. |
| Turn-by-turn directions | Walking between rooms on different decks | Use the directed room graph, with separate instructions for returns. Stair landings and one-way drops stay distinct. |
| Conditional fast travel | Comparing a new run with a fully opened ship | Leave travel off until the Artifact. Count the two drain states independently and display the travel cost. Early dismounts are separate destinations. |
| Preset trips and boss waves | Learning an objective before starting the timer | Keep eight entries in Directions, including three approaches across the ship, two drain trips, the four pedestals, one ice route and the five-wave finale. |

### Try these trips

1. From spawn on **+1**, plan **First trip to the Artifact**. At the stern the Sentinel platform is **+2**, the pedestal is **+1**, and the shield bench is **0**.
2. Select **Four Pack-a-Punch pedestals**. The plan takes 34 stops on foot. With the Artifact, fast travel and both drains, the same order takes 11 stops and five 500-point rides. Activate the Grand Staircase pedestal last to start the machine there. See [all eight portals](https://www.youtube.com/watch?v=KASWMIWbJ6Y), [the early dismounts](https://www.youtube.com/watch?v=5-yvUYsOGU0) and [the drain valves](https://www.youtube.com/watch?v=80Xhu9UYoNo&t=30s).
3. Rehearse **Ice sprint · port side** before starting the Sun orb. Face the stern, use the right rail and stay on the top landing by the dome. Descend under the lifeboats, climb the wreckage and cross Aft Decks. This preset follows [one recorded route](https://www.youtube.com/watch?v=38UXtUKgt08&t=367s) through eight ice positions. Other routes can work.
4. For **Eye of Odin · five waves**, enter the orange circle as a team and swim to the underwater socket. After the first survival wave on Poop Deck, the fight moves through Engine Room, State Rooms, Promenade Starboard Deck and back to the stern. The [wave sequence](https://www.youtube.com/watch?v=wk_T29xR8Ug&t=808s) advances manually on the plan.

## Sources and limits

The drawings are original navigation diagrams. Wall lengths, door widths, stairs, furniture and pin positions are approximate. The plans prioritize room order, landmarks and the side of each connection. A line through a room shows the direction of travel. Move around obstacles in play. Some insets expand a small area and use their own orientation. A complete in-game survey is still needed to verify every doorway and spawn.

The primary walkthroughs above and the [Tag tour](https://www.youtube.com/watch?v=T1W2yltkGSc) and [facility clip](https://www.youtube.com/watch?v=zaZ_W8f99rE) were reviewed with frames sampled at two-second intervals, HUD labels, time-coded narration and closer inspection at transitions. Supplementary recordings, community references and the existing guide steps informed the conditional routes and pin groups. Source links appear in the map’s help panel, on individual locations and in each public map folder’s `SOURCE.txt`. Video recordings and third-party illustrations stay outside the site.

| Map | Important route conditions |
|---|---|
| IX | Use the Pit or Flooded Crypt before unlocking the Temple shortcuts. The [elephant arena](https://www.youtube.com/watch?v=N8avDKCDHbk&t=10s) has its own floor plan. |
| Blood of the Dead | Upper cells, infirmary, basement and waterfront use separate plans. Only the [scripted cryopod sequence](https://www.youtube.com/watch?v=mq_qIVd9bGA&t=216s) brings Richtofen back through the lab during the fight. |
| Classified | Ordinary portal destinations cycle. The DEFCON route changes after installation of the signal amplifier. Groom Lake’s debris clears progressively. |
| Dead of the Night | Both spawns meet at the Grand Staircase. The perk statues can move. The [Ruins trap square](https://www.youtube.com/watch?v=PCvxZyaeCkQ&t=740s) is an example of a variable target. |
| Ancient Evil | Pegasus provides the first crossing. The red portals have different outgoing and return points. [Olympus](https://www.youtube.com/watch?v=xRtnUNqiiGY&t=215s) starts on Columns. Use blue pads while both islands are intact. Forest falls first, then Fountain. |
| Alpha Omega | Four of six vents need repairs. A player must place the telepads before using their shortcut. The final fight confines the team to the bunker. |
| Tag der Toten | The facility needs the handle. Orange barriers require dynamite. The planner keeps the timed Golden Pack-a-Punch trip and secret island out of ordinary routes. The [secret return boat](https://www.youtube.com/watch?v=oURWY9-qAsA&t=224s) leads to the station balcony. |

## Maintenance

Edit `scripts/lib/bo4/` and the guide data, then run the commands below from the project root.

```sh
node scripts/build-bo4-maps.mjs
node scripts/generate-catalogue.mjs
npm test
npm run build
```

With a local preview running, make Playwright available to Node and optionally set `CHROMIUM_PATH`. The checks below use fresh browser contexts.

```sh
node scripts/verify-bo4-maps.cjs http://127.0.0.1:3000 .cache/bo4-qa
node scripts/verify-voyage-cutaway.cjs http://127.0.0.1:3000 .cache/bo4-qa
npm run check:seo -- http://127.0.0.1:3000
```

The browser checks decode every floor image, test pin and crossing coordinates against room outlines, check for obstructed controls and exercise search, guide return, filters, checked pins and routes. Use `BO4_LAYOUT_ONLY=1` with a comma-separated list in `BO4_WIDTHS` for a responsive sweep. For new documentation previews copy each full run’s `bo4-*-1440.png` to `bo4-previews/`, omitting the `-1440` suffix.
