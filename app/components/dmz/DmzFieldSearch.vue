<script setup lang="ts">
import { Search, X } from '@lucide/vue'
const props = defineProps<{ placeholder: string, label: string }>()
const model = defineModel<string>({ required: true })
const input = ref<HTMLInputElement>()
const emit = defineEmits<{ submit: [] }>()
function onKey(e: KeyboardEvent) {
  if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || e.isComposing || e.defaultPrevented) return
  if (document.querySelector('dialog[open], [aria-modal="true"]') || (e.target as HTMLElement)?.closest('input,textarea,select,[contenteditable]')) return
  e.preventDefault()
  input.value?.focus()
}
onMounted(() => window.addEventListener('keydown', onKey, true))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey, true))
defineExpose({ focus: () => input.value?.focus() })
</script>
<template>
  <div class="fg-search" role="search">
    <Search :size="21" :stroke-width="2.1" aria-hidden="true" />
    <input ref="input" v-model="model" :aria-label="props.label" type="search" autocomplete="off" spellcheck="false" :placeholder="props.placeholder"
      aria-keyshortcuts="/" @keydown.enter.prevent="emit('submit')" @keydown.escape.stop.prevent="model = ''">
    <button v-if="model" type="button" aria-label="Clear search" @click="model = ''; input?.focus()"><X :size="19" /></button>
    <kbd v-else aria-hidden="true">/</kbd>
  </div>
</template>
