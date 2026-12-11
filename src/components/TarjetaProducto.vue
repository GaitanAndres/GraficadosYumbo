<script setup>
import { computed } from 'vue'
import MarcoFoto from './MarcoFoto.vue'
import SelectorCantidad from './SelectorCantidad.vue'
import Icono from './Icono.vue'
import { formatearPrecio } from '../config/sitio.js'
import { usePedido } from '../composables/usePedido.js'

const props = defineProps({
  producto: { type: Object, required: true },
})

const { cantidadDe, cambiarCantidad, agregar } = usePedido()
const cantidad = computed(() => cantidadDe(props.producto))
</script>

<template>
  <article class="producto" :class="{ 'producto--elegido': cantidad }">
    <MarcoFoto class="producto__foto" :src="producto.imagen_url || ''" :alt="producto.nombre" />

    <div class="producto__cuerpo">
      <h3 class="producto__nombre">{{ producto.nombre }}</h3>
      <p v-if="producto.descripcion" class="producto__descripcion">{{ producto.descripcion }}</p>

      <div class="producto__pie">
        <ul v-if="producto.etiquetas?.length" class="etiquetas" aria-label="Características">
          <li v-for="etiqueta in producto.etiquetas" :key="etiqueta" class="etiqueta">
            {{ etiqueta }}
          </li>
        </ul>
        <p class="precio">{{ formatearPrecio(producto.precio) }}</p>
      </div>

      <div class="producto__accion">
        <SelectorCantidad
          v-if="cantidad"
          :cantidad="cantidad"
          :nombre="producto.nombre"
          @cambiar="cambiarCantidad(producto, $event)"
        />
        <button v-else type="button" class="boton-agregar" @click="agregar(producto)">
          <Icono nombre="sumar" :tamano="15" :grosor="2.4" />
          Agregar
          <span class="sr-only">{{ producto.nombre }} al pedido</span>
        </button>
      </div>
    </div>
  </article>
</template>
