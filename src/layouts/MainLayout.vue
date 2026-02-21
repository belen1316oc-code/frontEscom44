<template>
  <div class="dashboard-shell flex">
    <aside class="hidden w-72 border-r border-slate-200 bg-white/90 backdrop-blur md:flex md:flex-col">
      <div class="border-b border-slate-200 px-6 py-5">
        <p class="text-xs uppercase tracking-[0.2em] text-violet-500">Intranet Escolar</p>
        <h1 class="mt-1 text-lg font-semibold text-slate-900">Admin SaaS</h1>
      </div>

      <nav class="flex-1 space-y-1 p-4">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm transition"
          :class="route.path === item.to
            ? 'bg-violet-50 text-violet-700'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'"
        >
          <span aria-hidden="true">{{ item.icon }}</span>
          <span>{{ item.label }}</span>
        </RouterLink>
      </nav>
    </aside>

    <div class="flex min-h-screen flex-1 flex-col">
      <header class="sticky top-0 z-20 border-b border-slate-200 bg-white/85 backdrop-blur">
        <div class="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div>
            <p class="text-xs uppercase tracking-[0.2em] text-slate-400">Panel administrador</p>
            <h2 class="text-sm font-semibold text-slate-700">Gestión académica</h2>
          </div>
          <BaseButton variant="ghost" @click="onLogout">Salir</BaseButton>
        </div>
      </header>

      <main class="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import BaseButton from '@/components/ui/BaseButton.vue'

const route = useRoute()
const auth = useAuthStore()

const navItems = [
  { to: '/', label: 'Inicio', icon: '🏠' },
  { to: '/alumnos', label: 'Alumnos', icon: '🎓' },
  { to: '/profesores', label: 'Docentes', icon: '👩‍🏫' },
  { to: '/materias', label: 'Materias', icon: '📚' },
  { to: '/carreras', label: 'Carreras', icon: '🏛️' },
  { to: '/turnos-examen', label: 'Turnos', icon: '🗓️' },
  { to: '/mesas-examen', label: 'Mesas', icon: '🧾' },
  { to: '/notas-examen', label: 'Notas', icon: '✅' },
  { to: '/actas-examen', label: 'Actas', icon: '🖨️' },
]

async function onLogout() {
  await auth.logout()
  window.location.href = '/login'
}
</script>
