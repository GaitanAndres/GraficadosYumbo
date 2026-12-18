<script setup>
// Menú fijo arriba con todos los módulos. En el celular se desliza de lado
// y siempre deja visible el módulo en el que se está.
import { ref, watch, nextTick } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useCatalogo } from '../composables/useCatalogo.js'
import AccesoAdmin from './AccesoAdmin.vue'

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
      <div class="menu__marca">
        <!-- El icono de la marca abre el acceso a la administración -->
        <AccesoAdmin />
        <!-- "custom": el nombre lleva al inicio pero no se marca como página actual (eso lo hace la pestaña Inicio) -->
        <RouterLink v-slot="{ href, navigate }" to="/" custom>
          <a :href="href" class="menu__marca-texto" aria-label="Graficados Yumbo, ir al inicio" @click="navigate">
            Graficados <strong>Yumbo</strong>
          </a>
        </RouterLink>
      </div>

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
