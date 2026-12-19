<template>
  <span class="bf-symbol" :class="style[1]" :style="{ '--ink':style[0] }" aria-hidden="true">
    <svg v-if="type==='wall-buy'" viewBox="0 0 24 24" fill="currentColor">
      <path d="M1 10h4L7 8h5V6h3v2h4v2h4v2h-6l1 4-3 1-2-5h-2l-1 5H7l1-5H5l-4 3z"/>
    </svg>
    <svg v-else-if="type==='entry-point'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M2 20h6v-5h5v-5h5V5h4"/></svg>
    <Bird v-else-if="type==='spectral-bird'" />
    <CableCar v-else-if="type==='zipline'" />
    <Rocket v-else-if="type==='launch-pad'" />
    <Skull v-else-if="type==='boss-arena'" />
    <Gem v-else-if="type==='quest-item'" />
    <Cog v-else-if="type==='quest-mechanism'" />
    <CircleDashed v-else-if="type==='teleporter'" />
    <PackageOpen v-else-if="type==='weapon-crate'" />
    <Bone v-else-if="type==='collectible'" />
    <Snowflake v-else-if="type==='ice-block'" />
    <Gift v-else-if="type==='perk-reward'" />
    <TriangleAlert v-else-if="type==='trap'" />
    <MapGlyph v-else :name="typeInfo(type).icon" />
  </span>
</template>

<script setup lang="ts">
import { Bird, Bone, CableCar, CircleDashed, Cog, Gem, Gift, PackageOpen, Rocket, Skull, Snowflake, TriangleAlert } from '@lucide/vue'
import { typeInfo } from '~/utils/mapFilters.mjs'
import { styleFor } from '~/utils/bo4Display'
const props=defineProps<{type:string}>()
const style=computed(()=>styleFor[props.type] || ['#ffd183','disc'])
</script>

<style scoped>
.bf-symbol { display:inline-grid; place-items:center; position:relative; width:var(--pin,26px); height:var(--pin,26px); color:#10141a; flex:none; isolation:isolate; filter:drop-shadow(0 1px 1px #0006) }
.bf-symbol::before,.bf-symbol::after { position:absolute; content:''; inset:0; border-radius:50%; background:#0b1017; z-index:-1; }
.bf-symbol::after { inset:2px; background:var(--ink); }
.bf-symbol.tile::before,.bf-symbol.tile::after { border-radius:24%; }
.bf-symbol.badge::before,.bf-symbol.badge::after { clip-path:polygon(50% 0,99% 23%,99% 77%,50% 100%,1% 77%,1% 23%); border-radius:0; }
.bf-symbol.shield::before,.bf-symbol.shield::after { clip-path:polygon(50% 0,98% 9%,94% 64%,82% 83%,50% 100%,18% 83%,6% 64%,2% 9%); border-radius:10%; }
.bf-symbol.arrow::before,.bf-symbol.arrow::after { clip-path:polygon(1% 6%,61% 6%,100% 50%,61% 94%,1% 94%); border-radius:8%; }
.bf-symbol svg { width:60%; height:60%; stroke-width:2.7; }
.bf-symbol.shield svg { transform:translateY(-4%); }
.bf-symbol.arrow svg { transform:translateX(-9%); }
.bf-symbol.tile svg { width:65%; height:65%; }
</style>
