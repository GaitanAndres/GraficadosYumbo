<script setup>
import { computed, onMounted, ref } from 'vue'
import {
  ESTADOS_PEDIDO,
  ORIGENES,
  cambiarEstadoPedido,
  obtenerPedidos,
} from '../../controllers/AdminController.js'
import FormularioVenta from './FormularioVenta.vue'
import AdminVacio from './AdminVacio.vue'
import Icono from '../Icono.vue'
import { fechaHora, pesos } from './formato.js'

const pedidos = ref([])
const cargando = ref(true)
const error = ref('')
const filtro = ref('')
const hayPedidos = ref(false)
const registrando = ref(false)
const aviso = ref('')

async function cargar() {
  cargando.value = true
  const r = await obtenerPedidos(filtro.value)
  cargando.value = false
  if (typeof r === 'string') {
    error.value = r.replace(/^Error:\s*/, '')
    return
  }
  error.value = ''
  pedidos.value = r
  if (!filtro.value) hayPedidos.value = r.length > 0
  else if (r.length) hayPedidos.value = true
}

onMounted(cargar)

function filtrar(estado) {
  filtro.value = estado
  cargar()
}

function abrirVenta() {
  aviso.value = ''
  registrando.value = true
}

async function cambiarEstado(pedido, estado) {
  const anterior = pedido.estado
  pedido.estado = estado
  const r = await cambiarEstadoPedido(pedido.id, estado)
  if (typeof r === 'string') {
    pedido.estado = anterior
    error.value = r.replace(/^Error:\s*/, '')
  }
}

function alRegistrar(resultado) {
  registrando.value = false
  aviso.value = `Venta #${resultado.pedido_id} registrada por ${pesos(resultado.total)}.`
  cargar()
}

const nombreOrigen = (valor) => ORIGENES.find((o) => o.valor === valor)?.nombre || 'Página web'

// Enlace para escribirle al cliente por WhatsApp (números de Colombia de 10 dígitos)
function enlaceWhatsApp(telefono) {
  const digitos = (telefono || '').replace(/\D/g, '')
  if (digitos.length === 10) return `https://wa.me/57${digitos}`
  if (digitos.length === 12 && digitos.startsWith('57')) return `https://wa.me/${digitos}`
  return null
}

const filtros = computed(() => [{ valor: '', nombre: 'Todos' }, ...ESTADOS_PEDIDO])
</script>

<template>
  <section>
    <header class="admin-encabezado admin-encabezado--con-accion">
      <h1 class="admin-titulo">Pedidos y ventas</h1>
      <button v-if="!registrando" type="button" class="admin-boton admin-boton--chico" @click="abrirVenta">
        <Icono nombre="sumar" :tamano="16" /> Registrar venta
      </button>
    </header>

    <p v-if="aviso" class="admin-exito" role="status">{{ aviso }}</p>

    <FormularioVenta v-if="registrando" @registrada="alRegistrar" @cerrar="registrando = false" />

    <div v-if="hayPedidos" class="admin-filtros" role="group" aria-label="Filtrar por estado">
      <button
        v-for="f in filtros"
        :key="f.valor"
        type="button"
        class="admin-filtro"
        :class="{ 'admin-filtro--activo': filtro === f.valor }"
        :aria-pressed="filtro === f.valor"
        @click="filtrar(f.valor)"
      >
        {{ f.nombre }}
      </button>
    </div>

    <p v-if="cargando && !pedidos.length" class="admin-cargando">Cargando…</p>
    <p v-else-if="error" class="admin-error" role="alert">{{ error }}</p>

    <div v-else-if="!pedidos.length && !filtro && !registrando" class="admin-tarjeta">
      <AdminVacio
        icono="bolsa"
        titulo="Aún no hay pedidos"
        texto="Los pedidos que hagan tus clientes en la página llegan aquí. También puedes registrar lo que vendas por WhatsApp o en persona."
        accion="Registrar una venta"
        @accion="abrirVenta"
      />
    </div>

    <p v-else-if="!pedidos.length && filtro" class="admin-texto admin-sin-resultados">No hay pedidos con este estado.</p>

    <ul v-else-if="pedidos.length" class="admin-pedidos">
      <li v-for="p in pedidos" :key="p.id" class="admin-tarjeta admin-pedido" :class="`admin-pedido--${p.estado}`">
        <header class="admin-pedido__cabecera">
          <div>
            <p class="admin-pedido__cliente">{{ p.cliente_nombre }}</p>
            <p class="admin-pedido__meta">#{{ p.id }} · {{ nombreOrigen(p.origen) }} · {{ fechaHora(p.creado_en) }}</p>
          </div>
          <strong class="admin-pedido__total">{{ pesos(p.total) }}</strong>
        </header>

        <ul class="admin-pedido__items">
          <li v-for="(item, i) in p.items" :key="i">
            <span>{{ item.cantidad }} × {{ item.nombre }}</span>
            <span>{{ pesos(item.subtotal) }}</span>
          </li>
        </ul>

        <p v-if="p.notas" class="admin-pedido__notas">{{ p.notas }}</p>

        <div class="admin-pedido__pie">
          <label class="admin-pedido__estado">
            <span class="sr-only">Estado del pedido #{{ p.id }}</span>
            <select :value="p.estado" @change="cambiarEstado(p, $event.target.value)">
              <option v-for="e in ESTADOS_PEDIDO" :key="e.valor" :value="e.valor">{{ e.nombre }}</option>
            </select>
          </label>
          <a
            v-if="enlaceWhatsApp(p.cliente_telefono)"
            :href="enlaceWhatsApp(p.cliente_telefono)"
            target="_blank"
            rel="noopener"
            class="admin-boton admin-boton--chico admin-boton--whatsapp"
          >
            <Icono nombre="mensaje" :tamano="16" /> WhatsApp
          </a>
          <span v-else-if="p.cliente_telefono" class="admin-pedido__telefono">{{ p.cliente_telefono }}</span>
        </div>
      </li>
    </ul>
    <p v-if="pedidos.length === 100" class="admin-ayuda">Se muestran los 100 más recientes.</p>
  </section>
</template>
