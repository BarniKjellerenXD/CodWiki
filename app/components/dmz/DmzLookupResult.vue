<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

defineProps<{
  itemId: string
  name: string
  kind: string
  get: string
  use?: string
  useLabel?: string
  map?: { href: RouteLocationRaw, label?: string, action?: string }
}>()
</script>

<template>
  <article class="lookup-result" tabindex="-1">
    <header>
      <DmzItemArt :item-id="itemId" :name="name" />
      <div><p class="lr-kind">{{ kind }}</p><h3>{{ name }}</h3></div>
    </header>
    <dl class="lr-facts">
      <div><dt>Get it</dt><dd>{{ get }}<slot name="pickup" /></dd></div>
      <div v-if="use"><dt>{{ useLabel || 'Use' }}</dt><dd>{{ use }}</dd></div>
    </dl>
    <div v-if="map || $slots.actions" class="lr-actions">
      <NuxtLink v-if="map" :to="map.href" class="lr-map">
        {{ map.action || 'Show on map' }}<span aria-hidden="true"> ↗</span>
        <span v-if="map.label" class="sr-only">, {{ map.label }}</span>
      </NuxtLink>
      <slot name="actions" />
    </div>
    <slot />
  </article>
</template>

<style scoped>
.lookup-result { font-family: system-ui, sans-serif; min-width: 0; display: flex; flex-direction: column; gap: 0.6rem; padding: 0.85rem 1rem; background: #161c18; border: 1px solid var(--dz-line-strong); border-radius: 9px; scroll-margin-top: 4.5rem; overflow-wrap: anywhere; }
.lookup-result:focus-visible, .lookup-result.is-target { outline: 2px solid var(--dz-accent); outline-offset: 2px; }
.lookup-result.is-held { border-color: var(--dz-green); }
.lookup-result.is-used { border-color: var(--dz-muted); }
.lookup-result header { display: flex; align-items: center; gap: .7rem; }
.lr-kind { margin: 0 0 0.18rem; font-size: 0.75rem; line-height: 1.2; color: var(--dz-teal); }
.lookup-result h3 { margin: 0; color: var(--dz-ink); font-size: 1.21rem; font-weight: 750; line-height: 1.2; }
.lr-facts { display: grid; gap: 0.3rem; margin: 0; color: var(--dz-ink); font-size: 0.9rem; line-height: 1.4; }
.lr-facts > div { display: grid; grid-template-columns: 4rem minmax(0, 1fr); align-items: baseline; gap: 0.25rem; }
.lr-facts dt { color: var(--dz-muted); font-size: 0.76rem; font-weight: 700; }
.lr-facts dd { margin: 0; }
.lr-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 0.35rem; }
.lr-actions > :deep(a), .lr-actions > :deep(button) { display: inline-flex; align-items: center; justify-content: center; min-height: 2.75rem; padding: 0.2rem 0.7rem; border: 1px solid var(--dz-line-strong); border-radius: 6px; color: var(--dz-ink); background: transparent; font: inherit; font-size: 0.82rem; font-weight: 650; text-decoration: none; cursor: pointer; }
.lr-actions .lr-map { background: var(--dz-accent); color: #1c180f; border-color: transparent; gap: 0.25rem; }
.lr-actions > :deep(button[aria-pressed='true']) { border-color: var(--dz-green); color: var(--dz-green); }
.lr-actions > :deep(:is(a, button):hover) { text-decoration: underline; text-underline-offset: 0.15em; }
.lookup-result :deep(.lookup-details) { font-size: 0.84rem; color: var(--dz-ink-2); border-top: 1px solid var(--dz-line); }
.lookup-result :deep(.lookup-details summary) { width: fit-content; padding: 0.7rem 0; min-height: 2.75rem; cursor: pointer; color: var(--dz-muted); }
.lookup-result :deep(.lookup-details p) { margin: 0 0 0.55rem; }
.lookup-result :deep(.lookup-details ul) { padding: 0 0 0 1.1rem; margin: 0 0 0.6rem; }
.lookup-result :deep(.lookup-details li + li) { margin-top: 0.25rem; }
.lookup-result :deep(a:focus-visible), .lookup-result :deep(button:focus-visible), .lookup-result :deep(summary:focus-visible) { outline: 2px solid var(--dz-accent); outline-offset: 2px; }
@media (max-width: 500px) { .lookup-result { gap: 0.48rem; padding: 0.72rem; } }
</style>
