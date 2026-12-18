<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import '../components/admin/admin.css'
import { sesion, cerrarSesion } from '../controllers/AdminController.js'
import AdminLogin from '../components/admin/AdminLogin.vue'
import AdminResumen from '../components/admin/AdminResumen.vue'
import AdminProductos from '../components/admin/AdminProductos.vue'
import AdminInsumos from '../components/admin/AdminInsumos.vue'
import AdminGastos from '../components/admin/AdminGastos.vue'
import AdminPedidos from '../components/admin/AdminPedidos.vue'

const SECCIONES = [
  { id: 'resumen', nombre: 'Resumen', componente: AdminResumen },
  { id: 'productos', nombre: 'Precios y costos', componente: AdminProductos },
  { id: 'insumos', nombre: 'Insumos', componente: AdminInsumos },
  { id: 'gastos', nombre: 'Gastos y máquinas', componente: AdminGastos },
  { id: 'pedidos', nombre: 'Pedidos y ventas', componente: AdminPedidos },
]

const route = useRoute()
const router = useRouter()

// La sección abierta va en la dirección (#/admin?seccion=insumos): al recargar no se pierde
const seccion = computed(() => SECCIONES.find((s) => s.id === route.query.seccion) || SECCIONES[0])

function irA(id) {
  router.replace({ query: id === 'resumen' ? {} : { seccion: id } })
  window.scrollTo({ top: 0 })
}
</script>

<template>
  <div class="admin">
    <header class="admin-cabecera">
      <div class="admin-cabecera__interior">
        <div class="admin-cabecera__marca">
          <svg viewBox="0 0 64 64" width="34" height="34" aria-hidden="true" focusable="false">
            <rect width="64" height="64" rx="14" fill="#0B1424" />
            <g fill="none" stroke-linecap="round" stroke-width="7">
              <path d="M10 22c8-7 16-8 24-4s14 4 20-1" stroke="#0A7DD0" />
              <path d="M10 34c8-7 16-8 24-4s14 4 20-1" stroke="#DA0350" />
              <path d="M10 46c8-7 16-8 24-4s14 4 20-1" stroke="#F8D000" />
            </g>
          </svg>
          <div>
            <p class="admin-cabecera__nombre">Graficados <strong>Yumbo</strong></p>
            <p class="admin-cabecera__rol">Administración</p>
          </div>
        </div>

        <div class="admin-cabecera__acciones">
          <RouterLink to="/" class="admin-enlace">Ver catálogo</RouterLink>
          <button v-if="sesion" type="button" class="admin-enlace" @click="cerrarSesion()">Salir</button>
        </div>
      </div>

      <nav v-if="sesion" class="admin-pestanas" aria-label="Secciones de la administración">
        <button
          v-for="s in SECCIONES"
          :key="s.id"
          type="button"
          class="admin-pestana"
          :class="{ 'admin-pestana--activa': s.id === seccion.id }"
          :aria-current="s.id === seccion.id ? 'page' : undefined"
          @click="irA(s.id)"
        >
          {{ s.nombre }}
        </button>
      </nav>
    </header>

    <main class="admin-contenido">
      <AdminLogin v-if="!sesion" />
      <component :is="seccion.componente" v-else :key="seccion.id" @ir="irA" />
    </main>
  </div>
</template>
