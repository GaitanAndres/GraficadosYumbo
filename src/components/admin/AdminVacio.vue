<script setup>
// Estado vacío: un icono, qué va aquí y el botón para empezar.
import Icono from '../Icono.vue'

defineProps({
  icono: { type: String, default: 'mas' },
  titulo: { type: String, required: true },
  texto: { type: String, default: '' },
  accion: { type: String, default: '' },
})

const emit = defineEmits(['accion'])
</script>

<template>
  <div class="admin-vacio">
    <span class="admin-vacio__icono">
      <Icono :nombre="icono" :tamano="22" :grosor="1.75" />
    </span>
    <p class="admin-vacio__titulo">{{ titulo }}</p>
    <p v-if="texto" class="admin-vacio__texto">{{ texto }}</p>
    <button v-if="accion" type="button" class="admin-boton admin-boton--chico" @click="emit('accion')">
      <Icono nombre="sumar" :tamano="16" /> {{ accion }}
    </button>
  </div>
</template>
