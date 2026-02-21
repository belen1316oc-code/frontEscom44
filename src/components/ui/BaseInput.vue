<template>
  <input
    v-bind="$attrs"
    :model-value="modelValue"
    @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:border-violet-300 focus:outline-none focus:ring-2 focus:ring-violet-100"
  />
</template>

<script setup lang="ts">
defineProps<{ modelValue: string | number | null }>()
defineEmits<{ (e: 'update:modelValue', value: string): void }>()
</script>
