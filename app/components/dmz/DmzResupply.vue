<script setup lang="ts">
import { ArrowLeft, ArrowUpRight, Check, ChevronRight } from '@lucide/vue'
import { trades, remainingTrades } from '#shared/dmz-resupply.mjs'
import { byUid } from '#shared/dmz-field.mjs'
import { upgradeRecord } from '#shared/dmz-links.mjs'

const { record, open, close } = useDmzRecord()
const { traded, toggleTrade, failed } = useDmzField()
const remaining = computed(() => Object.entries(remainingTrades(traded.value)).map(([id, amount]) => ({
  row: upgradeRecord(id), amount,
})).sort((a, b) => b.amount - a.amount || a.row.name.localeCompare(b.row.name, 'en')))
</script>

<template>
  <main class="fg-wrap fg-upgrades">
    <header class="fg-subhead">
      <div>
        <p class="fg-code trade-date">Season 1 · Dec 15 – Jan 5, 2027</p>
        <h1 class="fg-title">X01 Resupply</h1>
        <p>Check your stash, extract what’s missing and trade with Grigori at the FOB. Trading for all six rewards earns an Advanced SERE Kit.</p>
      </div>
      <NuxtLink class="fg-btn" to="/dmz/items"><ArrowLeft :size="16" /> Items &amp; loot</NuxtLink>
    </header>
    <p v-if="failed" class="fg-save-error" role="alert">Progress is available for this visit only.</p>
    <div class="fg-up-layout trades-layout">
      <section>
        <div class="fg-horizon">
          <h2 class="fg-section">Trades</h2>
          <span class="fg-code" aria-live="polite">{{ traded.length }} / {{ trades.length }} complete</span>
        </div>
        <div class="fg-track"><i :style="{ width: traded.length / trades.length * 100 + '%' }"></i></div>
        <p class="fg-quiet">Mark trades as you finish them. This list stays in your browser and uses the December 18 rewards.</p>
        <article class="fg-up-line fg-panel" v-for="trade in trades" :key="trade.uid" :id="'trade-' + trade.uid">
          <div class="fg-up-heading">
            <h3><button class="trade-reward" @click="open(byUid(trade.uid))">{{ trade.output }}× {{ byUid(trade.uid)!.name }} <ChevronRight :size="17" /></button></h3>
            <button class="fg-btn trade-done" type="button" :aria-pressed="traded.includes(trade.uid)" :aria-label="'Traded for ' + byUid(trade.uid)!.name" @click="toggleTrade(trade.uid)">
              <Check :size="16" />Traded
            </button>
          </div>
          <div class="fg-ingredients">
            <button v-for="(amount, id) in trade.needs" :key="id" type="button" @click="open(upgradeRecord(id))">
              <b>{{ amount }}×</b> {{ upgradeRecord(id).name }}
            </button>
          </div>
        </article>
        <p class="fg-up-sources">The backpack changed from Large Weapon to Large Secure after launch. Check your event menu before spending materials. See <a href="https://codcentral.net/blog/mw4-dmz-events/" target="_blank" rel="noopener noreferrer">COD Central ↗</a> and <a href="https://www.reddit.com/r/DMZ/comments/1yln3gg/new_backpack_added_with_xo1_resupply_run/" target="_blank" rel="noopener noreferrer">player reports ↗</a>.</p>
      </section>
      <aside class="fg-shopping">
        <div class="fg-horizon"><h2 class="fg-section">Still needed</h2></div>
        <div class="fg-panel">
          <div class="fg-total">Totals for unfinished trades. Subtract anything you already have in your stash.</div>
          <div class="fg-supplies">
            <button class="fg-line-link" v-for="{ row, amount } in remaining" :key="row.uid" @click="open(row)">
              <span>{{ row.name }}</span><b>{{ amount }}×</b><ChevronRight :size="15" />
            </button>
            <div v-if="!remaining.length" class="fg-empty">All trades complete. Check for the mastery reward.</div>
          </div>
        </div>
        <NuxtLink to="/dmz/loot?map=x01" class="fg-link">Search X01 containers <ArrowUpRight :size="16" /></NuxtLink>
      </aside>
    </div>
    <LazyDmzFieldDetail v-if="record" :row="record" @close="close" @show="open" />
  </main>
</template>

<style scoped>
.trade-date { color: var(--dz-accent); }
.trade-reward { display: flex; align-items: center; gap: .35rem; text-align: left; }
.trade-reward svg { flex: none; }
.trade-reward:hover { color: var(--dz-accent); }
.trade-done { flex: none; }
.trade-done[aria-pressed=true] { color: var(--dz-green); border-color: var(--dz-green); }
.fg-ingredients { padding: .35rem 1.15rem 1rem; }
@media (max-width: 900px) {
  .trades-layout .fg-shopping { grid-row: auto; position: static; }
  .trades-layout .fg-shopping .fg-panel { max-height: none; }
}
@media (max-width: 520px) {
  .fg-up-heading { padding: .7rem; }
  .fg-up-heading h3 { font-size: .93rem; }
  .trade-done { padding-inline: .58rem; }
  .fg-ingredients { padding-inline: .7rem; }
}
</style>
