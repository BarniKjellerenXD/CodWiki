<script setup lang="ts">
import { dmzStations } from '#shared/dmz.mjs'
import { dmzKeys } from '#shared/dmz-keys.mjs'
import { x01Areas, x01Floors, x01Matches, x01Sources } from '#shared/dmz-x01.mjs'

const icon = dmzStations.find(s => s.id === 'x01')!.icon
const route = useRoute()
const search = ref('')
const keys = dmzKeys.filter(key => key.area === 'x01')
const matches = computed(() => x01Matches(search.value, keys))
const selected = computed(() => x01Areas.find(area => area.id === route.query.area) ?? x01Areas[0]!)
const nearby = computed(() => keys.filter(key => key.rooms.some(room => room.x01Area === selected.value.id)))
const floor = computed(() => selected.value.id === 'power-generators' && route.query.floor === 'vault' ? 'vault' : selected.value.floor)
const visible = computed(() => x01Areas.filter(a => a.floor === floor.value || a.id === 'power-generators'))
const groups = computed(() => [...new Set(visible.value.map(a => a.slot))].map(slot => ({
  slot, areas: visible.value.filter(a => a.slot === slot),
})))
const target = (area: string) => ({
  path: '/dmz/x01', query: area === 'power-generators' ? { area, floor: floor.value } : { area }, hash: '#areas',
})
const first = (id: string) => x01Areas.find(a => a.floor === id)!.id
const entrance = '/dmz/hajin?pin=x01-elevator-entrance#map'
const orders = '/dmz/orders#page-x01-1-5'
</script>

<template>
  <div class="dmz-page x01">
    <DmzPageHead title="X01 Black Site" :icon="icon" status="Extreme threat · Free Roam · Always Contested">
      <p>Choose X01 at the FOB or take the <NuxtLink :to="entrance">Hajin freight elevator near B0</NuxtLink>. Gather everyone inside before transferring. Even from Neutral Hajin, other squads can fight you in X01.</p>
    </DmzPageHead>
    <section id="areas" class="dmz-section">
      <h2>Find an area</h2>
      <p>Match the floor by its landmarks. Squares are approximate. Use the in-game Tac-Map for doors and active exits.</p>
      <label class="lookup">Search both floors
        <input v-model="search" type="search" placeholder="Room, boss, keycard or square" autocomplete="off">
      </label>
      <div v-if="search.trim()" class="matches">
        <p role="status">{{ matches.length ? matches.length + ' matching areas' : 'No matching areas. Try a room name or a shorter search.' }}</p>
        <NuxtLink v-for="a in matches" :key="a.id" :to="target(a.id)" @click="search = ''">{{ a.name }} · {{ a.grid }}</NuxtLink>
      </div>
      <nav aria-label="X01 floor" class="floors">
        <NuxtLink v-for="f in x01Floors" :key="f.id" :to="target(first(f.id))" :aria-current="floor === f.id ? 'true' : undefined">{{ f.name }}</NuxtLink>
      </nav>
      <div class="layout">
        <div>
          <p class="north dmz-mono">↑ North · approximate areas</p>
          <nav class="diagram" aria-label="X01 areas">
            <div v-for="group in groups" :key="group.slot" class="sector" :style="{ gridArea: group.slot }">
              <NuxtLink v-for="a in group.areas" :key="a.id" :to="target(a.id)" :aria-current="selected.id === a.id ? 'location' : undefined">
                <small class="dmz-mono">{{ a.grid }}</small><strong>{{ a.name }}</strong><span>{{ a.hint }}</span>
              </NuxtLink>
            </div>
          </nav>
        </div>
        <article aria-live="polite" class="readout">
          <p class="dmz-mono">{{ selected.grid }} · {{ selected.hint }}</p>
          <h3>{{ selected.name }}</h3>
          <p>{{ selected.detail }}</p>
          <details v-if="nearby.length">
            <summary>Keys in this area ({{ nearby.length }})</summary>
            <NuxtLink v-for="key in nearby" :key="key.id" :to="{ path: '/dmz/stash', hash: '#key-' + key.id }">{{ key.name }}</NuxtLink>
          </details>
          <NuxtLink :to="orders">Track X01 Orders →</NuxtLink>
        </article>
      </div>
    </section>
    <section class="dmz-section">
      <h2>Plan an exit</h2>
      <p>Switch floors on the Tac-Map before committing to a lift. Check around Tech Lab, between Production Assembly and Data Center, south of Motor Pool, or east of the generators. Call the lift and stay inside through extraction.</p>
      <p>With a Staff Emergency Exfil Keycard, look for a shaft near Medical Wing or Cargo Bay. The generator gate has separate requirements. Recheck the live map as the gas timer runs down.</p>
    </section>
    <details class="dmz-section evidence">
      <summary>Sources and grid differences</summary>
      <p>Checked 6 December 2026. The two floors use different map framing. Reports also number the labs inside Deep Vault separately. Ranges show where maps disagree or a room spans squares. The diagram has no door-level pins.</p>
      <ul><li v-for="[name, url] in x01Sources" :key="url"><a :href="url">{{ name }}</a></li></ul>
    </details>
  </div>
</template>

<style scoped>
.x01 p { max-width: 68ch; line-height: 1.55; margin: .65rem 0; }
.x01 a { color: var(--dz-accent); text-decoration: underline; text-underline-offset: .2em; }
.lookup { display: grid; gap: .4rem; margin-top: 1rem; max-width: 32rem; }
.lookup input { background: #101615; border: 1px solid var(--dz-line-strong); color: var(--dz-ink); padding: .75rem; font-size: 1rem; min-width: 0; }
.matches a, .readout a, .evidence a { display: block; padding: .65rem 0; }
.floors { display: flex; gap: .4rem; margin: 1rem 0 .5rem; }
.floors a, .diagram a { border: 1px solid var(--dz-line-strong); background: #141c1b; color: var(--dz-ink); text-decoration: none; padding: .75rem; }
.floors a[aria-current], .diagram a[aria-current] { border-color: var(--dz-accent); background: #362e1f; box-shadow: inset 0 -3px var(--dz-accent); }
.layout { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(16rem, 1fr); align-items: start; gap: 1.25rem; }
.diagram { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); grid-auto-rows: minmax(6rem, auto); gap: .35rem; background: repeating-linear-gradient(0deg, transparent 0 29px, #ffffff0c 29px 30px), repeating-linear-gradient(90deg, #0a100f 0 29px, #ffffff0c 29px 30px); }
.sector { display: grid; gap: .35rem; }
.readout summary { padding: .65rem 0; cursor: pointer; }
.diagram a { display: grid; align-content: start; gap: .25rem; overflow-wrap: anywhere; }
.diagram small, .readout .dmz-mono { color: var(--dz-accent); }
.diagram span, .north { color: var(--dz-muted); font-size: .9rem; }
.readout { padding: 1rem; background: #141c1b; border-left: 3px solid var(--dz-accent); }
.readout h3 { font-size: 1.4rem; font-weight: 700; }
.evidence summary { cursor: pointer; min-height: 44px; font-weight: 650; }
@media (max-width: 760px) {
  .layout { display: flex; flex-direction: column; align-items: stretch; gap: .5rem; }
  .readout { order: -1; padding: .65rem .85rem; }
  .diagram a { padding: .55rem .35rem; font-size: .94rem; }
  .diagram span { display: none; }
  .diagram { grid-auto-rows: minmax(4.8rem, auto); }
}
</style>
