<script setup>
// Se muestra en lugar de un módulo mientras carga o si el servidor no responde.
// Si ya cargó y no hay nada que mostrar, aparece el contenido que se le pase (o un texto por defecto).
import Pagina from './Pagina.vue'

defineProps({
  cargando: { type: Boolean, default: false },
  error: { type: String, default: '' },
})
defineEmits(['reintentar'])
</script>

<template>
  <Pagina>
    <div class="pagina__contenido estado" role="status" aria-live="polite">
      <template v-if="cargando">
        <span class="estado__giro" aria-hidden="true"></span>
        <p>Cargando el catálogo…</p>
      </template>
      <template v-else-if="error">
        <p class="estado__titulo">No pudimos cargar el catálogo</p>
        <p>{{ error }}</p>
        <button type="button" class="estado__boton" @click="$emit('reintentar')">Reintentar</button>
      </template>
      <slot v-else>
        <p>Pronto tendremos productos aquí.</p>
      </slot>
    </div>
  </Pagina>
</template>
