<script setup>
// Botones − / + con la cantidad en el medio (también se puede escribir).
import Icono from './Icono.vue'
import { MAXIMO_UNIDADES } from '../composables/usePedido.js'

const props = defineProps({
  cantidad: { type: Number, required: true },
  nombre: { type: String, required: true },
})
const emit = defineEmits(['cambiar'])

function escribir(evento) {
  const valor = evento.target.value
  // Mientras se borra para escribir otro número no se quita el producto
  if (valor === '') return
  emit('cambiar', Number(valor))
}

// Si se deja el campo vacío, vuelve a mostrar la cantidad actual
function alSalir(evento) {
  if (evento.target.value === '') evento.target.value = props.cantidad
}
</script>

<template>
  <div class="cantidad" role="group" :aria-label="`Cantidad de ${nombre}`">
    <button
      type="button"
      class="cantidad__boton"
      :aria-label="cantidad === 1 ? `Quitar ${nombre} del pedido` : `Una unidad menos de ${nombre}`"
      @click="emit('cambiar', cantidad - 1)"
    >
      <Icono :nombre="cantidad === 1 ? 'basura' : 'restar'" :tamano="15" :grosor="2.4" />
    </button>
    <input
      class="cantidad__valor"
      type="number"
      inputmode="numeric"
      min="1"
      :max="MAXIMO_UNIDADES"
      :value="cantidad"
      :aria-label="`Unidades de ${nombre}`"
      @focus="$event.target.select()"
      @input="escribir"
      @blur="alSalir"
    />
    <button
      type="button"
      class="cantidad__boton"
      :aria-label="`Una unidad más de ${nombre}`"
      :disabled="cantidad >= MAXIMO_UNIDADES"
      @click="emit('cambiar', cantidad + 1)"
    >
      <Icono nombre="sumar" :tamano="15" :grosor="2.4" />
    </button>
  </div>
</template>
