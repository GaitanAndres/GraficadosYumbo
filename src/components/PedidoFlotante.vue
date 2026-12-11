<script setup>
// Barra fija abajo con el resumen del pedido + panel para revisarlo y enviarlo por WhatsApp.
// Si el pedido está vacío, muestra un botón para escribir directo por WhatsApp.
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import Icono from './Icono.vue'
import SelectorCantidad from './SelectorCantidad.vue'
import { formatearPrecio } from '../config/sitio.js'
import { usePedido, MINIMO_MAYOR } from '../composables/usePedido.js'
import { registrarPedido, mensajeWhatsApp, enlaceWhatsApp } from '../controllers/PedidoController.js'

const { lineas, unidades, total, cliente, cambiarCantidad, quitar, vaciar } = usePedido()

const dialogo = ref(null)
const abierto = ref(false)
// 'editando' | 'enviando' | 'enviado'
const estado = ref('editando')
const error = ref('')
// Datos del pedido ya enviado (el carrito se vacía, pero se sigue mostrando el resumen)
const enviado = ref(null)

const enlaceContacto = enlaceWhatsApp('¡Hola, Graficados Yumbo! Quiero información sobre sus productos.')

// Mensaje sin número de pedido, por si el servidor falla y se quiere enviar igual
const enlaceSinRegistro = computed(() =>
  enlaceWhatsApp(mensajeWhatsApp({ cliente: cliente.value, lineas: lineas.value, total: total.value }))
)

const hayMayor = computed(() => lineas.value.some((l) => l.esMayor))
const faltanParaMayor = computed(() =>
  lineas.value.some((l) => l.producto.precio_mayor != null && !l.esMayor && l.cantidad >= MINIMO_MAYOR - 2)
)

function abrir() {
  estado.value = 'editando'
  error.value = ''
  abierto.value = true
  dialogo.value?.showModal()
}

function cerrar() {
  dialogo.value?.close()
}

// El diálogo se puede cerrar con Esc o con el botón: aquí se sincroniza el estado
function alCerrar() {
  abierto.value = false
  if (estado.value === 'enviado') {
    estado.value = 'editando'
    enviado.value = null
  }
}

// Clic en el fondo oscuro (fuera del panel) cierra
function clicFondo(evento) {
  if (evento.target === dialogo.value) cerrar()
}

// Si se quitan todos los productos mientras se edita, se cierra el panel
watch(unidades, (n) => {
  if (n === 0 && estado.value === 'editando' && abierto.value) cerrar()
})

// Evita que la página de atrás se desplace mientras el panel está abierto
watch(abierto, (valor) => {
  document.documentElement.classList.toggle('sin-scroll', valor)
})
onBeforeUnmount(() => document.documentElement.classList.remove('sin-scroll'))

async function enviarPedido() {
  if (estado.value === 'enviando') return
  error.value = ''
  estado.value = 'enviando'

  const resultado = await registrarPedido(cliente.value, lineas.value)

  if (typeof resultado === 'string') {
    error.value = resultado.replace(/^Error:\s*/, '')
    estado.value = 'editando'
    return
  }

  const mensaje = mensajeWhatsApp({
    cliente: cliente.value,
    lineas: lineas.value,
    total: resultado.total,
    numero: resultado.pedido_id,
  })
  enviado.value = {
    numero: resultado.pedido_id,
    total: resultado.total,
    enlace: enlaceWhatsApp(mensaje),
  }
  estado.value = 'enviado'
  vaciar()

  // Intenta abrir WhatsApp de una vez; si el navegador lo bloquea, queda el botón en el panel
  window.open(enviado.value.enlace, '_blank', 'noopener')
}
</script>

