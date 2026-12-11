<script setup>
// Muestra una foto; si no hay (o no carga) muestra el recuadro punteado del diseño.
import { ref, watch } from 'vue'
import Icono from './Icono.vue'

const props = defineProps({
  src: { type: String, default: '' },
  alt: { type: String, default: '' },
  etiqueta: { type: String, default: 'Foto del producto' },
  detalle: { type: String, default: '' },
  // La foto principal se carga de inmediato; las demás cuando se acercan a la pantalla
  prioritaria: { type: Boolean, default: false },
})

const fallo = ref(false)
watch(() => props.src, () => { fallo.value = false })
</script>

<template>
  <div class="foto" :class="{ 'foto--vacia': !src || fallo }">
    <img
      v-if="src && !fallo"
      :src="src"
      :alt="alt"
      :loading="prioritaria ? 'eager' : 'lazy'"
      decoding="async"
      @error="fallo = true"
    />
    <div v-else class="foto__vacia">
      <Icono nombre="imagen" :tamano="26" :grosor="1.8" />
      <strong>{{ etiqueta }}</strong>
      <span v-if="detalle">{{ detalle }}</span>
    </div>
  </div>
</template>
