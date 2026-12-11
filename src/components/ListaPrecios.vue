<script setup>
import Pagina from './Pagina.vue'
import { formatearPrecio, temaDe } from '../config/sitio.js'

defineProps({
  categorias: { type: Array, required: true },
})

const pasos = [
  { titulo: 'Elige', texto: 'Escoge el producto que más te guste.' },
  { titulo: 'Envía tu idea', texto: 'Mándanos tu foto, frase o logo por WhatsApp.' },
  { titulo: 'Aprueba', texto: 'Te mostramos el diseño y confirmamos tu pedido.' },
  { titulo: 'Recibe', texto: 'Lo sublimamos a mano y te lo entregamos.' },
]
</script>

<template>
  <Pagina id="precios">
    <div class="pagina__contenido">
      <h2 class="titulo-pagina">Lista de precios</h2>

      <div class="tabla-precios">
        <table>
          <thead>
            <tr>
              <th scope="col" class="tabla-precios__punto"><span class="sr-only">Categoría</span></th>
              <th scope="col">Producto</th>
              <th scope="col" class="num">Precio unidad</th>
              <th scope="col" class="num">Por mayor <span class="tabla-precios__nota">(6+ und.)</span></th>
            </tr>
          </thead>
          <tbody>
            <template v-for="categoria in categorias" :key="categoria.id">
              <tr v-for="producto in categoria.productos" :key="producto.id">
                <td class="tabla-precios__punto" :class="`tema--${temaDe(categoria)}`">
                  <span class="punto" aria-hidden="true"></span>
                  <span class="sr-only">{{ categoria.nombre }}</span>
                </td>
                <td>{{ producto.nombre }}</td>
                <td class="num">{{ formatearPrecio(producto.precio) }}</td>
                <td class="num">
                  <template v-if="producto.precio_mayor != null">
                    {{ formatearPrecio(producto.precio_mayor) }}
                  </template>
                  <span v-else class="consultar">Consultar</span>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>

      <h2 class="subtitulo-pagina">Cómo hacer tu pedido</h2>
      <ol class="pasos">
        <li v-for="(paso, i) in pasos" :key="paso.titulo" class="paso">
          <span class="paso__numero" aria-hidden="true">{{ i + 1 }}</span>
          <h3>{{ paso.titulo }}</h3>
          <p>{{ paso.texto }}</p>
        </li>
      </ol>
    </div>
  </Pagina>
</template>
