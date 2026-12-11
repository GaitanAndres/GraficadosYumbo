<script setup>
import { RouterLink } from 'vue-router'
import Pagina from './Pagina.vue'
import MarcoFoto from './MarcoFoto.vue'
import Infinito from './Infinito.vue'
import { FOTOS, temaDe } from '../config/sitio.js'
import { useCatalogo, rutaCategoria } from '../composables/useCatalogo.js'

const { categorias } = useCatalogo()
</script>

<template>
  <Pagina class="portada" :pie="false">
    <div class="portada__contenido">
      <h1 class="portada__logo">
        <img
          src="/img/logo.png"
          width="662"
          height="400"
          alt="Graficados Yumbo · Sublimados personalizados"
        />
      </h1>

      <p class="portada__lema">Ven y llévate un lindo detalle hecho a mano</p>

      <MarcoFoto
        class="portada__foto"
        :src="FOTOS.portada"
        alt="Mugs, camisetas, bolsos y otros productos sublimados por Graficados Yumbo"
        etiqueta="Foto principal"
        detalle="Composición con varios productos (666 × 320)"
        prioritaria
      />

      <nav class="portada__chips" aria-label="Categorías del catálogo">
        <RouterLink
          v-for="categoria in categorias"
          :key="categoria.id"
          :to="rutaCategoria(categoria)"
          class="chip"
          :class="`tema--${temaDe(categoria)}`"
        >
          {{ categoria.nombre }}
        </RouterLink>
      </nav>
    </div>

    <div class="portada__franja">
      <Infinito class="portada__infinito" />
      <div class="portada__franja-texto">
        <h2>Emprendimiento familiar y neurodiverso</h2>
        <p>Cada pieza es hecha a mano con paciencia, color y mucho cariño para todos ustedes.</p>
      </div>
      <p class="portada__origen">Hecho a mano <br />en Yumbo, Valle</p>
    </div>
  </Pagina>
</template>
