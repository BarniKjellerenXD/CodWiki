<script setup lang="ts">
import { dmzKeys } from '#shared/dmz-keys.mjs'

type Key = (typeof dmzKeys)[number]
const props = defineProps<{ items: Key[], target: string, searching: boolean }>()
const { state } = useDmzKeys()
const openId = ref('')
const showAreas = ref(false)
const rooms = computed(() => props.items.map(key => ({ key, room: key.rooms[0]!.guide! })))
const sections = computed(() => [
  { approximate: false, title: 'Rooms in the mapped fortress', rows: rooms.value.filter(row => !row.room.gridOnly) },
  { approximate: true, title: 'Approximate locations', rows: rooms.value.filter(row => row.room.gridOnly) },
].filter(section => section.rows.length))

function openTarget(hash: string) {
  const row = rooms.value.find(({ key }) => hash === `#key-${key.id}`)
  if (!row) return
  openId.value = row.key.id
  if (row.room.gridOnly) showAreas.value = true
}
watch(() => props.target, openTarget, { immediate: true })

function toggle(id: string) {
  openId.value = openId.value === id ? '' : id
  if (openId.value && matchMedia('(max-width: 899px)').matches) nextTick(() => {
    const row = document.getElementById(`key-${id}`)
    if (row && row.getBoundingClientRect().bottom > window.innerHeight - 80) row.scrollIntoView({ block: 'start', behavior: 'instant' })
  })
}
</script>

<template>
  <div class="pr">
    <section v-for="section in sections" :key="section.title" class="pr-section">
      <h3 v-if="!section.approximate" class="pr-label dmz-mono">{{ section.title }} · {{ section.rows.length }}</h3>
      <button v-else type="button" class="pr-area dmz-mono" aria-controls="pr-approximate" :aria-expanded="showAreas || searching"
        @click="showAreas = !showAreas" v-show="!searching">{{ showAreas ? 'Hide' : 'Show' }} approximate locations ({{ section.rows.length }})</button>
      <h3 v-if="section.approximate && searching" class="pr-label dmz-mono">{{ section.title }}</h3>
      <div v-show="!section.approximate || showAreas || searching" :id="section.approximate ? 'pr-approximate' : undefined" class="pr-rows">
        <article v-for="{ key, room } in section.rows" :id="`key-${key.id}`" :key="key.id" :class="{ 'pr-open': openId === key.id }">
          <h4>
            <button type="button" class="pr-toggle" :aria-expanded="openId === key.id" :aria-controls="`answer-${key.id}`" @click="toggle(key.id)">
              <span class="pr-grid dmz-mono" :class="{ 'pr-grid-rough': section.approximate }">{{ room.squares?.join(' / ') }}</span>
              <span>{{ room.name.split(' (')[0] }}</span>
              <small v-if="state.marks[key.id]" class="pr-mark dmz-mono">{{ state.marks[key.id] }}</small>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
            </button>
          </h4>
          <div :id="`answer-${key.id}`" v-show="openId === key.id" class="pr-answer">
            <DmzRoomGuide v-if="openId === key.id" :id="room.id" />
          </div>
        </article>
      </div>
    </section>
  </div>
</template>

<style scoped>
.pr { display: grid; gap: 0.6rem; }
.pr-section { min-width: 0; }
.pr .pr-label, .pr-area { margin: 0; font-size: 0.76rem; font-weight: 650; letter-spacing: 0.055em; color: var(--dz-muted); }
.pr .pr-label { padding: 0.2rem 0 0.55rem; text-transform: uppercase; }
.pr-area { min-height: 2.75rem; padding: 0 0.7rem; background: transparent; border: 1px dashed var(--dz-teal); border-radius: 0.5rem; color: var(--dz-teal); cursor: pointer; }
.pr-area[aria-expanded='true'] { margin-bottom: 0.5rem; }
.pr-rows { border: 1px solid var(--dz-line-strong); border-radius: 0.65rem; background: rgba(20,24,23,0.88); }
.pr-rows article { scroll-margin: 1.2rem; }
.pr-rows article + article { border-top: 1px solid var(--dz-line); }
.pr-rows h4 { margin: 0; }
.pr-toggle { display: flex; align-items: center; width: 100%; min-height: 3.35rem; gap: 0.7rem; padding: 0.55rem 0.85rem; border: 0; border-radius: 0.5rem; background: transparent; color: var(--dz-ink); font: inherit; font-size: 1.05rem; font-weight: 650; line-height: 1.25; text-align: left; cursor: pointer; }
.pr-grid { flex: none; padding: 0.18rem 0.3rem; border: 1px solid var(--dz-line-strong); border-radius: 0.25rem; font-size: 0.75rem; color: var(--dz-accent); }
.pr-grid-rough { color: var(--dz-teal); border-style: dashed; }
.pr-mark { font-size: 0.66rem; text-transform: uppercase; color: var(--dz-green); }
.pr-toggle svg { width: 1rem; height: 1rem; flex: none; margin-left: auto; fill: none; stroke: currentColor; stroke-width: 2; }
.pr-open { box-shadow: inset 3px 0 var(--dz-accent); }
.pr-open .pr-toggle svg { transform: rotate(180deg); }
.pr-answer { padding: 0 0.85rem 0.9rem; }
.pr button:focus-visible { outline: 2px solid var(--dz-accent); outline-offset: 2px; }
@media (max-width: 899px) {
  .pr-rows article { scroll-margin-top: 4.25rem; }
}
</style>
