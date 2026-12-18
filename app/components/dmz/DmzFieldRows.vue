<script setup lang="ts">
import { Bookmark, ChevronRight, ArrowUpRight, KeyRound, CreditCard, Package, Crosshair, MapPin, NotebookText, Box, FlaskConical, Shell } from '@lucide/vue'
import { dmzIllustrations } from '#shared/dmz-illustrations.mjs'
import { traitIcon } from '#shared/dmz-traits.mjs'
import { NuxtLink } from '#components'
import { fieldRecord } from '#shared/dmz-field.mjs'

type Row = ReturnType<typeof fieldRecord> & { note?: string }
defineProps<{ rows: Row[], compact?: boolean, query?: string }>()
const emit = defineEmits<{ show: [row: Row] }>()
const { saved, toggle, failed } = useDmzField()
const { state } = useDmzKeys()
const icon = (row: Row) => {
  if (row.kind === 'key') return /card/i.test(row.type + row.name) ? CreditCard : KeyRound
  if (row.kind === 'boss') return Crosshair
  if (row.kind === 'link') return ['Hajin', 'X01', 'Map'].includes(row.type) ? MapPin : NotebookText
  return row.type === 'Materials' ? FlaskConical : row.type === 'Recipes' ? Box : row.type === 'Valuables' ? Shell : Package
}
</script>

<template>
  <div class="fg-rows" :class="{ 'is-compact': compact }">
    <p v-if="failed" class="fg-save-error" role="alert">Changes are available for this visit only. Browser storage is unavailable.</p>
    <div v-for="row in rows" :key="row.uid" class="fg-row" :data-rarity="row.rarity || row.tree">
      <component :is="row.href ? NuxtLink : 'button'" class="fg-result" :to="row.href || undefined" :type="row.href ? undefined : 'button'"
        :aria-haspopup="row.href || row.kind === 'boss' ? undefined : 'dialog'" @click="!row.href && emit('show', row)">
        <span class="fg-row-icon">
          <DmzItemArt v-if="dmzIllustrations.has(row.id)" thumbnail :item-id="row.id" :name="row.name" />
          <svg v-else-if="row.kind === 'trait'" viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.6" aria-hidden="true"><path :d="traitIcon(row.data)" /></svg>
          <component :is="icon(row)" v-else :size="23" :stroke-width="1.65" aria-hidden="true" />
        </span>
        <span class="fg-primary">
          <strong>{{ row.name }}<small v-if="row.kind === 'key' && state.marks[row.id]" class="fg-mark">{{ state.marks[row.id] }}</small></strong>
          <span class="fg-sub"><MapPin v-if="row.kind === 'key'" :size="13" aria-hidden="true" />{{ row.subtitle }}<b v-if="row.more > 0">+{{ row.more }}</b></span>
          <span v-if="row.note" class="fg-row-note">{{ row.note }}</span>
        </span>
        <span v-if="!compact && !row.href" class="fg-hint">{{ row.hint }}</span>
        <span class="fg-grid-cell">
          <span v-if="row.kind === 'item' && row.data?.sell != null" class="fg-cash">${{ row.data.sell.toLocaleString('en-US') }}</span>
          <span v-else-if="row.grid" class="fg-grid-ref">{{ row.grid }}</span>
          <span v-else-if="row.tree && compact">{{ row.tree }}</span>
          <span v-else-if="row.kind === 'boss'">{{ row.zone }}</span>
        </span>
        <span class="fg-badge" :class="{ 'is-tier': row.rarity || row.tree }">
          <i v-if="row.rarity || row.tree" aria-hidden="true" />{{ row.rarity || row.type }}
        </span>
        <ArrowUpRight v-if="row.href" class="fg-next" :size="17" /><ChevronRight v-else class="fg-next" :size="17" />
      </component>
      <button v-if="!row.href" class="fg-book" :aria-pressed="saved.includes(row.uid)" :aria-label="'Save ' + row.name" :title="saved.includes(row.uid) ? 'Remove from saved' : 'Save for later'" @click="toggle(row.uid)">
        <Bookmark :size="17" :fill="saved.includes(row.uid) ? 'currentColor' : 'none'" />
      </button>
    </div>
  </div>
</template>
