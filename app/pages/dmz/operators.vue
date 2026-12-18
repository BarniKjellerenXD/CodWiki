<script setup lang="ts">
import { dmzStations } from '#shared/dmz.mjs'
import { dmzIntel } from '#shared/dmz-intel.mjs'
import { dmzOperatorRoster, dmzOperatorSources } from '#shared/dmz-operators.mjs'
import { intelEntry } from '#shared/dmz-stations.mjs'
import { traitList, traitRules } from '#shared/dmz-traits.mjs'

// Operators station: the trait trees drawn like the in-game screen, with the
// build planner and fork cards (the mix chosen in /dmz/lab/traits), the trait
// rules, then the Operator rules: Active Duty, MIA and Dog Tags.
const icon = dmzStations.find(station => station.id === 'operators')!.icon
const overview = intelEntry('trait-trees')
const keyRules = ['Points per Operator', 'Tree cap', 'Branch rule', 'Minors are random', 'Permanence and respec']
  .map(label => traitRules.find(rule => rule.label === label)!)
const moreRules = traitRules.filter(rule => !keyRules.includes(rule))
const shown = new Set(['trait-trees', ...traitList.map(trait => 'intel' in trait && trait.intel).filter(Boolean)])
const loose = dmzIntel.filter(entry => entry.category === 'traits' && !shown.has(entry.id) && !entry.type?.startsWith('Trait tree'))
const operatorRules = dmzIntel.filter(entry => entry.category === 'operators')
const rosterQuery = ref('')
const roster = computed(() => {
  const terms = rosterQuery.value.toLowerCase().trim().split(/\s+/).filter(Boolean)
  return dmzOperatorRoster.filter(operator => {
    const summary = [operator.name, operator.access, operator.faction, operator.unlock, operator.note].join(' ').toLowerCase()
    return terms.every(term => summary.includes(term))
  })
})
</script>

<template>
  <div class="dmz-page">
    <DmzPageHead title="Operators" :icon="icon">
      <p class="dz-lede">Look up an Operator’s unlock, then plan how to spend their 18 Trait Points.</p>
    </DmzPageHead>
    <nav class="tt-jump" aria-label="On this page">
      <NuxtLink to="/dmz/traits">All traits and effects</NuxtLink>
      <NuxtLink to="#roster">Roster and unlocks</NuxtLink>
      <NuxtLink to="#traits">Trait planner</NuxtLink>
      <NuxtLink to="#trait-rules">Trait and Prestige rules</NuxtLink>
      <NuxtLink to="#operators">Active Duty and MIA</NuxtLink>
    </nav>

    <section id="traits" class="dz-group" aria-labelledby="traits-title">
      <header class="dz-group-head">
        <h2 id="traits-title" class="dz-h2">Trait planner</h2>
        <p>Choose a tree and tap a node to inspect its effect. <DmzIntelLink v-if="overview" :id="overview.id" anchor class="tt-more">How traits work</DmzIntelLink></p>
      </header>
      <DmzTraitsBoard planner />
    </section>

    <section id="trait-rules" class="dz-group" aria-labelledby="trait-rules-title">
      <header class="dz-group-head"><h2 id="trait-rules-title" class="dz-h2">Trait rules</h2></header>
      <dl class="tt-rules">
        <div v-for="rule in keyRules" :key="rule.label"><dt class="dmz-mono">{{ rule.label }}</dt><dd>{{ rule.value }}</dd></div>
      </dl>
      <details class="tt-all">
        <summary>Prestige requirements, MIA, and additional rules</summary>
        <dl>
          <div v-for="rule in moreRules" :key="rule.label">
            <dt>{{ rule.label }}</dt>
            <dd>{{ rule.value }}</dd>
          </div>
        </dl>
        <DmzGuideSources :ids="traitRules.flatMap(rule => rule.sources)" />
      </details>
    </section>

    <section v-if="loose.length" class="dz-group" aria-labelledby="loose-title">
      <details class="tt-all tt-other">
        <summary id="loose-title">Additional trait field reports</summary>
        <ul class="dz-rows"><li v-for="entry in loose" :key="entry.id"><DmzIntelRow :entry="entry" summary /></li></ul>
      </details>
    </section>
    <section id="operators" class="dz-group" aria-labelledby="operators-title">
      <header class="dz-group-head">
        <h2 id="operators-title" class="dz-h2">Active Duty and MIA</h2>
        <p>Start with two Active Duty slots, or three with Vault Edition. DMZ level 15 opens another slot. A successful exfil can level up that Operator’s Dog Tag and grant Trait Points.</p>
      </header>
      <ul class="dz-rows"><li v-for="entry in operatorRules" :key="entry.id"><DmzIntelRow :entry="entry" summary /></li></ul>
    </section>

    <section id="roster" class="dz-group" aria-labelledby="roster-title">
      <header class="dz-group-head">
        <h2 id="roster-title" class="dz-h2">Roster and unlocks</h2>
        <p>Use any of the launch Operators you’ve unlocked in Campaign, Multiplayer or DMZ. Seasonal variants and bundles can add other unlock paths.</p>
      </header>
      <label class="tt-search">
        <span class="sr-only">Search Operator unlocks</span>
        <input v-model="rosterQuery" type="search" placeholder="Find an Operator or unlock" autocomplete="off" spellcheck="false">
      </label>
      <p v-if="rosterQuery.trim()" class="tt-search-status" role="status">{{ roster.length }} matching {{ roster.length === 1 ? 'Operator' : 'Operators' }}</p>
      <ul v-if="roster.length" class="tt-roster">
        <li v-for="operator in roster" :key="operator.name">
          <h3>{{ operator.name }}</h3>
          <p class="tt-roster-access">{{ operator.access }}<template v-if="operator.faction"> · {{ operator.faction }}</template></p>
          <p>{{ operator.unlock }}</p>
          <p v-if="operator.note" class="tt-roster-access">{{ operator.note }}</p>
        </li>
      </ul>
      <p v-else class="tt-search-status">Try an Operator name, mode, or unlock like “DMZ level 19”.</p>
      <details class="tt-all">
        <summary>Season 1 Reloaded skins and DMZ+ benefits</summary>
        <p>After completing all 100 tiers of the paid Season 1 Battle Pass, its bonus pages open skins for Blix, Velikan, Min-Hee, Oh-Ji, Simone, Luca, Valen and Dallas. Armory and Store availability can change.</p>
        <p>The Mrs. Klaus bundle advertises Valen’s Snow Queen skin. The Mirage bundle advertises Kal’s Blank Slate skin, the Die Hard Pro DMZ+ Prestige Trait, an extra Active Duty slot, and the Ballistic Gel Armor Survival Kit.</p>
      </details>
      <details class="tt-all">
        <summary>Sources</summary>
        <p>Roster sources checked 6 Dec 2026. Gunther’s exact Store release and the full rotation of paid skins are unverified.</p>
        <ul class="tt-sources">
          <li v-for="source in dmzOperatorSources" :key="source.url"><a :href="source.url" target="_blank" rel="noopener noreferrer">{{ source.label }}</a> <span v-if="source.date">{{ source.date }}</span></li>
        </ul>
      </details>
    </section>
  </div>
