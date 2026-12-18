<script setup lang="ts">
import { DMZ_INTEL_CHECKED } from '#shared/dmz-intel.mjs'
import { intelStation, stationEntries } from '#shared/dmz-stations.mjs'
import { storyRuns } from '#shared/dmz-objectives.mjs'
import { KeyRound, MapPin, ArrowRight } from '@lucide/vue'

const station = intelStation('missions')!
const route = useRoute()
const selected = ref(storyRuns[0]!)
function fromHash() {
  const run = storyRuns.find(run => '#run-' + run.id === route.hash)
  if (run) selected.value = run
}
watch(() => route.hash, fromHash)
onMounted(fromHash)
</script>

<template>
  <div class="dmz-page">
    <DmzPageHead title="Missions" :icon="station.icon" :checked="DMZ_INTEL_CHECKED" :status="`${storyRuns.length} story operations · ${stationEntries(station).filter(entry => !('tracked' in entry && entry.tracked)).length} mission guides`">
      <p class="dz-lede">Choose Neutral Hajin for a story run. Use the <NuxtLink to="/dmz/orders">Order tracker</NuxtLink> for tasks you can tick off.</p>
    </DmzPageHead>
    <section class="fg-story" aria-label="Story mission routes">
      <nav aria-label="Story operations">
        <NuxtLink v-for="run in storyRuns" :key="run.id" :id="'run-' + run.id" :to="'#run-' + run.id"
          :aria-current="run.id === selected.id ? 'true' : undefined" @click="selected = run">
          <span class="fg-grid-ref">{{ run.start.squares[0] }}</span> {{ run.name }} <ArrowRight :size="15" />
        </NuxtLink>
      </nav>
      <article :key="selected.id" aria-live="polite">
        <div class="fg-story-intro">
          <DmzMiniMap :squares="selected.start.squares" :label="'Start at ' + selected.start.squares[0]" :to="selected.map" />
          <div>
            <p class="fg-code">{{ selected.location }} · {{ selected.threat.replace(';', ',') }}</p>
            <h2>{{ selected.entry.name }}</h2>
            <p>{{ selected.plan }}</p>
          </div>
        </div>
        <dl class="fg-brief-facts">
          <div><dt>Infil</dt><dd>{{ selected.start.where }}</dd></div>
          <div><dt>Bring</dt><dd>{{ selected.gear }}</dd></div>
          <div><dt>Rewards</dt><dd>{{ selected.reward.replace('; the card lists', '. The card lists') }}</dd></div>
        </dl>
        <div class="fg-story-actions">
          <NuxtLink class="fg-btn accent" :to="selected.map"><MapPin :size="16" />Show start</NuxtLink>
          <NuxtLink class="fg-btn" :to="'/dmz/stash#key-' + selected.key.id"><KeyRound :size="16" />{{ selected.key.name }}</NuxtLink>
          <DmzIntelLink class="fg-link" :id="selected.entry.id">Full intel <ArrowRight :size="15" /></DmzIntelLink>
        </div>
      </article>
    </section>
    <h2 class="fg-section">Mission library</h2>
    <DmzIntelNav />
    <DmzIntelShelf station="missions" />
  </div>
</template>
