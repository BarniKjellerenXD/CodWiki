<script setup lang="ts">
import { dmzBriefingSections, dmzStations } from '#shared/dmz.mjs'
import { DMZ_INTEL_CHECKED } from '#shared/dmz-intel.mjs'
const icon = dmzStations.find(station => station.id === 'briefing')!.icon
const title = (id: string) => dmzBriefingSections.find(section => section.id === id)!.title
const sources = [
  'mw4-season-1-patch-notes', 'mw4-season-1-reloaded', 'mw4-season-1-announcement',
  'callofduty-call-of-duty-modern-warfare', 'callofduty-call-of-duty-modern-warfare-2', 'callofduty-call-of-duty-modern-warfare-13',
  'callofduty-call-of-duty-modern-warfare-11',
]
</script>

<template>
  <div class="dmz-page">
    <DmzPageHead title="How DMZ works" :icon="icon" :checked="DMZ_INTEL_CHECKED" status="Season 1 Reloaded" />
    <section class="fg-first" aria-label="First deployment">
      <div><span class="fg-code">01 · Deploy</span><h2>Start in Neutral Hajin</h2><p>Pick a story objective and find the start before you load in.</p><NuxtLink class="fg-link" to="/dmz/intel/missions">Choose a mission →</NuxtLink></div>
      <div><span class="fg-code">02 · Loot</span><h2>Keep upgrade materials</h2><p>For your first stash upgrade, keep 10 Rigid Synthetics and 10 Electronic Sensors.</p><NuxtLink class="fg-link" to="/dmz/upgrades#upgrade-stash">Check your stash →</NuxtLink></div>
      <div><span class="fg-code">03 · Extract</span><h2>Get your gear home</h2><p>Check your extraction options early. Spend any new Dog Tag points after you get back.</p><NuxtLink class="fg-link" to="/dmz/intel?need=exfil">Review extraction →</NuxtLink></div>
    </section>

    <nav class="br-contents" aria-label="On this page">
      <a v-for="section in dmzBriefingSections" :key="section.id" :href="`#${section.id}`" class="w-semi">{{ section.title }}</a>
    </nav>

    <section id="overview" class="dmz-section">
      <h2>{{ title('overview') }}</h2>
      <p>DMZ is the extraction mode included with Modern Warfare 4. Deploy into <NuxtLink to="/dmz/hajin">Hajin</NuxtLink> or <NuxtLink to="/dmz/x01">X01</NuxtLink>, take on objectives and extract with what you find. Between deployments you return to the Forward Operating Base (FOB).</p>
      <p>DMZ launched on October 23 for PS5, Xbox Series X|S, Nintendo Switch 2, and PC through Battle.net, Steam and the Xbox app.</p>
    </section>

    <section id="lobbies" class="dmz-section">
      <h2>{{ title('lobbies') }}</h2>
      <p>Choose a lobby when you deploy to Hajin. Dynamic Ops, Free Roam, Orders and Side Ops are available in both.</p>
      <dl class="br-facts">
        <div><dt class="dmz-mono">Neutral PvE</dt><dd>Other Operators are friendly. Choose Neutral for Story Missions. Squad Fill gives no priority to the squad size you select.</dd></div>
        <div><dt class="dmz-mono">Contested PvP</dt><dd>Squads can fight or cooperate with each other. Matchmaking still tries to group solos with solos, duos with duos and trios with trios.</dd></div>
      </dl>
      <p><strong>X01 is always Contested.</strong> PvP is active whether you enter from the FOB or through Hajin, including from a Neutral lobby.</p>
      <p>In both zones, Contested deployments grant 20% extra Player and Weapon XP, Danger Pay, higher Lieutenant weapon and key drop rates, and better rewards in rare containers. Neutral extraction pays less for Lieutenant Dog Tags.</p>
      <p>Solo players get a Stealth Meter. Proximity chat lets nearby squads hear you.</p>
      <p>Your stash persists between matches. You can retire or prestige Operators.</p>
    </section>

    <section id="fob" class="dmz-section">
      <h2>{{ title('fob') }}</h2>
      <p>The FOB is the hub you walk around before and after each extraction. It is organised as stations and grows to more than a dozen as you level up.</p>
      <p>The first stations are Deploy, Operators (Active Duty), Stash and Loadout, DMZ Orders, the Firing Range and Survival Kits. Later stations unlock with your DMZ level: the 3D Printer at level 2, the Vendor at 5, the Gunsmith at 10 and the Dog Tag Case at 20. Activision lists two completed Orders for the Boss Board. COD Central saw it open after two full pages. Check the station if it is still locked.</p>
    </section>

    <section id="operators" class="dmz-section">
      <h2>{{ title('operators') }}</h2>
      <p>Each Active Duty Operator carries their own backpack and loadout. You start with 2 Active Duty slots. A 3rd unlocks through DMZ level, and the Vault Edition starts with 3.</p>
      <p>An Operator who dies goes MIA. You can recover them for DMZ Cash, but they come back without their gear.</p>
      <dl class="br-facts">
        <div><dt class="dmz-mono">Dog Tags</dt><dd>18 levels, from Steel to Onyx III. Each level gives 1 trait point.</dd></div>
        <div><dt class="dmz-mono">Trait trees</dt><dd>Warfighter, Scout and Survivalist.</dd></div>
        <div><dt class="dmz-mono">Prestige</dt><dd>Operator Prestige grants permanent Prestige Traits.</dd></div>
        <div><dt class="dmz-mono">DMZ level</dt><dd>1 to 70. The After Action Report rates each run.</dd></div>
      </dl>
    </section>

    <section id="missions" class="dmz-section">
      <h2>{{ title('missions') }}</h2>
      <dl class="br-facts">
        <div><dt class="dmz-mono">DMZ Orders</dt><dd>Structured directives you pick up at the FOB (<DmzIntelLink id="dmz-orders">how they work</DmzIntelLink>). Tick off their tasks on the DMZ Orders station.</dd></div>
        <div><dt class="dmz-mono">Story Missions</dt><dd>Replayable missions on shared servers in Neutral Hajin deployments.</dd></div>
        <div><dt class="dmz-mono">Dynamic Ops</dt><dd>Multi-step tasks that reward DMZ XP, $10,000–$20,000 and a supply drop. Pick one on the Deploy screen or find a Dynamic Ops phone in Hajin.</dd></div>
        <div><dt class="dmz-mono">Side Ops</dt><dd>Optional field activities such as recovering a lost supply drop, activating a UAV Tower or clearing a compound. The cash reward is $2,000.</dd></div>
        <div><dt class="dmz-mono">Free Roam</dt><dd>Deploy without an assigned mission. You can still work on Orders and pick up activities in the field.</dd></div>
      </dl>
    </section>

    <section id="threats" class="dmz-section">
      <h2>{{ title('threats') }}</h2>
      <p>Every area of Hajin has a threat rating from Low to Extreme, and the AI escalates as your own threat level rises. Expect Juggernauts, tanks, drone swarms, Elite Strike Teams and Deathstalker helicopters, plus convoys and aircraft crossing the map.</p>
      <p>Lieutenants and Commanders appear in both zones. The <NuxtLink to="/dmz/boss-board">Boss Board</NuxtLink> sells one-deployment Lieutenant intel and provides Commander intel for free. Extract with a Lieutenant’s Dog Tag Case to progress the board. In Contested, carrying a case can reveal your position.</p>
    </section>

    <section id="economy" class="dmz-section">
      <h2>{{ title('economy') }}</h2>
      <p>DMZ Cash pays for Gunsmith attachments, rotating Vendor stock, intel, bounty reduction and MIA recovery. The Bank starts at $100,000. The first two upgrades raise it to $250,000 and then $500,000.</p>
      <p>The FOB <NuxtLink to="/dmz/printer">3D Printer</NuxtLink> crafts gear and permanent upgrades. X01 has a field printer. Extract with a Weapon Manual to unlock weapon purchasing at the Gunsmith.</p>
      <p>Outside Story Missions, the <DmzIntelLink id="scavenger-bonus">Scavenger Bonus</DmzIntelLink> can pay cash after a failed extraction based on loot value and time spent in the deployment.</p>
    </section>

    <section id="timeline" class="dmz-section">
      <h2>{{ title('timeline') }}</h2>
      <ol class="br-timeline">
        <li><span class="dmz-mono">16 Oct 2026</span>Campaign early access.</li>
        <li><span class="dmz-mono">20 Oct 2026</span>DMZ early access for digital pre-orders of the Standard or Vault Edition.</li>
        <li><span class="dmz-mono">23 Oct 2026</span>Full launch.</li>
        <li><span class="dmz-mono">6 Nov 2026</span>Season 1 added the X01 black site and new DMZ Orders tied to it. Hajin also came to Warzone.</li>
        <li><span class="dmz-mono">2 Dec 2026</span>Reloaded adds Neutral Hajin and updates the X01 Deep Vault exit.</li>
      </ol>
      <p><NuxtLink to="/dmz/intel/status#dates">Event schedule and patch history</NuxtLink></p>
    </section>

    <section id="unconfirmed" class="dmz-section">
      <h2>{{ title('unconfirmed') }}</h2>
      <ul class="br-list">
        <li>Current Commander first-kill amounts. Published figures differ. Check the reward on the Boss Board card.</li>
        <li>The release date of the fogged northern Hajin expansion.</li>
      </ul>
    </section>

    <DmzGuideSources :ids="sources" label="Sources" />
  </div>
