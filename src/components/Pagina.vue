<script setup>
// Una "hoja" del catálogo (un módulo): contenido + pie con Anterior / Siguiente.
import PieModulo from './PieModulo.vue'

defineProps({
  // La portada no lleva pie (termina con la franja oscura)
  pie: { type: Boolean, default: true },
})
</script>

<template>
  <section class="pagina">
    <slot />
    <PieModulo v-if="pie" />
  </section>
</template>
