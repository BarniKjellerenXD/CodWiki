<script setup lang="ts">
import { ArrowUpRight, Bookmark, Check, ChevronRight, Link2, Minus, Plus, X } from '@lucide/vue'
import { byUid, fieldRecord, recordPath } from '#shared/dmz-field.mjs'
import { linkedRecords, materialsOf, recipesUsing, referencesFor, recipeCostSource } from '#shared/dmz-links.mjs'
import { intelEntry, PRINT_MAX, recipeStation, recipeUnlock, sumMaterials } from '#shared/dmz-stations.mjs'
import { tipsFor, traitIcon } from '#shared/dmz-traits.mjs'
import { tradesFor } from '#shared/dmz-resupply.mjs'
import { storyRuns } from '#shared/dmz-objectives.mjs'
import { upgradesFor } from '#shared/dmz-upgrades.mjs'
import type { lootSelection } from '#shared/dmz-loot.mjs'

type Row = NonNullable<ReturnType<typeof byUid>>
const props = withDefaults(defineProps<{ row: Row, query?: string, place?: string, selection?: ReturnType<typeof lootSelection> }>(), { query: '', place: 'all' })
const emit = defineEmits<{ close: [], show: [row: Row] }>()
const { saved, toggle, levels, required, failed, traded } = useDmzField()
const { saveError: marksFailed } = useDmzKeys()
const { prints, change, state: plan, saveError: planFailed } = useDmzPrinter()
const modal = ref<HTMLDialogElement>()
const scroller = ref<HTMLElement>()
const closeButton = ref<HTMLButtonElement>()
const isSaved = computed(() => saved.value.includes(props.row.uid))
const copied = ref(false)
const copyFallback = ref('')
const data = computed(() => props.row.data)
const id = computed(() => props.row.id)
const grid = computed(() => props.row.kind === 'key' && fieldRecord('key', data.value, props.query, props.place).grid)
const planNeeds = computed(() => data.value.material
  ? sumMaterials(plan.value.plan).find(part => part.name === data.value.material)?.amount || 0 : 0)
const tips = computed(() => tipsFor(id.value))
const traitSources = computed(() => [...data.value.sources, ...tips.value.flatMap(t => t.threads)])
const alternative = computed(() => byUid('trait-' + (data.value.pair || data.value.base || (id.value + '-pro'))))
const prestige = computed(() => data.value.pair && byUid('trait-' + id.value + '-pro'))
const links = computed(() => linkedRecords(id.value))
const references = computed(() => referencesFor(props.row))
const tiers = computed(() => upgradesFor(id.value))
const survey = computed(() => data.value.survey)
const exchanges = computed(() => tradesFor(props.row.uid))
const mission = computed(() => storyRuns.find(run => props.row.kind === 'item' && run.items.includes(id.value)))
const recipe = computed(() => data.value.recipe && intelEntry(data.value.recipe))
const uses = computed(() => data.value.material && recipesUsing(data.value.material))
let timeout: ReturnType<typeof setTimeout> | undefined
async function copy() {
  const link = new URL(props.selection?.link || recordPath(props.row, props.query, props.place), location.origin).href
  try {
    await navigator.clipboard.writeText(link)
    copied.value = true
    clearTimeout(timeout)
    timeout = setTimeout(() => copied.value = false, 2200)
  } catch { copyFallback.value = link }
}
onMounted(() => { modal.value?.showModal() })
onBeforeUnmount(() => {
  clearTimeout(timeout)
  modal.value?.close()
})
watch(id, () => {
  copied.value = false
  copyFallback.value = ''
  scroller.value?.scrollTo(0, 0)
  closeButton.value?.focus({ preventScroll: true })
}, { flush: 'post' })
</script>

