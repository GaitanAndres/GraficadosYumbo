<script setup>
// Menú fijo arriba con todos los módulos. En el celular se desliza de lado
// y siempre deja visible el módulo en el que se está.
import { ref, watch, nextTick } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useCatalogo } from '../composables/useCatalogo.js'

const route = useRoute()
const { modulos } = useCatalogo()
const lista = ref(null)

const esActivo = (modulo) => route.path === modulo.ruta

// Desplaza el menú para que el módulo activo quede a la vista (centrado)
watch(
  () => [route.path, modulos.value.length],
  async () => {
    await nextTick()
    const contenedor = lista.value
    const activo = contenedor?.querySelector('[aria-current="page"]')
    if (!contenedor || !activo) return

    const destino = activo.offsetLeft - (contenedor.clientWidth - activo.offsetWidth) / 2
    const suave = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    contenedor.scrollTo({ left: Math.max(0, destino), behavior: suave ? 'smooth' : 'auto' })
  },
  { immediate: true }
)
</script>

<template>
  <nav class="menu" aria-label="Secciones de la página">
    <div class="menu__interior">
      <!-- "custom": el logo lleva al inicio pero no se marca como página actual (eso lo hace la pestaña Inicio) -->
      <RouterLink v-slot="{ href, navigate }" to="/" custom>
        <a :href="href" class="menu__marca" aria-label="Graficados Yumbo, ir al inicio" @click="navigate">
          <svg class="menu__marca-icono" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
            <rect width="64" height="64" rx="14" fill="#0B1424" />
            <g fill="none" stroke-linecap="round" stroke-width="7">
              <path d="M10 22c8-7 16-8 24-4s14 4 20-1" stroke="#0A7DD0" />
              <path d="M10 34c8-7 16-8 24-4s14 4 20-1" stroke="#DA0350" />
              <path d="M10 46c8-7 16-8 24-4s14 4 20-1" stroke="#F8D000" />
            </g>
          </svg>
          <span>Graficados <strong>Yumbo</strong></span>
        </a>
      </RouterLink>

      <ul ref="lista" class="menu__lista">
        <li v-for="modulo in modulos" :key="modulo.id">
          <RouterLink
            :to="modulo.ruta"
            class="menu__enlace"
            :class="[{ 'menu__enlace--activo': esActivo(modulo) }, modulo.tema && `tema--${modulo.tema}`]"
            :aria-current="esActivo(modulo) ? 'page' : undefined"
          >
            <span v-if="modulo.tema" class="menu__punto" aria-hidden="true"></span>
            {{ modulo.nombre }}
          </RouterLink>
        </li>
      </ul>
    </div>
  </nav>
</template>
