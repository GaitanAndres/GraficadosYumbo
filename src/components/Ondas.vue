<script setup>
// Ondas de colores de las cabeceras de categoría (una por color, de arriba hacia abajo).
defineProps({
  colores: { type: Array, required: true },
})

const SEPARACION = 21
const ONDA = 'M8 13 C 22 5, 38 1, 55 1 C 85 1, 120 18, 152 18 C 178 18, 200 10, 232 -2'
</script>

<template>
  <svg
    class="ondas"
    :viewBox="`0 -10 224 ${14 + SEPARACION * colores.length}`"
    fill="none"
    stroke-width="13"
    stroke-linecap="round"
    aria-hidden="true"
    focusable="false"
  >
    <path
      v-for="(color, i) in colores"
      :key="i"
      :d="ONDA"
      :transform="`translate(0 ${i * SEPARACION})`"
      :style="{ stroke: color }"
    />
  </svg>
</template>
