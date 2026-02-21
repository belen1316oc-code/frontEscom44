<template>
  <div class="space-y-6">
    <BaseCard :elevated="true" class="space-y-4">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 class="dashboard-title">Alumnos</h2>
          <p class="dashboard-subtitle">Gestioná altas, bajas y modificaciones con una interfaz clara y consistente.</p>
        </div>
        <div class="flex w-full gap-2 sm:w-auto">
          <BaseInput v-model="q" placeholder="Buscar por nombre, email, DNI o teléfono..." class="sm:w-80" />
          <BaseButton variant="success" @click="abrirCrear">Nuevo</BaseButton>
        </div>
      </div>

      <div class="overflow-hidden rounded-2xl border border-slate-200">
        <div class="overflow-x-auto bg-white">
          <table class="min-w-full text-sm">
            <thead class="bg-slate-50 text-slate-500">
              <tr class="text-left">
                <th class="px-4 py-3 font-medium">ID</th>
                <th class="px-4 py-3 font-medium">Nombre</th>
                <th class="px-4 py-3 font-medium">Email</th>
                <th class="px-4 py-3 font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="cargando">
                <td colspan="4" class="px-4 py-8 text-center text-slate-400">Cargando...</td>
              </tr>

              <tr v-for="a in pageItems" :key="a.id" class="border-t border-slate-100">
                <td class="px-4 py-3 text-slate-500">{{ a.id }}</td>
                <td class="px-4 py-3 font-medium text-slate-800">{{ a.name }}</td>
                <td class="px-4 py-3 text-slate-600">{{ a.email }}</td>
                <td class="px-4 py-3">
                  <div class="flex gap-2">
                    <BaseButton size="sm" @click="abrirEditar(a)">Editar</BaseButton>
                    <BaseButton size="sm" variant="danger" @click="onEliminar(a)">Borrar</BaseButton>
                  </div>
                </td>
              </tr>

              <tr v-if="!cargando && !filtrados.length">
                <td colspan="4" class="px-4 py-8 text-center text-slate-500">Sin resultados</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <div class="text-sm text-slate-600">
          Mostrando <strong>{{ startIndex + 1 }}</strong>-<strong>{{ endIndex }}</strong> de
          <strong>{{ filtrados.length }}</strong>
        </div>
        <div class="flex flex-wrap gap-2">
          <BaseButton size="sm" :disabled="page === 1" @click="page = 1">« Primero</BaseButton>
          <BaseButton size="sm" :disabled="page === 1" @click="page--">‹ Anterior</BaseButton>
          <span class="rounded-xl border border-slate-200 px-3 py-1.5 text-sm text-slate-600">Página {{ page }} / {{ totalPages }}</span>
          <BaseButton size="sm" :disabled="page === totalPages" @click="page++">Siguiente ›</BaseButton>
          <BaseButton size="sm" :disabled="page === totalPages" @click="page = totalPages">Última »</BaseButton>
        </div>
      </div>

      <p v-if="error" class="text-sm text-rose-600">{{ error }}</p>
    </BaseCard>

    <div v-if="editOpen" class="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4">
      <BaseCard class="w-full max-w-2xl space-y-4">
        <h3 class="text-lg font-semibold text-slate-900">Editar alumno</h3>
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label class="text-sm text-slate-600">Nombre completo <input v-model="editForm.name" class="form-field" /></label>
          <label class="text-sm text-slate-600">Email <input v-model="editForm.email" type="email" class="form-field" /></label>
          <label class="text-sm text-slate-600">DNI <input v-model="editForm.dni" class="form-field" /></label>
          <label class="text-sm text-slate-600">Teléfono <input v-model="editForm.telefono" class="form-field" /></label>
          <label class="text-sm text-slate-600">Domicilio <input v-model="editForm.domicilio" class="form-field" /></label>
          <label class="text-sm text-slate-600">ID Localidad <input v-model.number="editForm.id_localidad" type="number" min="1" class="form-field" /></label>
          <label class="text-sm text-slate-600">Activo
            <select v-model="editForm.activo" class="form-field">
              <option value="S">S</option>
              <option value="N">N</option>
            </select>
          </label>
        </div>

        <div class="flex justify-end gap-2 pt-2">
          <BaseButton @click="cerrarEditar">Cancelar</BaseButton>
          <BaseButton variant="primary" :disabled="saving" @click="guardarEditar">{{ saving ? 'Guardando...' : 'Guardar' }}</BaseButton>
        </div>

        <ul v-if="editErrors.length" class="list-disc space-y-1 pl-5 text-sm text-rose-600">
          <li v-for="(m, i) in editErrors" :key="i">{{ m }}</li>
        </ul>
      </BaseCard>
    </div>

    <div v-if="createOpen" class="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4">
      <BaseCard class="w-full max-w-2xl space-y-4">
        <h3 class="text-lg font-semibold text-slate-900">Nuevo alumno</h3>

        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label class="text-sm text-slate-600">Nombre completo <input v-model="createForm.name" class="form-field" /></label>
          <label class="text-sm text-slate-600">Email <input v-model="createForm.email" type="email" class="form-field" /></label>
          <label class="text-sm text-slate-600">Contraseña <input v-model="createForm.password" type="password" class="form-field" /></label>
          <label class="text-sm text-slate-600">DNI <input v-model="createForm.dni" class="form-field" /></label>
          <label class="text-sm text-slate-600">Teléfono <input v-model="createForm.telefono" class="form-field" /></label>
          <label class="text-sm text-slate-600">Domicilio <input v-model="createForm.domicilio" class="form-field" /></label>
          <label class="text-sm text-slate-600">ID Localidad <input v-model.number="createForm.id_localidad" type="number" min="1" class="form-field" /></label>
          <label class="text-sm text-slate-600">Activo
            <select v-model="createForm.activo" class="form-field">
              <option value="S">S</option>
              <option value="N">N</option>
            </select>
          </label>
        </div>

        <div class="flex justify-end gap-2 pt-2">
          <BaseButton @click="cerrarCrear">Cancelar</BaseButton>
          <BaseButton variant="success" :disabled="createSaving" @click="guardarCrear">{{ createSaving ? 'Guardando...' : 'Guardar' }}</BaseButton>
        </div>

        <ul v-if="createErrors.length" class="list-disc space-y-1 pl-5 text-sm text-rose-600">
          <li v-for="(m, i) in createErrors" :key="i">{{ m }}</li>
        </ul>
      </BaseCard>
    </div>

    <Transition name="fade">
      <div
        v-if="toast.show"
        class="fixed right-4 top-4 z-50 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 shadow"
        role="status"
        aria-live="polite"
      >
        <span class="mt-0.5">✅</span>
        <div class="font-medium">{{ toast.msg }}</div>
        <button class="ml-2 text-emerald-800/70 hover:underline" @click="toast.show = false" aria-label="Cerrar notificación">Cerrar</button>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { listarAlumnos, eliminarAlumno, actualizarAlumno, crearAlumno, type Alumno } from '@/services/alumnos'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'

