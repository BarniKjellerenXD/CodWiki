<script setup lang="ts">
import { Bookmark, ChevronDown, Search, Menu, X, Check, Settings, ArrowUpRight } from '@lucide/vue'

const { openSpotlight, prefetchSpotlight } = useSpotlight()
const { saved } = useDmzField()
const route = useRoute()
const path = computed(() => route.path.replace(/\/+$/, ''))
const home = computed(() => path.value === '/dmz' && route.query.view !== 'saved')
const links = [
  ['Overview', '/dmz'], ['Keys', '/dmz/stash'], ['Items', '/dmz/items'], ['Traits', '/dmz/traits'],
] as const
const groups = [
  { label: 'Maps', links: [['Hajin', '/dmz/hajin'], ['X01 Black Site', '/dmz/x01']] },
  { label: 'Tools', links: [['Loot finder', '/dmz/loot'], ['FOB upgrades', '/dmz/upgrades'], ['3D Printer', '/dmz/printer'], ['Order tracker', '/dmz/orders'], ['Trait planner', '/dmz/operators#traits']] },
  { label: 'Guides', links: [['Getting started', '/dmz/briefing'], ['Progression', '/dmz/guide'], ['Missions', '/dmz/intel/missions'], ['Bosses', '/dmz/boss-board'], ['Operators', '/dmz/operators#roster'], ['Weapons', '/dmz/gunsmith'], ['Intel library', '/dmz/intel']] },
] as const
const expanded = ref('')
const head = ref<HTMLElement>()
let last: HTMLElement | null = null
function toggle(name: string, e: Event) {
  last = e.currentTarget as HTMLElement
  expanded.value = expanded.value === name ? '' : name
}
function dismiss() {
  if (expanded.value) last?.focus()
  expanded.value = ''
}
function outside(e: Event) {
  const node = e.target as HTMLElement
  if (!head.value?.contains(node) || (expanded.value !== 'mobile' && !node.closest('.fg-group, .fg-mode'))) expanded.value = ''
}
function settings() {
  expanded.value = ''
  window.dispatchEvent(new CustomEvent('codwiki:open-settings'))
}
function search() {
  expanded.value = ''
  openSpotlight()
}
watch(() => route.fullPath, () => expanded.value = '')
onMounted(() => {
  document.addEventListener('pointerdown', outside)
  document.addEventListener('focusin', outside)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', outside)
  document.removeEventListener('focusin', outside)
})
</script>

<template>
  <header class="fg-bar" ref="head" @keydown.esc.prevent="dismiss">
    <div class="fg-wrap fg-nav">
      <NuxtLink class="fg-logo" to="/dmz" aria-label="CodWiki DMZ home" @click="expanded = ''">
        <img src="/icons/codwiki-192.png" alt="" width="40" height="40">
        CODWIKI
      </NuxtLink>
      <div class="fg-mode">
        <button type="button" class="fg-mode-btn" aria-label="DMZ, switch game mode" :aria-expanded="expanded === 'mode'" @click="toggle('mode', $event)">DMZ <ChevronDown :size="14" /></button>
        <div class="fg-drop" v-if="expanded === 'mode'">
          <NuxtLink to="/dmz" @click="expanded = ''">MW4 DMZ <Check :size="16" /></NuxtLink>
          <NuxtLink to="/">Zombies <ArrowUpRight :size="16" /></NuxtLink>
        </div>
      </div>
      <nav class="fg-toplinks" aria-label="DMZ field guide">
        <NuxtLink v-for="[label, to] in links" :key="to" :to="to" class="fg-top" :class="{ active: to === '/dmz' ? home : to === path }" @click="expanded = ''">{{ label }}</NuxtLink>
        <div v-for="group in groups" :key="group.label" class="fg-group">
          <button type="button" class="fg-top" :class="{ active: group.links.some(([, to]) => to.split('#')[0] === path && (!to.includes('#') || to.endsWith(route.hash || '#traits'))) }"
            :aria-expanded="expanded === group.label" @click="toggle(group.label, $event)">
            {{ group.label }} <ChevronDown :size="14" />
          </button>
          <div v-if="expanded === group.label" class="fg-drop">
            <NuxtLink v-for="[label, to] in group.links" :key="to" :to="to" :aria-current="path === to ? 'page' : undefined" @click="expanded = ''">{{ label }} <ArrowUpRight :size="15" /></NuxtLink>
          </div>
        </div>
      </nav>
      <div class="fg-actions">
        <button type="button" class="fg-action" title="Search CodWiki (Ctrl K)" aria-label="Search CodWiki" aria-haspopup="dialog" @pointerenter="prefetchSpotlight" @focus="prefetchSpotlight" @click="search"><Search :size="19" /></button>
        <NuxtLink to="/dmz?view=saved" class="fg-action fg-saved" :class="{ active: path === '/dmz' && !home }" aria-label="Saved entries" @click="expanded = ''">
          <Bookmark :size="18" :fill="saved.length ? 'currentColor' : 'none'" /> <span>Saved</span><b v-if="saved.length">{{ saved.length }}</b>
        </NuxtLink>
        <button type="button" class="fg-action fg-pref" aria-label="Reading settings" @click="settings"><Settings :size="18" /></button>
        <button type="button" class="fg-action fg-toggle" aria-label="DMZ navigation" :aria-expanded="expanded === 'mobile'" @click="toggle('mobile', $event)">
          <X v-if="expanded === 'mobile'" :size="23" /><Menu v-else :size="23" />
        </button>
      </div>
    </div>
    <nav v-if="expanded === 'mobile'" class="fg-mobile" aria-label="DMZ navigation">
      <div class="fg-wrap" @click="expanded = ''">
        <div class="fg-phone-links">
          <NuxtLink v-for="[label, to] in links" :key="to" :to="to">{{ label }}</NuxtLink>
          <template v-for="group in groups" :key="group.label">
            <b class="fg-code">{{ group.label }}</b>
            <NuxtLink v-for="[label, to] in group.links" :key="to" :to="to" :aria-current="path === to ? 'page' : undefined">{{ label }}</NuxtLink>
          </template>
        </div>
        <button type="button" class="fg-action" @click="settings"><Settings :size="17" /> Reading settings</button>
      </div>
    </nav>
  </header>
</template>
