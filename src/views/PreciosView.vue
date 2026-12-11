<script setup>
// Módulo de la lista de precios (necesita el catálogo cargado).
import ListaPrecios from '../components/ListaPrecios.vue'
import EstadoCarga from '../components/EstadoCarga.vue'
import { useCatalogo } from '../composables/useCatalogo.js'

const { categorias, cargando, error, cargarCatalogo } = useCatalogo()
</script>

<template>
  <ListaPrecios v-if="categorias.length" :categorias="categorias" />
  <EstadoCarga v-else :cargando="cargando" :error="error" @reintentar="cargarCatalogo" />
</template>
