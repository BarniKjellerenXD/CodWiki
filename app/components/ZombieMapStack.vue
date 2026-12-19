<script setup lang="ts">
import { ScanSearch, X } from '@lucide/vue'
import { samePoint } from '~/utils/zombieLayout.mjs'
import { locationType, typeInfo } from '~/utils/mapFilters.mjs'
import type { MapLocation } from '~/types/map'

const props = defineProps<{ items: MapLocation[]; canZoom: boolean }>()
const emit = defineEmits<{ choose: [item: MapLocation]; close: []; zoom: [] }>()
const dialog = ref<HTMLDialogElement | null>(null)
const shared = computed(() => samePoint(props.items))
onMounted(() => dialog.value?.showModal())
onBeforeUnmount(() => dialog.value?.close())
</script>

<template>
  <dialog ref="dialog" class="z-dialog z-stack" aria-label="Locations sharing this point" @cancel.prevent="emit('close')" @click.self="emit('close')">
    <div class="z-picker">
      <header>
        <h3>{{ items.length }} {{ shared ? 'at this point' : 'nearby locations' }}</h3>
        <button type="button" class="z-close" aria-label="Close" @click="emit('close')"><X :size="18" /></button>
      </header>
      <ul class="atlas-location-list">
        <li v-for="item in items" :key="item.id">
          <button type="button" @click="emit('choose', item)">
            <ZombieMapIcon :location="item" />
            <span>{{ item.label }}<small>{{ typeInfo(locationType(item)).label }}{{ item.floor ? ' · ' + item.floor : '' }}{{ item.grid ? ' · ' + item.grid : '' }}{{ item.availability === 'candidate' ? ' · Possible spawn' : '' }}</small></span>
          </button>
        </li>
      </ul>
      <footer v-if="canZoom && !shared">
        <button type="button" class="z-apply" @click="emit('zoom')"><ScanSearch :size="16" /> Zoom in here</button>
      </footer>
    </div>
  </dialog>
</template>
