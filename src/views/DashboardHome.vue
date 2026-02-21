<template>
  <section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <RouterLink v-for="item in quickLinks" :key="item.to" :to="item.to">
      <BaseCard :elevated="true" class="h-full transition hover:-translate-y-0.5 hover:shadow-md">
        <p class="text-sm text-slate-500">{{ item.label }}</p>
        <p class="mt-2 text-2xl font-semibold text-slate-900">Gestionar</p>
      </BaseCard>
    </RouterLink>
  </section>

  <BaseCard :elevated="true" class="mt-6">
    <h2 class="text-xl font-semibold text-slate-900">Bienvenido 👋 {{ auth.userName }}</h2>
    <p class="mt-2 text-slate-600">Seleccioná una opción del menú lateral o desde estas tarjetas.</p>
  </BaseCard>
</template>

<script setup lang="ts">
import BaseCard from '@/components/ui/BaseCard.vue'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()

const quickLinks = [
  { to: '/alumnos', label: 'Alumnos' },
  { to: '/profesores', label: 'Docentes' },
  { to: '/materias', label: 'Materias' },
  { to: '/carreras', label: 'Carreras' },
]
</script>
