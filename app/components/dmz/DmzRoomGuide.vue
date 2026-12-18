<script setup lang="ts">
import { hajinMap, hajinPin, hajinReport, mapSources } from '#shared/dmz-map.mjs'
import { keyOfReport } from '#shared/dmz-keys.mjs'
import { intelSourceSite } from '#shared/dmz-intel.mjs'
import { placeLink } from '#shared/dmz-stations.mjs'

const props = defineProps<{ id: string, onMap?: boolean, compact?: boolean }>()
// Only access reports use the room guide. Their pickup and evidence fields
// supplement the common location fields returned by the map index.
type AccessReport = NonNullable<ReturnType<typeof hajinReport>> & {
  key?: string, checked: string, note?: string,
  access: { prerequisite?: string, pickup: string, evidence: string },
}
const report = computed(() => hajinReport(props.id) as AccessReport)
const key = computed(() => keyOfReport(props.id)!)
const prior = computed(() => keyOfReport(report.value.access.prerequisite))
const sources = computed(() => report.value.sources.flatMap((id: string) => {
  const source = mapSources[id as keyof typeof mapSources]
  return source && 'url' in source ? [source] : []
}))
const { state, setMark, saveError } = useDmzKeys()
const mark = computed(() => state.value.marks[key.value.id])
const scope = computed(() => report.value.gridOnly
  ? `Approximate · square ${report.value.squares.join(' / ')}`
  : report.value.precision === 'near' ? `Approximate approach · ${report.value.square}`
  : `Mapped building · ${hajinPin(report.value.anchor).name} · ${report.value.square}`)
</script>

<template>
  <div class="rg" :class="{ 'rg--compact': compact }">
    <p class="rg-scope dmz-mono" :class="{ 'rg-rough': report.gridOnly || report.precision === 'near' }">{{ scope }}</p>
    <dl class="rg-facts">
      <div><dt>Opens with</dt><dd class="rg-item">{{ report.key || 'Key requirement disputed' }}</dd></div>
      <div><dt>Find the door</dt><dd>{{ report.where }}</dd></div>
      <div v-if="!compact"><dt>{{ !report.key ? 'Access reports' : report.key.startsWith('K9') ? 'Get the cores' : 'Get the key' }}</dt>
        <dd>{{ report.access.pickup }}
          <NuxtLink v-if="prior" class="rg-prior" :to="`/dmz/stash#key-${prior.id}`">Find {{ prior.name }} →</NuxtLink>
        </dd>
      </div>
    </dl>
    <template v-if="!compact">
      <div class="rg-actions">
        <NuxtLink v-if="!onMap" class="rg-map" :to="placeLink(id)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z M9 4v14 M15 6v14" /></svg>Show on map
        </NuxtLink>
        <div class="rg-marks" role="group" :aria-label="`Track ${key.name}`">
          <button v-for="value in ['held', 'used'] as const" :key="value" type="button" :aria-pressed="mark === value" @click="setMark(key.id, value)">
            {{ value === 'held' ? 'Held' : 'Used' }}
          </button>
        </div>
        <NuxtLink v-if="onMap" :to="`/dmz/stash#key-${key.id}`" class="rg-tracker">Key tracker →</NuxtLink>
      </div>
      <p v-if="saveError" role="status">Your browser could not save this mark.</p>
      <div class="rg-evidence">
        <p>{{ report.access.evidence }}<template v-if="sources[0]"> · <a :href="sources[0].url" :title="sources[0].label">{{ intelSourceSite(sources[0]) }}</a></template> · Checked {{ report.checked }}</p>
        <details :key="id">
          <summary>Sources and location notes</summary>
          <p v-if="report.gridOnly">The outline covers the reported search square. The entrance has no surveyed position.</p>
          <p v-else-if="report.precision === 'near'">The key marks a likely approach based on the reported landmark and grid. Use the room sign to confirm the door.</p>
          <p v-else>The castle marks the Citadel fortress. The interior doors have no surveyed positions.</p>
          <p v-if="report.note">{{ report.note }}</p>
          <ul>
            <li v-if="report.precision === 'building' && hajinMap.sources[0]">Fortress marker · <a :href="hajinMap.sources[0].url">Activision’s Hajin Tac Map</a></li>
            <li v-for="source in sources" :key="source.url"><a :href="source.url">{{ source.label }}</a></li>
          </ul>
          <DmzIntelLink v-if="key.intel" :id="key.intel">Intel entry →</DmzIntelLink>
        </details>
      </div>
    </template>
  </div>
</template>

<style scoped>
.rg { display: grid; gap: .85rem; min-width: 0; color: var(--dz-ink); font-family: var(--fg-body, system-ui, sans-serif); }
.rg .rg-scope { display: flex; align-items: center; gap: 0.5rem; margin: 0; color: var(--dz-accent); font-size: 0.76rem; letter-spacing: 0.045em; }
.rg-scope::before { content: ''; flex: none; width: 0.58rem; height: 0.58rem; border: 2px solid currentColor; transform: rotate(45deg); }
.rg .rg-rough { color: var(--dz-teal); }
.rg-rough::before { transform: none; border-style: dashed; }
.rg-facts { display: grid; gap: 0.7rem; margin: 0; }
.rg-facts dt { font-size: 0.72rem; font-weight: 700; letter-spacing: 0.065em; text-transform: uppercase; color: var(--dz-muted); }
.rg-facts dd { margin: 0.12rem 0 0; font-size: 1rem; line-height: 1.42; color: var(--dz-ink); }
.rg-item { font-weight: 650; }
.rg-prior { display: block; width: fit-content; margin-top: 0.25rem; text-underline-offset: 0.18em; }
.rg-actions, .rg-marks { display: flex; flex-wrap: wrap; align-items: center; gap: 0.45rem; }
.rg-actions { gap: 0.5rem 0.8rem; }
.rg .rg-map, .rg-marks button { display: inline-flex; align-items: center; justify-content: center; gap: 0.45rem; min-height: 2.75rem; padding: 0 0.85rem; border: 1px solid var(--dz-line-strong); border-radius: 0.5rem; font: inherit; font-weight: 650; }
.rg .rg-map { background: var(--dz-accent); color: var(--dz-bg); border-color: var(--dz-accent); text-decoration: none; }
.rg-map svg { width: 1.05rem; height: 1.05rem; fill: none; stroke: currentColor; stroke-width: 1.8; }
.rg-marks button { background: transparent; color: var(--dz-ink); cursor: pointer; }
.rg-marks button[aria-pressed='true'] { color: var(--dz-bg); background: var(--dz-green); border-color: var(--dz-green); }
.rg-tracker { font-size: 0.9rem; }
.rg-evidence { padding-top: 0.6rem; border-top: 1px solid var(--dz-line); }
.rg .rg-evidence p, .rg .rg-evidence li, .rg-evidence summary { margin: 0; font-size: 0.85rem; line-height: 1.5; color: var(--dz-muted); }
.rg-evidence summary { width: fit-content; padding: 0.45rem 0; color: var(--dz-ink-2); cursor: pointer; }
.rg-evidence ul { padding-left: 1.25rem; margin: 0.4rem 0; }
.rg-evidence a { color: var(--dz-accent); text-decoration: underline; text-underline-offset: 0.17em; overflow-wrap: anywhere; }
.rg :is(a, button, summary):focus-visible { outline: 2px solid var(--dz-accent); outline-offset: 2px; }
.rg--compact, .rg--compact .rg-facts { gap: 0.4rem; }
</style>