const token = localStorage.getItem('token') || ''

const items = ref<Alumno[]>([])
const q = ref('')
const cargando = ref(false)
const error = ref('')

const toast = ref<{ show: boolean; msg: string }>({ show: false, msg: '' })
function showSuccess(msg: string) {
  toast.value = { show: true, msg }
  setTimeout(() => {
    toast.value.show = false
  }, 3500)
}

function norm(s: string) {
  return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim()
}

const searchableItems = computed(() =>
  (Array.isArray(items.value) ? items.value : []).map((a) => {
    const name = a.name || ''
    const noComma = name.replace(',', ' ')
    return { ...a, haystack: norm(`${name} ${noComma} ${a.email} ${a.dni ?? ''} ${a.telefono ?? ''}`) }
  }),
)

const normalizedTerms = computed(() => norm(q.value).split(' ').filter(Boolean))

const filtrados = computed(() => {
  if (!normalizedTerms.value.length) return searchableItems.value
  return searchableItems.value.filter((a) => normalizedTerms.value.every((t) => a.haystack.includes(t)))
})

const pageSize = 25
const page = ref(1)
watch(normalizedTerms, () => {
  page.value = 1
})

const totalPages = computed(() => Math.max(1, Math.ceil(filtrados.value.length / pageSize)))
watch(totalPages, (max) => {
  if (page.value > max) page.value = max
})

const startIndex = computed(() => (page.value - 1) * pageSize)
const endIndex = computed(() => Math.min(startIndex.value + pageSize, filtrados.value.length))
const pageItems = computed(() => filtrados.value.slice(startIndex.value, endIndex.value))

async function cargar() {
  cargando.value = true
  error.value = ''
  try {
    const data = await listarAlumnos(token)
    items.value = Array.isArray(data) ? data : []
  } catch (e: any) {
    error.value = e?.message || 'No se pudo cargar alumnos'
    items.value = []
  } finally {
    cargando.value = false
  }
}

async function onEliminar(a: Alumno) {
  if (!confirm(`¿Eliminar ${a.name}?`)) return
  try {
    await eliminarAlumno(token, a.id)
    items.value = items.value.filter((x) => x.id !== a.id)
    showSuccess(`Alumno "${a.name}" eliminado`)
  } catch (e: any) {
    alert(e?.message || 'No se pudo eliminar')
  }
}

const editOpen = ref(false)
const saving = ref(false)
const editErrors = ref<string[]>([])
const editId = ref<number | null>(null)

const editInitial = {
  name: '',
  email: '',
  dni: '',
  telefono: '',
  domicilio: '',
  id_localidad: null as number | null,
  activo: 'S' as 'S' | 'N',
}
const editForm = reactive({ ...editInitial })

