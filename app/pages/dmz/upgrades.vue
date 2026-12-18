<script setup lang="ts">
import { ArrowRight, Check, ChevronDown, ChevronRight, PackageSearch } from '@lucide/vue'
import { upgradeLines, upgradeTiers, upgradeRequirements } from '#shared/dmz-upgrades.mjs'
import { itemLookupAliases } from '#shared/dmz-item-lookup.mjs'
import { normalizeLookup } from '#shared/dmz-lookup-search.mjs'
import { upgradeRecord } from '#shared/dmz-links.mjs'

const { record, open, close } = useDmzRecord()
const { levels, setLevel, required, failed } = useDmzField()
const nextOnly = ref(true)
const query = ref('')
const list = computed(() => nextOnly.value ? upgradeRequirements(levels.value, true) : required.value)
const finished = computed(() => upgradeTiers.length - required.value.missing.length)
const completed = (line: string) => levels.value[line] || 0
const supplies = computed(() => Object.entries(list.value.needs).map(([id, amount]) => ({ row: upgradeRecord(id)!, amount }))
  .filter(x => normalizeLookup([x.row.name, ...itemLookupAliases(x.row.data)].join(' ')).includes(normalizeLookup(query.value)))
  .sort((a,b) => b.amount - a.amount || a.row.name.localeCompare(b.row.name, 'en')))
const dollars = (amount: number) => '$' + amount.toLocaleString('en-US')
const route = useRoute()
const active = ref('')
function showTarget() {
  const hash = route.hash
  if (!hash.startsWith('#upgrade-')) return
  active.value = hash.slice(9)
  nextTick(() => document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' }))
}
onMounted(showTarget)
watch(() => route.hash, showTarget)
</script>

<template>
  <main class="fg-wrap fg-upgrades">
    <header class="fg-subhead">
      <div><h1 class="fg-title">FOB upgrades</h1><p>Set your completed tiers to see what you still need. Progress stays in this browser.</p></div>
      <NuxtLink class="fg-btn" to="/dmz/items"><PackageSearch :size="17" />Item directory <ArrowRight :size="16" /></NuxtLink>
    </header>
    <p v-if="failed" class="fg-save-error" role="alert">Browser storage is unavailable. Progress will only last for this visit.</p>
    <div class="fg-up-layout">
      <div class="fg-up-lines">
        <div class="fg-horizon">
          <h2 class="fg-section">Upgrade tiers</h2>
          <span class="fg-code">{{ finished }} / {{ upgradeTiers.length }} complete</span>
        </div>
        <div class="fg-track"><i :style="{ width: (finished / upgradeTiers.length * 100) + '%' }" /></div>
        <nav class="fg-categories" aria-label="Upgrade sections">
          <a v-for="line in upgradeLines" :key="line.id" :href="'#upgrade-' + line.id">{{ line.name }}</a>
        </nav>
        <section v-for="line in upgradeLines" :key="line.id" :id="'upgrade-' + line.id" class="fg-panel fg-up-line" :class="{ targeted: active === line.id }">
          <div class="fg-up-heading">
            <div><h3>{{ line.name }}</h3><p class="fg-quiet">{{ line.effect }}{{ line.tiers.length > 1 && line.id !== 'bank' ? ' per tier' : '' }}</p>
              <p v-if="line.requires" class="fg-quiet">Requires {{ line.requires }}</p>
            </div>
            <label class="fg-picker">
              <select :aria-label="'Completed tiers for ' + line.name" :value="levels[line.id]" @change="setLevel(line.id, Number(($event.target as HTMLSelectElement).value))">
                <option :value="0">None done</option>
                <option v-for="tier in line.tiers" :key="tier.id" :value="tier.level">{{ tier.tier ? 'Tier ' + tier.tier + ' done' : 'Completed' }}</option>
              </select>
              <ChevronDown :size="16" />
            </label>
          </div>
          <div v-for="tier in line.tiers" :key="tier.id" class="fg-tier" :class="{ complete: completed(line.id) >= tier.level, upcoming: completed(line.id) + 1 === tier.level }">
            <button type="button" :aria-label="tier.name + ' completed'" :aria-pressed="completed(line.id) >= tier.level"
              @click="setLevel(line.id, completed(line.id) >= tier.level ? tier.level - 1 : tier.level)">
              <span><Check v-if="completed(line.id) >= tier.level" :size="15" /></span>{{ tier.tier || 'I' }}
            </button>
            <div>
              <span v-if="line.id === 'bank'" class="fg-quiet">{{ tier.effect }} · </span>
              <span v-if="tier.cost !== null" class="fg-cash">{{ tier.cost === 0 ? 'Materials only' : dollars(tier.cost) }}</span><span v-else class="fg-quiet">Cash unlisted</span>
              <div class="fg-ingredients">
                <button v-for="(count, id) in tier.needs" :key="id" type="button" @click="open(upgradeRecord(id))">
                  <b>{{ count }}×</b> {{ upgradeRecord(id).name }}
                </button>
              </div>
            </div>
          </div>
        </section>
        <p class="fg-up-sources">Requirements checked against <a href="https://dmzfobtracker.com/upgrades" target="_blank" rel="noopener noreferrer">DMZ FOB Tracker ↗</a> and <a href="https://dmzmap.com/upgrades" target="_blank" rel="noopener noreferrer">DMZMap ↗</a> on 18 Dec 2026. <a href="https://squadup-hq.com/fob.html" target="_blank" rel="noopener noreferrer">Squad Up HQ ↗</a> and <a href="https://mobaaura.com/mw4/dmz/fob/" target="_blank" rel="noopener noreferrer">MobaAura ↗</a> report materials only for Vendor I and MIA I–II. Check unlisted cash costs at the FOB.</p>
      </div>
      <aside class="fg-shopping">
        <div class="fg-horizon"><h2 class="fg-section">What to keep</h2></div>
        <div class="fg-panel">
          <div class="fg-tabs" role="group" aria-label="Include upgrades">
            <button :aria-pressed="nextOnly" @click="nextOnly = true">Next tier each</button>
            <button :aria-pressed="!nextOnly" @click="nextOnly = false">All remaining</button>
          </div>
          <div class="fg-total">
            <b class="fg-cash">{{ dollars(list.knownCost) }}</b> listed cash
            <p v-if="list.unknownCosts" class="fg-quiet">{{ list.unknownCosts }} {{ list.unknownCosts === 1 ? 'tier has' : 'tiers have' }} no listed cash cost.</p>
            <DmzFieldSearch v-if="list.missing.length" v-model="query" placeholder="Find a material…" label="Find a material" @submit="open(supplies[0]?.row)" />
          </div>
          <div class="fg-supplies">
            <button v-for="{ row, amount } in supplies" :key="row.uid" class="fg-line-link" @click="open(row)">
              <span>{{ row.name }}</span><b>{{ amount }}×</b><ChevronRight :size="15" />
            </button>
            <div v-if="!supplies.length" class="fg-empty">{{ list.missing.length ? 'No matches in this list.' : 'All tracked upgrades complete.' }}</div>
          </div>
        </div>
      </aside>
    </div>
    <LazyDmzFieldDetail v-if="record" :row="record" @close="close" @show="open" />
  </main>
</template>
