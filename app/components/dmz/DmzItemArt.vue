<script setup lang="ts">
import { dmzIllustrations } from '#shared/dmz-illustrations.mjs'

const props = defineProps<{ itemId: string, name: string, thumbnail?: boolean }>()
const art = computed(() => dmzIllustrations.get(props.itemId))
const dialog = ref<HTMLDialogElement>()
const style = computed(() => {
  if (!art.value) return {}
  const { index, columns, sheet } = art.value
  const step = 100 / (columns - 1)
  return {
    backgroundImage: 'url(/dmz/illustrations/' + sheet + '.webp)',
    backgroundSize: (100 * columns) + '% auto',
    backgroundPosition: (index % columns * step) + '% ' + (Math.floor(index / columns) * step) + '%',
  }
})
</script>

<template>
  <span v-if="art && thumbnail" class="fg-thumb" aria-hidden="true" :style="style" />
  <template v-else-if="art">
    <button type="button" class="item-art" :style="style" aria-haspopup="dialog"
      :aria-label="'Enlarge ' + name + ' illustration'" title="CodWiki illustration · enlarge and see reference" @click="dialog?.showModal()">
      <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><circle cx="8" cy="8" r="5"/><path d="m12 12 5 5M5 8h6M8 5v6"/></svg>
    </button>
    <dialog ref="dialog" :aria-label="name + ' illustration'" @click.self="dialog?.close()">
      <div class="art-panel">
        <button type="button" autofocus aria-label="Close illustration" @click="dialog?.close()">×</button>
        <strong>{{ name }}</strong>
        <div class="large" :style="style" role="img" :aria-label="'Illustration of ' + name" />
        <p>CodWiki illustration based on the in-game item. Details can differ.</p>
        <p v-if="art.shared">Several items look alike. Check the name in your inventory.</p>
        <a :href="art.source" target="_blank" rel="noopener noreferrer">See the game reference on {{ art.source.includes('codcentral.net') ? 'COD Central' : 'Mission Key' }} ↗</a>
      </div>
    </dialog>
  </template>
</template>

<style scoped>
button.item-art, .large { background-color: #101917; background-repeat: no-repeat; border-radius: 7px; aspect-ratio: 1; }
button.item-art { position: relative; flex: none; width: 4rem; height: 4rem; min-height: 0; margin: 0; padding: 0; border: 1px solid #54635a; cursor: zoom-in; }
.item-art svg { position: absolute; right: 0; bottom: 0; background: #101917e8; border-radius: 4px; color: #d0dbd4; }
.item-art:hover, .item-art:focus-visible { border-color: var(--dz-accent); }
dialog { width: min(21rem, calc(100vw - 1.5rem)); max-height: 90dvh; margin: auto; padding: 0; border-radius: 12px; border: 1px solid #54635a; background: #15201b; color: #f1f3ed; }
dialog::backdrop { background: #000b; }
.art-panel { padding: .8rem 1rem 1.2rem; font: .94rem/1.4 system-ui, sans-serif; }
.art-panel strong { display: block; padding: .55rem 3rem .75rem 0; font-size: 1.15rem; }
.art-panel button { float: right; margin: 0; width: 44px; height: 44px; border: 1px solid #54635a; border-radius: 6px; background: #101917; color: inherit; cursor: pointer; font-size: 1.45rem; }
.large { width: min(100%, 14rem); margin: auto; }
.art-panel p { margin: .65rem 0; font: inherit; }
.art-panel a { color: #ffcd75; text-decoration: underline; text-underline-offset: .2em; }
</style>