<template>
  <dialog ref="modal" class="fg-detail" :aria-label="row.name" :data-rarity="row.rarity || row.tree"
    @click.self="emit('close')" @cancel.prevent="emit('close')">
    <div class="fg-detail-inner">
      <header class="fg-topline">
        <span class="fg-code">{{ grid ? row.zone + ' / ' + grid : row.type }}</span>
        <button type="button" class="fg-utility" :aria-pressed="isSaved" @click="toggle(row.uid)">
          <Bookmark :size="17" :fill="isSaved ? 'currentColor' : 'none'" />{{ isSaved ? 'Saved' : 'Save' }}
        </button>
        <button class="fg-utility" type="button" @click="copy"><Check v-if="copied" :size="17" /><Link2 v-else :size="17" />{{ copied ? 'Copied' : 'Copy link' }}</button>
        <button ref="closeButton" class="fg-close" autofocus type="button" aria-label="Close details" @click="emit('close')"><X :size="21" /></button>
      </header>
      <input v-if="copyFallback" aria-label="Link to this entry" readonly :value="copyFallback" @focus="($event.target as HTMLInputElement).select()">
      <div ref="scroller" class="fg-detail-body">
        <p v-if="failed || marksFailed || planFailed" class="fg-save-error" role="alert">Storage is unavailable. Changes are kept for this visit only.</p>
        <DmzKeyLookupCard v-if="row.kind === 'key'" :key="row.uid" :item="data" :query="query" :place="place" :selection="selection" target="" />
        <DmzItemLookupCard v-else-if="row.kind === 'item'" :key="row.uid" :item="data" :query="query" :selection="selection" />
        <template v-else-if="row.kind === 'trait'">
          <header class="fg-trait-intro">
            <span class="fg-row-icon"><svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.5" aria-hidden="true"><path :d="traitIcon(data)" /></svg></span>
            <div><p class="fg-code">{{ row.tree }} · {{ data.row ? 'Row ' + data.row : data.kind === 'prestige' ? 'Permanent' : 'Random roll' }}</p><h2>{{ row.name }}</h2></div>
          </header>
          <p class="fg-effect">{{ data.effect }}</p>
          <p class="fg-quiet" v-if="data.kind === 'minor'">Minor traits vary by Operator. This is a reported tree, and the row can change.</p>
          <p class="fg-quiet" v-else-if="data.kind === 'prestige'">Prestige awards a random permanent bonus. Each Operator can hold three. These use no points.</p>
          <p class="fg-quiet" v-else>Spend {{ data.row }} points in {{ row.tree }} to reach this choice. Selecting it locks out the other trait in this row.</p>
          <section v-for="other in [alternative, prestige].filter(Boolean)" :key="other.uid" class="fg-block">
            <h3 class="fg-code">{{ other.id === data.pair ? 'Other choice in row ' + data.row : data.base ? 'Base version' : 'Prestige version' }}</h3>
            <button class="fg-comparison" type="button" @click="emit('show', other)">
              <span><strong>{{ other.name }}</strong>{{ other.subtitle }}</span><ChevronRight :size="17" />
            </button>
          </section>
          <NuxtLink class="fg-btn accent" to="/dmz/operators#traits">Open trait planner <ArrowUpRight :size="16" /></NuxtLink>
          <section v-if="tips.length" class="fg-block">
            <h3 class="fg-code">Player observations</h3>
            <p v-for="tip in tips" :key="tip.say">{{ tip.say }}</p>
          </section>
          <DmzGuideSources :ids="traitSources" :label="data.confidence + ' · Sources'" />
        </template>
        <p v-if="data.otherRarity" class="fg-quiet">CODMunity lists this as {{ data.otherRarity }}. The item list uses COD Central’s {{ data.rarity }} rating.</p>
        <section v-if="data.sell != null || tiers.length || planNeeds" class="fg-block fg-value">
          <div v-if="data.sell != null"><h3 class="fg-code">FOB sell price</h3><b class="fg-cash">${{ data.sell.toLocaleString('en-US') }}</b></div>
          <div v-if="planNeeds"><h3 class="fg-code">Print plan</h3><b>{{ planNeeds }} needed</b></div>
          <div v-if="tiers.length"><h3 class="fg-code">FOB upgrades left</h3><b>{{ required.needs[id] || 0 }} needed</b></div>
        </section>
        <NuxtLink v-if="mission" class="fg-line-link fg-mission-start" :to="'/dmz/intel/missions#run-' + mission.id">
          <span>{{ mission.entry.name }} · start {{ mission.start.squares[0] }}</span><ArrowUpRight :size="16" />
        </NuxtLink>
        <div v-if="exchanges.length" class="fg-block">
          <h3 class="fg-code">X01 Resupply · Dec 15 – Jan 5</h3>
          <NuxtLink v-for="trade in exchanges" :key="trade.uid" class="fg-line-link" :to="trade.path">
            <Check v-if="traded.includes(trade.uid)" :size="16" aria-label="Traded" />
            <span>{{ row.uid === trade.uid ? 'Get two from Grigori' : 'Trade ' + trade.needs[id] + ' for 2× ' + byUid(trade.uid)!.name }}</span>
            <ArrowUpRight :size="16" />
          </NuxtLink>
        </div>
        <LazyDmzLootEvidence v-if="row.kind === 'item' || row.kind === 'key' && row.zone === 'X01'" :key="row.uid" :uid="row.uid" :legacy="survey" />
        <section v-if="data.unlocks?.length" class="fg-block">
          <h3 class="fg-code">DMZ level rewards</h3>
          <NuxtLink v-for="grant in data.unlocks" :key="grant.level" class="fg-line-link" :to="'/dmz/guide?level=' + grant.level + '#levels'">
            <span>Level {{ grant.level }}</span>
            <b>{{ grant.kind === 'recipe' ? 'Printer recipe' : grant.kind === 'disputed' ? 'Item or recipe disputed' : 'Item × ' + grant.qty }}</b>
            <ChevronRight :size="16" />
          </NuxtLink>
        </section>
        <section v-if="tiers.length" class="fg-block">
          <h3 class="fg-code">FOB upgrades</h3>
          <NuxtLink v-for="tier in tiers" :key="tier.id" class="fg-line-link" :to="'/dmz/upgrades#upgrade-' + tier.line">
            <Check v-if="(levels[tier.line] || 0) >= tier.level" :size="16" aria-label="Completed" />
            <span>{{ tier.name }}</span><b>× {{ tier.needs[id] }}</b><ChevronRight :size="16" />
          </NuxtLink>
        </section>
        <section v-if="recipe" class="fg-block">
          <h3 class="fg-code">{{ recipeStation(recipe) === 'x01' ? 'X01 field printer' : 'FOB printer' }} · one print</h3>
          <p v-if="recipeUnlock(recipe) && recipeUnlock(recipe) !== data.get" class="fg-quiet">{{ recipeUnlock(recipe) }}</p>
          <button class="fg-line-link" v-for="part in materialsOf(recipe)" :key="part.name" @click="emit('show', part.row)">
            <span>{{ part.name }}</span><b>× {{ part.amount }}</b><ChevronRight :size="16" />
          </button>
          <p v-if="recipeCostSource(recipe)" class="fg-quiet">CODMunity lists a different cost. This plan follows <a :href="recipeCostSource(recipe)" target="_blank" rel="noopener noreferrer">COD Central’s FOB recipe ↗</a>.</p>
          <div class="fg-print">
            <button class="fg-btn" :disabled="!prints(recipe.id)" aria-label="Remove one print" @click="change(recipe.id, -1)"><Minus :size="16" /></button>
            <b>{{ prints(recipe.id) }} planned</b>
            <button class="fg-btn" :disabled="prints(recipe.id) >= PRINT_MAX" aria-label="Add one print" @click="change(recipe.id, 1)"><Plus :size="16" /></button>
            <NuxtLink class="fg-link" :to="'/dmz/printer#recipe-' + recipe.id">View plan <ArrowUpRight :size="15" /></NuxtLink>
          </div>
        </section>
        <details v-if="uses?.length" class="fg-block">
          <summary class="fg-code">Used in {{ uses.length }} printer {{ uses.length === 1 ? 'recipe' : 'recipes' }}</summary>
          <NuxtLink v-for="use in uses" :key="use.id" class="fg-line-link" :to="'/dmz/printer#recipe-' + use.id">
            <span>{{ use.name }}</span><b>× {{ use.amount }}</b><ChevronRight :size="16" />
          </NuxtLink>
        </details>
        <section v-if="links.length" class="fg-block">
          <h3 class="fg-code">Related entries</h3>
          <button v-for="link in links" class="fg-line-link" :key="link.uid" type="button" @click="emit('show', link)">
            <span>{{ link.name }}</span><ChevronRight :size="16" />
          </button>
        </section>
        <footer v-if="references.length" class="fg-block fg-references">
          Cross-check
          <a v-for="[name, url] in references" :key="url" :href="url" target="_blank" rel="noopener noreferrer">{{ name }} ↗</a>
        </footer>
      </div>
    </div>
  </dialog>
</template>
