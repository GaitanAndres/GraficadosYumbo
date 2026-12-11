<script setup>
import { computed } from 'vue'
import Pagina from './Pagina.vue'
import Ondas from './Ondas.vue'
import Icono from './Icono.vue'
import TarjetaProducto from './TarjetaProducto.vue'
import { TEMAS, temaDe } from '../config/sitio.js'

const props = defineProps({
  categoria: { type: Object, required: true },
})

const tema = computed(() => temaDe(props.categoria))
// Con 5 productos o más, en pantallas anchas se muestran en 3 columnas (como "Y mucho más")
const tresColumnas = computed(() => props.categoria.productos.length >= 5)
</script>

<template>
  <Pagina :id="categoria.slug" class="categoria" :class="`tema--${tema}`">
    <header class="categoria__cabecera">
      <Ondas :colores="TEMAS[tema].ondas" />
      <h2>{{ categoria.nombre }}</h2>
      <p v-if="categoria.subtitulo">{{ categoria.subtitulo }}</p>
    </header>

    <div class="pagina__contenido">
      <div class="productos" :class="{ 'productos--3': tresColumnas }">
        <TarjetaProducto
          v-for="producto in categoria.productos"
          :key="producto.id"
          :producto="producto"
        />
      </div>

      <aside v-if="categoria.nota" class="nota">
        <Icono :nombre="TEMAS[tema].iconoNota" :tamano="18" />
        <p>{{ categoria.nota }}</p>
      </aside>
    </div>
  </Pagina>
</template>