function abrirEditar(a: Alumno) {
  editId.value = a.id
  Object.assign(editForm, {
    name: a.name ?? '',
    email: a.email ?? '',
    dni: a.dni ?? '',
    telefono: a.telefono ?? '',
    domicilio: a.domicilio ?? '',
    id_localidad: (a.id_localidad ?? null) as number | null,
    activo: (a.activo ?? 'S') as 'S' | 'N',
  })
  editErrors.value = []
  editOpen.value = true
}

function cerrarEditar() {
  editOpen.value = false
  editId.value = null
  Object.assign(editForm, editInitial)
  editErrors.value = []
}

function isEmail(s: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)
}
function isDigitsOrEmpty(s?: string) {
  return !s || /^[0-9]+$/.test(s)
}

async function guardarEditar() {
  if (editId.value == null) return

  editErrors.value = []

  if (!editForm.name || !editForm.email) editErrors.value.push('Nombre y email son obligatorios.')
  if (editForm.email && !isEmail(editForm.email)) editErrors.value.push('El email no es válido.')
  if (!isDigitsOrEmpty(editForm.dni)) editErrors.value.push('El DNI debe contener solo números.')
  if (!isDigitsOrEmpty(editForm.telefono)) editErrors.value.push('El teléfono debe contener solo números.')
  if (editErrors.value.length) return

  try {
    saving.value = true

    const payload: any = {
      name: editForm.name.trim(),
      email: editForm.email.trim(),
    }
    if (editForm.dni !== undefined) payload.dni = editForm.dni?.trim() || null
    if (editForm.telefono !== undefined) payload.telefono = editForm.telefono?.trim() || null
    if (editForm.domicilio !== undefined) payload.domicilio = editForm.domicilio?.trim() || null
    if (editForm.id_localidad !== undefined) payload.id_localidad = editForm.id_localidad ?? null
    if (editForm.activo !== undefined) payload.activo = editForm.activo

    const updated = await actualizarAlumno(token, editId.value, payload)
    items.value = items.value.map((i) => (i.id === updated.id ? { ...i, ...updated } : i))

    cerrarEditar()
    showSuccess(`Alumno "${updated.name}" actualizado ✅`)
  } catch (e: any) {
    const msg = (e?.message ?? 'No se pudo guardar').toString()
    editErrors.value = msg.split(' | ').map((s: string) => s.trim()).filter(Boolean)
  } finally {
    saving.value = false
  }
}

const createOpen = ref(false)
const createSaving = ref(false)
const createErrors = ref<string[]>([])

const createInitial = {
  name: '',
  email: '',
  password: '',
  dni: '',
  telefono: '',
  domicilio: '',
  id_localidad: null as number | null,
  activo: 'S' as 'S' | 'N',
}
const createForm = reactive({ ...createInitial })

function abrirCrear() {
  Object.assign(createForm, createInitial)
  createErrors.value = []
  createOpen.value = true
}

function cerrarCrear() {
  createOpen.value = false
  createErrors.value = []
}

async function guardarCrear() {
  createErrors.value = []

  if (!createForm.name || !createForm.email || !createForm.password) {
    createErrors.value.push('Nombre, email y contraseña son obligatorios.')
  }
  if (createForm.email && !isEmail(createForm.email)) createErrors.value.push('El email no es válido.')
  if (!isDigitsOrEmpty(createForm.dni)) createErrors.value.push('El DNI debe contener solo números.')
  if (!isDigitsOrEmpty(createForm.telefono)) createErrors.value.push('El teléfono debe contener solo números.')
  if (createErrors.value.length) return

  try {
    createSaving.value = true

    const payload: any = {
      name: createForm.name.trim(),
      email: createForm.email.trim(),
      password: createForm.password.trim(),
      activo: createForm.activo ?? 'S',
      rol: 'E',
    }

    if (createForm.dni) payload.dni = createForm.dni.trim()
    if (createForm.telefono) payload.telefono = createForm.telefono.trim()
    if (createForm.domicilio) payload.domicilio = createForm.domicilio.trim()
    if (createForm.id_localidad != null) payload.id_localidad = Number(createForm.id_localidad)

    const nuevo = await crearAlumno(token, payload)
    items.value = [nuevo, ...items.value]

    cerrarCrear()
    showSuccess(`Alumno "${nuevo.name}" creado con éxito ✅`)
  } catch (e: any) {
    const msg = (e?.message ?? 'No se pudo crear').toString()
    createErrors.value = msg.split(' | ').map((s: string) => s.trim()).filter(Boolean)
  } finally {
    createSaving.value = false
  }
}

onMounted(() => {
  void cargar()
})
</script>

<style scoped>
.form-field {
  margin-top: 0.25rem;
  width: 100%;
  border-radius: 0.75rem;
  border: 1px solid rgb(226 232 240);
  padding: 0.5rem 0.75rem;
  font-size: 0.875rem;
  color: rgb(51 65 85);
}

.form-field:focus {
  outline: none;
  border-color: rgb(196 181 253);
  box-shadow: 0 0 0 2px rgb(237 233 254);
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
.fade-enter-active,
.fade-leave-active {
  transition: all 180ms ease;
}
</style>