</template>

<style scoped>
.br-contents { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 1.5rem; }
.br-contents a { display: inline-flex; align-items: center; min-height: 2.75rem; padding: 0 1rem; border: 1px solid var(--dz-line-strong); border-radius: 999px; background: rgba(14, 16, 15, 0.45); text-decoration: none; font-size: 1rem; font-weight: 500; letter-spacing: 0.03em; text-transform: uppercase; }
.br-contents a:hover { background: rgba(233, 230, 214, 0.1); }
.dmz-section a { text-underline-offset: 0.2em; }
.br-facts { display: grid; gap: 0.5rem; max-width: 46rem; margin: 0; }
.br-facts > div { display: grid; grid-template-columns: 9.5rem 1fr; gap: 1rem; padding: 0.75rem 1rem; background: rgba(22, 26, 25, 0.5); border-left: 2px solid var(--dz-line-strong); }
.br-facts dt { font-size: 0.75rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--dz-teal); padding-top: 0.2rem; }
.br-facts dd { margin: 0; color: #dcd9cb; font-size: 1.0625rem; }
.br-timeline { list-style: none; margin: 0; padding: 0; max-width: 46rem; border-left: 1px solid var(--dz-line-strong); }
.br-timeline li { position: relative; display: grid; grid-template-columns: 8rem 1fr; gap: 1rem; padding: 0.625rem 0 0.625rem 1.25rem; }
.br-timeline li::before { content: ''; position: absolute; left: -0.3rem; top: 1.05rem; width: 0.55rem; height: 0.55rem; transform: rotate(45deg); background: var(--dz-bg); border: 1.5px solid var(--dz-teal); }
.br-timeline span { font-size: 0.8125rem; font-weight: 600; color: var(--dz-teal); padding-top: 0.15rem; }
.br-list { margin: 0; padding-left: 1.2rem; max-width: 46rem; }
.br-list li { margin: 0.35rem 0; }
@media (max-width: 599px) {
  .br-facts > div, .br-timeline li { grid-template-columns: 1fr; gap: 0.25rem; }
}
</style>
