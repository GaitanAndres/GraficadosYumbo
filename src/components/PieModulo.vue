<script setup>
// Pie de cada módulo: botones para ir al módulo anterior y al siguiente.
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import Icono from './Icono.vue'
import { useCatalogo } from '../composables/useCatalogo.js'

const route = useRoute()
const { modulos } = useCatalogo()

const indice = computed(() => modulos.value.findIndex((m) => m.ruta === route.path))
const anterior = computed(() => (indice.value > 0 ? modulos.value[indice.value - 1] : null))
const siguiente = computed(() =>
  indice.value >= 0 && indice.value < modulos.value.length - 1 ? modulos.value[indice.value + 1] : null
)
</script>

<template>
  <footer class="pie-modulo">
    <nav v-if="anterior || siguiente" class="pie-modulo__nav" aria-label="Otras secciones">
      <RouterLink v-if="anterior" :to="anterior.ruta" class="pie-modulo__enlace">
        <span><Icono nombre="flecha-izquierda" :tamano="14" :grosor="2.4" /> Anterior</span>
        <strong>{{ anterior.nombre }}</strong>
      </RouterLink>
      <RouterLink
        v-if="siguiente"
        :to="siguiente.ruta"
        class="pie-modulo__enlace pie-modulo__enlace--siguiente"
      >
        <span>Siguiente <Icono nombre="flecha-derecha" :tamano="14" :grosor="2.4" /></span>
        <strong>{{ siguiente.nombre }}</strong>
      </RouterLink>
    </nav>
    <p class="pie-modulo__marca">Graficados Yumbo · Sublimados personalizados</p>
  </footer>
</template>
