<script setup lang="ts">
import { dmzStations } from '#shared/dmz.mjs'
import { hajinPins, hajinReport, hajinReports, hajinRoutes, resolvePinId, HAJIN_MAP_CHECKED } from '#shared/dmz-map.mjs'
import { anySource, videoUrl } from '#shared/dmz-sightings.mjs'
const route = useRoute()
const prisonKeys = { path: dmzStations.find(station => station.id === 'stash')!.route, hash: '#ks-h-14th-political-prison' }
const focusedRoom = computed(() => {
  const report = hajinReport(resolvePinId(String(route.query.pin || '')))
  return route.query.view !== 'threat' && report && 'access' in report && report.access ? report : undefined
})
const pois = hajinPins.filter(pin => pin.layer === 'poi').map(pin => ({
  ...pin, threat: 'threat' in pin && typeof pin.threat === 'string' ? pin.threat : undefined,
}))
const count = (layers: string[]) => hajinPins.filter(pin => layers.includes(pin.layer)).length
const status = `${pois.length} major locations · ${hajinPins.length} map sites · ${hajinReports.length} reports`
const runs = hajinRoutes.map(run => ({
  ...run, from: run.stops[0]!.square, to: run.stops.at(-1)!.square,
  videos: (run.videos || []).map(video => ({
    label: anySource(video.id)?.label as string,
    href: videoUrl(video.id, 'at' in video ? video.at : undefined) as string,
  })).filter(video => video.href),
}))

// A pin link on this page keeps the #map hash, so the router does not scroll; do it here.
function revealMap() {
  nextTick(() => document.getElementById('map')?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }))
}
</script>

<template>
  <main class="map-guide fg-wrap hajin">
    <DmzMapHead zone="hajin" :status="status" />

    <section id="map" class="map-explorer" aria-labelledby="map-title">
      <h2 id="map-title" class="sr-only">{{ focusedRoom ? focusedRoom.name.split(' (')[0] : 'Tac-Map' }}</h2>
      <ClientOnly>
        <DmzTacMap />
        <template #fallback><div class="hz-map-wait dmz-mono">Loading the Tac-Map…</div></template>
      </ClientOnly>
      <div class="map-help">
      <details class="hz-how">
        <summary>Reading markers and search areas</summary>
        <ul>
          <li>Select a building to see the marked spot below its icon. Check the card for roof, area or entrance detail.</li>
          <li>A white number counts nearby sites. Tap the group to see them. A thin line connects a shifted symbol to its map position.</li>
          <li>Tap a category to see it alone. Use Filters to combine categories and save your choices on this device. Overview resets the map.</li>
          <li>A dashed outline marks an approximate location. A question mark means only the area is known.</li>
          <li>Search a grid square such as H6, or use My keys to see rooms for keys marked Held.</li>
          <li>Map checked {{ HAJIN_MAP_CHECKED }}. Select a marker for its location notes and sources.</li>
        </ul>
      </details>
      <NuxtLink v-if="!focusedRoom" class="hz-prison-link" :to="prisonKeys">Browse 14th Political Prison keys and rooms →</NuxtLink>
      </div>
    </section>

    <section class="dmz-section">
      <p class="hz-lede">Choose Neutral for the six <NuxtLink to="/dmz/hajin/map?layer=infil">Story Mission starts</NuxtLink>. Free Roam and Dynamic Ops use <NuxtLink to="/dmz/hajin/map?layer=deploy">16 reported edge starts</NuxtLink> in both Neutral and Contested Hajin. The <NuxtLink :to="{ path: '/dmz/x01' }">X01 Black Site</NuxtLink> always allows combat between squads.</p>
    </section>

    <section id="pois" class="dmz-section" aria-labelledby="pois-title">
      <h2 id="pois-title">Points of interest</h2>
      <ol class="hz-pois">
        <li v-for="poi in pois" :key="poi.id">
          <NuxtLink :to="{ query: { ...route.query, pin: poi.id }, hash: '#map' }" :data-threat="poi.threat?.toLowerCase()" @click="revealMap">
            <DmzMapSymbol layer="poi" :place="poi.id" />
            <span class="hz-name w-semi">{{ poi.name }}</span>
            <span class="hz-where dmz-mono">{{ poi.square }}<template v-if="poi.threat"> · {{ poi.threat }}</template></span>
          </NuxtLink>
        </li>
      </ol>
      <p class="hz-small">Cheongun Village is the casino district. The Tac-Map also names {{ count(['area']) }} smaller places, {{ count(['compound']) }} compounds and {{ count(['fortress']) }} fortresses. Threat is the highest rating the Deep Dive gives any part of the location.</p>
    </section>

    <section id="routes" class="dmz-section" aria-labelledby="routes-title">
      <h2 id="routes-title">Routes</h2>
      <p>Runs from videos, drawn on the Tac-Map as a line with numbered stops. Each route is traced by hand, so the line follows roads only roughly.</p>
      <ul class="hz-routes">
        <li v-for="run in runs" :key="run.id">
          <NuxtLink :to="{ query: { ...route.query, pin: run.id }, hash: '#map' }" @click="revealMap">
            <span class="hz-name w-semi">{{ run.name }}</span>
            <span class="hz-where dmz-mono">{{ run.stops.length }} stops · {{ run.from }} to {{ run.to }}</span>
          </NuxtLink>
          <a v-for="video in run.videos" :key="video.href" class="hz-route-video" :href="video.href" target="_blank" rel="noopener noreferrer">{{ video.label }}<span class="sr-only"> (opens in a new tab)</span></a>
        </li>
      </ul>
    </section>

    <section id="threat" class="dmz-section" aria-labelledby="threat-title">
      <h2 id="threat-title">Threat ratings</h2>
      <div class="hz-threat" aria-hidden="true"><span class="dmz-mono">Low</span><span class="hz-threat-bar" /><span class="dmz-mono">Extreme</span></div>
      <p>These are starting AI threat ratings. A location can contain several ratings, and danger can change during a match. Check the HUD for your current area.</p>
      <p><NuxtLink class="hz-threat-link" :to="{ query: { ...route.query, view: 'threat' }, hash: '#map' }" @click="revealMap">Show AI ratings on the Tac-Map →</NuxtLink></p>
    </section>

    <section id="ground" class="dmz-section" aria-labelledby="ground-title">
      <h2 id="ground-title">On the ground</h2>
      <ul class="hz-facts">
        <li><strong>Weather.</strong> Rain and fog roll through the map.</li>
        <li><strong>Fallout zones.</strong> You need a gas mask to cross them.</li>
        <li><strong>Vehicles.</strong> They run on fuel. Gas stations refuel and repair them.</li>
        <li><strong>Train and tram.</strong> An automated train and tram run across Hajin.</li>
        <li><strong>Traffic.</strong> Enemy convoys and aircraft move around the map, and Lieutenants and Commanders roam it.</li>
      </ul>

    </section>

    <DmzSources />
  </main>
