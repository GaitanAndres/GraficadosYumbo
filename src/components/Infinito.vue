<script setup>
// Símbolo del infinito de la neurodiversidad, con el degradado azul → magenta → amarillo.
import { useId } from 'vue'

const id = useId()
</script>

<template>
  <svg class="infinito" viewBox="0 0 24 12" fill="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient :id="id" x1="1" y1="0" x2="23" y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#0A7DD0" />
        <stop offset="0.5" stop-color="#DA0350" />
        <stop offset="1" stop-color="#F8D000" />
      </linearGradient>
    </defs>
    <path
      d="M12 6C10 3.33 8 2 6 2a4 4 0 1 0 0 8c2 0 4-1.33 6-4Zm0 0c2 2.67 4 4 6 4a4 4 0 0 0 0-8c-2 0-4 1.33-6 4Z"
      :stroke="`url(#${id})`"
      stroke-width="2.4"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
</template>
