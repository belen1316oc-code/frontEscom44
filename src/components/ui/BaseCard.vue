<template>
  <section :class="cardClass">
    <slot />
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{ padded?: boolean; elevated?: boolean }>(), {
  padded: true,
  elevated: false,
})

const cardClass = computed(() => [
  'rounded-2xl border border-slate-200 bg-white',
  props.padded ? 'p-6' : '',
  props.elevated ? 'shadow-sm' : '',
])
</script>