</template>

<style scoped>
.hz-prison-link { display: inline-flex; align-items: center; min-height: 2.75rem; color: var(--dz-accent); font-weight: 650; text-underline-offset: 0.2em; }
.hz-lede { font-size: 1.1875rem !important; color: var(--dz-ink) !important; }
.hz-lede a { color: var(--dz-accent); text-decoration: underline; }
.hz-how { margin: 0.75rem 0 0; max-width: 46rem; color: var(--dz-muted); }
.hz-how summary { min-height: 2.5rem; display: flex; align-items: center; color: var(--dz-ink); font-weight: 600; cursor: pointer; }
.hz-how ul { margin: 0.25rem 0 0; padding-left: 1.1rem; display: grid; gap: 0.35rem; }
.hz-how li { font-size: 0.95rem; }
.hz-map-wait { display: grid; place-items: center; height: clamp(26rem, 72svh, 42rem); border: 1px solid var(--dz-line-strong); border-radius: 18px; background: #0b0d0c; font-size: 0.75rem; letter-spacing: 0.1em; text-transform: uppercase; color: var(--dz-muted); }
.hz-pois { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr)); gap: 0.5rem; }
.hz-pois a { display: flex; align-items: center; gap: 0.75rem; min-height: 3.25rem; height: 100%; padding: 0.5rem 1rem; background: rgba(22, 26, 25, 0.55); border: 1px solid var(--dz-line); color: inherit; text-decoration: none; }
.hz-pois a:hover { border-color: var(--dz-line-strong); background: rgba(233, 230, 214, 0.08); }
.hz-pois a:focus-visible { outline: 2px solid var(--dz-ink); outline-offset: 2px; }
.hz-pois [data-threat='low'] { --hz-t: #a9b39a; }
.hz-pois [data-threat='medium'] { --hz-t: #d8c47c; }
.hz-pois [data-threat='high'] { --hz-t: #e8a04f; }
.hz-pois [data-threat='critical'] { --hz-t: #ef7a5a; }
.hz-pois [data-threat='extreme'] { --hz-t: #ff5468; }
.hz-name { flex: 1; font-size: 1.1875rem !important; font-weight: 600; line-height: 1.2; text-transform: uppercase; letter-spacing: 0.03em; color: var(--dz-ink) !important; }
.hz-where { flex: none; font-size: 0.6875rem; letter-spacing: 0.06em; text-transform: uppercase; color: var(--hz-t, var(--dz-muted)); }
.hz-routes { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.5rem; max-width: 46rem; }
.hz-routes li { display: grid; gap: 0.25rem; }
.hz-routes a:first-child { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem 0.75rem; min-height: 3.25rem; padding: 0.5rem 1rem; background: rgba(22, 26, 25, 0.55); border: 1px solid var(--dz-line); border-left: 3px solid #ff7ac6; color: inherit; text-decoration: none; }
.hz-routes a:first-child:hover { border-color: var(--dz-line-strong); border-left-color: #ff7ac6; background: rgba(233, 230, 214, 0.08); }
.hz-routes a:focus-visible { outline: 2px solid var(--dz-ink); outline-offset: 2px; }
.hz-routes .hz-where { color: #ff7ac6; }
.hz-route-video { justify-self: start; display: inline-flex; align-items: center; min-height: 2.75rem; padding: 0 1rem; color: var(--dz-ink); font-size: 0.95rem; font-weight: 600; text-decoration: underline; text-underline-offset: 0.2em; }
.hz-small { margin-top: 0.875rem !important; font-size: 0.95rem !important; color: var(--dz-muted) !important; }
.hz-threat { display: flex; align-items: center; gap: 0.875rem; max-width: 34rem; margin-bottom: 1rem; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--dz-muted); }
.hz-threat-link { color: var(--dz-ink); font-weight: 600; text-underline-offset: 0.2em; }
.hz-threat-bar { flex: 1; height: 0.5rem; background: linear-gradient(90deg, #a9b39a, #d8c47c 30%, #e8a04f 55%, #ef7a5a 78%, #ff5468); }
.hz-facts { margin: 0; padding: 0; list-style: none; display: grid; gap: 0.5rem; max-width: 46rem; }
.hz-facts li { padding: 0.75rem 1rem; border-left: 2px solid var(--dz-line-strong); background: rgba(22, 26, 25, 0.4); }
.hz-facts strong { color: var(--dz-ink); }
</style>