<template>
  <!-- Barra inferior con el resumen del pedido -->
  <Transition name="barra">
    <div v-if="unidades && !abierto" class="barra-pedido">
      <button type="button" class="barra-pedido__boton" @click="abrir">
        <span class="barra-pedido__icono">
          <Icono nombre="bolsa" :tamano="20" />
          <span class="barra-pedido__contador">{{ unidades }}</span>
        </span>
        <span class="barra-pedido__texto">
          <strong>Ver mi pedido</strong>
          <span>{{ unidades }} {{ unidades === 1 ? 'unidad' : 'unidades' }}</span>
        </span>
        <span class="barra-pedido__total">{{ formatearPrecio(total) }}</span>
      </button>
    </div>
  </Transition>

  <!-- Sin pedido: botón para escribir directo -->
  <a
    v-if="!unidades && !abierto"
    class="boton-whatsapp"
    :href="enlaceContacto"
    target="_blank"
    rel="noopener"
    aria-label="Escríbenos por WhatsApp"
  >
    <Icono nombre="mensaje" :tamano="24" />
  </a>

  <!-- Panel del pedido -->
  <dialog
    ref="dialogo"
    class="panel-pedido"
    aria-labelledby="titulo-pedido"
    @close="alCerrar"
    @click="clicFondo"
  >
    <div class="panel-pedido__caja">
      <header class="panel-pedido__cabecera">
        <h2 id="titulo-pedido">{{ estado === 'enviado' ? '¡Pedido registrado!' : 'Tu pedido' }}</h2>
        <button type="button" class="panel-pedido__cerrar" aria-label="Cerrar" @click="cerrar">
          <Icono nombre="cerrar" :tamano="20" />
        </button>
      </header>

      <!-- Pedido enviado -->
      <div v-if="estado === 'enviado' && enviado" class="panel-pedido__listo">
        <Icono nombre="listo" :tamano="52" :grosor="1.6" class="panel-pedido__listo-icono" />
        <p class="panel-pedido__numero">Pedido #{{ enviado.numero }}</p>
        <p>
          Total: <strong>{{ formatearPrecio(enviado.total) }}</strong>
        </p>
        <p class="panel-pedido__ayuda">
          Envíanos el mensaje por WhatsApp para confirmarlo. Te mostraremos el diseño antes de
          sublimarlo.
        </p>
        <a class="boton-principal" :href="enviado.enlace" target="_blank" rel="noopener">
          <Icono nombre="mensaje" :tamano="18" />
          Abrir WhatsApp
        </a>
        <button type="button" class="boton-secundario" @click="cerrar">Seguir mirando</button>
      </div>

      <!-- Revisar y enviar -->
      <form v-else class="panel-pedido__cuerpo" @submit.prevent="enviarPedido">
        <ul class="lineas">
          <li v-for="linea in lineas" :key="linea.producto.id" class="linea">
            <div class="linea__info">
              <p class="linea__nombre">{{ linea.producto.nombre }}</p>
              <p class="linea__detalle">
                {{ linea.categoria.nombre }} · {{ formatearPrecio(linea.precio) }} c/u
                <span v-if="linea.esMayor" class="linea__mayor">por mayor</span>
              </p>
            </div>
            <div class="linea__controles">
              <SelectorCantidad
                :cantidad="linea.cantidad"
                :nombre="linea.producto.nombre"
                @cambiar="cambiarCantidad(linea.producto, $event)"
              />
              <p class="linea__subtotal">{{ formatearPrecio(linea.subtotal) }}</p>
            </div>
            <button
              type="button"
              class="linea__quitar"
              :aria-label="`Quitar ${linea.producto.nombre} del pedido`"
              @click="quitar(linea.producto)"
            >
              <Icono nombre="cerrar" :tamano="14" :grosor="2.4" />
            </button>
          </li>
        </ul>

        <p v-if="hayMayor" class="panel-pedido__aviso panel-pedido__aviso--ok">
          Se aplicó el precio por mayor ({{ MINIMO_MAYOR }} unidades o más del mismo producto).
        </p>
        <p v-else-if="faltanParaMayor" class="panel-pedido__aviso">
          Desde {{ MINIMO_MAYOR }} unidades del mismo producto pagas precio por mayor.
        </p>

        <div class="panel-pedido__total">
          <span>Total</span>
          <strong>{{ formatearPrecio(total) }}</strong>
        </div>

        <div class="campos">
          <label class="campo">
            <span>Tu nombre</span>
            <input
              v-model="cliente.nombre"
              type="text"
              name="nombre"
              autocomplete="name"
              required
              minlength="2"
              maxlength="80"
            />
          </label>
          <label class="campo">
            <span>Teléfono <em>(opcional)</em></span>
            <input
              v-model="cliente.telefono"
              type="tel"
              name="telefono"
              autocomplete="tel"
              inputmode="tel"
              maxlength="20"
              pattern="[0-9 +\(\)\-]{7,20}"
              title="Solo números, espacios, +, ( ) y -"
            />
          </label>
          <label class="campo">
            <span>Cuéntanos tu idea <em>(opcional)</em></span>
            <textarea
              v-model="cliente.notas"
              name="notas"
              rows="3"
              maxlength="1000"
              placeholder="Frase, nombres, colores, tallas, para cuándo lo necesitas…"
            ></textarea>
          </label>
        </div>

        <div v-if="error" class="panel-pedido__error" role="alert">
          <p>{{ error }}</p>
          <a :href="enlaceSinRegistro" target="_blank" rel="noopener">
            ¿Sigue fallando? Envíalo solo por WhatsApp
          </a>
        </div>

        <button type="submit" class="boton-principal" :disabled="estado === 'enviando'">
          <Icono nombre="mensaje" :tamano="18" />
          {{ estado === 'enviando' ? 'Enviando…' : 'Enviar pedido por WhatsApp' }}
        </button>
        <p class="panel-pedido__ayuda">
          Lo recibimos por WhatsApp, te mostramos el diseño y confirmamos tu pedido antes de
          hacerlo. Aún no pagas nada.
        </p>
      </form>
    </div>
  </dialog>
</template>