</template>

<style scoped>
.tt-more { color: var(--dz-ink) !important; text-underline-offset: 0.2em; }
.tt-jump { display: flex; flex-wrap: wrap; gap: 0.25rem 1rem; margin-top: 0.75rem; }
.tt-jump a { display: inline-flex; align-items: center; min-height: 2.75rem; color: var(--dz-ink) !important; text-decoration: underline; text-underline-offset: 0.2em; }
.tt-jump a:focus-visible, .tt-all a:focus-visible, .tt-all summary:focus-visible { outline: 2px solid var(--dz-accent); outline-offset: 3px; }
.tt-rules { display: grid; grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr)); gap: 0.5rem; margin: 0; }
.tt-rules > div { padding: 0.625rem 0.875rem; border: 1px solid var(--dz-line); border-radius: 12px; background: rgba(20, 24, 23, 0.7); }
.tt-rules dt { font-size: 0.625rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--dz-teal); }
.tt-rules dd { margin: 0.125rem 0 0; color: #e3e0d0; font-size: 0.95rem; }
.tt-all { margin-top: 0.75rem; }
.tt-all > summary { align-content: center; min-height: 2.75rem; cursor: pointer; font-weight: 650; color: var(--dz-ink); }
.tt-all > p { max-width: 70ch; color: var(--dz-ink-2); }
.tt-all dl { display: grid; gap: 0.625rem; margin: 0.25rem 0 0.5rem; }
.tt-all dt { display: flex; align-items: center; gap: 0.5rem; color: #f3f1e5; font-weight: 600; }
.tt-all dd { margin: 0.125rem 0 0; max-width: 52rem; color: #dcd9cb; font-size: 0.95rem; }
.tt-search { display: block; max-width: 24rem; margin: 0.75rem 0; }
.tt-search input { width: 100%; min-height: 2.75rem; padding: 0.5rem 0.75rem; border: 1px solid var(--dz-line-strong); border-radius: 8px; color: var(--dz-ink); background: #101412; font: inherit; }
.tt-search input:focus-visible { outline: 2px solid var(--dz-accent); outline-offset: 2px; }
.tt-search-status { margin: 0.25rem 0 0.75rem; color: var(--dz-ink-2); }
.tt-roster { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr)); gap: 0 1rem; list-style: none; margin: 0; padding: 0; }
.tt-roster li { min-width: 0; padding: 0.75rem 0; border-top: 1px solid var(--dz-line); }
.tt-roster h3 { margin: 0; color: var(--dz-ink); font-size: 1rem; }
.tt-roster p { margin: 0.2rem 0 0; color: var(--dz-ink-2); font-size: 0.9rem; }
.tt-roster .tt-roster-access, .tt-sources span { color: var(--dz-muted); font-size: 0.82rem; }
.tt-sources { padding-left: 1.25rem; }
.tt-sources li { margin-block: 0.5rem; }
.tt-sources a { color: var(--dz-ink) !important; text-underline-offset: 0.2em; }
</style>
