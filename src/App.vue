<script setup>
import { computed, onMounted, watchEffect } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import MenuModulos from './components/MenuModulos.vue'
import PedidoFlotante from './components/PedidoFlotante.vue'
import { useCatalogo } from './composables/useCatalogo.js'
import { usePedido } from './composables/usePedido.js'

const route = useRoute()
const { categorias, cargarCatalogo } = useCatalogo()
const { unidades } = usePedido()

onMounted(cargarCatalogo)

// La administración tiene su propia pantalla: sin el menú del catálogo ni el carrito
const esAdmin = computed(() => route.meta.admin === true)

// Título de la pestaña del navegador según el módulo abierto
watchEffect(() => {
  let titulo = route.meta.titulo
  if (route.name === 'categoria') {
    titulo = categorias.value.find((c) => c.slug === route.params.slug)?.nombre
  }
  document.title = titulo
    ? `${titulo} · Graficados Yumbo`
    : 'Graficados Yumbo · Sublimados personalizados'
})

// La portada ocupa justo la pantalla; los demás módulos dejan espacio abajo
// para que los botones flotantes (pedido / WhatsApp) no tapen el contenido
const espacioInferior = computed(() => route.name !== 'inicio' || unidades.value > 0)
</script>

<template>
  <RouterView v-if="esAdmin" />

  <template v-else>
    <MenuModulos />

    <main class="catalogo" :class="{ 'catalogo--espacio-inferior': espacioInferior }">
      <RouterView v-slot="{ Component, route: ruta }">
        <Transition name="modulo" mode="out-in">
          <component :is="Component" :key="ruta.path" />
        </Transition>
      </RouterView>
    </main>

    <PedidoFlotante v-if="categorias.length" />
  </template>
</template>
