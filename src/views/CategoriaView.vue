<script setup>
// Módulo de una categoría: busca la categoría por su slug en el catálogo cargado.
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import SeccionCategoria from '../components/SeccionCategoria.vue'
import EstadoCarga from '../components/EstadoCarga.vue'
import { useCatalogo } from '../composables/useCatalogo.js'

const props = defineProps({
  slug: { type: String, required: true },
})

const { categorias, cargando, error, cargarCatalogo } = useCatalogo()
const categoria = computed(() => categorias.value.find((c) => c.slug === props.slug))
</script>

<template>
  <SeccionCategoria v-if="categoria" :categoria="categoria" />
  <EstadoCarga v-else :cargando="cargando" :error="error" @reintentar="cargarCatalogo">
    <p class="estado__titulo">Esta sección no existe</p>
    <p>Puede que la hayamos movido o que el enlace esté incompleto.</p>
    <RouterLink to="/" class="estado__boton">Ir al inicio</RouterLink>
  </EstadoCarga>
</template>
