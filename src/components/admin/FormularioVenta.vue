<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ORIGENES, obtenerProductos, registrarVenta } from '../../controllers/AdminController.js'
import Icono from '../Icono.vue'
import { hoyColombia, numeroDe, pesos } from './formato.js'

const emit = defineEmits(['registrada', 'cerrar'])

const OTRO = 'otro'
const TIPOS_CLIENTE = [
  { valor: 'conocido', nombre: 'Persona conocida', precio: 'precio_conocido' },
  { valor: 'nuevo', nombre: 'Cliente nuevo', precio: 'precio' },
  { valor: 'mayor', nombre: 'Por mayor', precio: 'precio_mayor' },
]

const productos = ref([])
const errorProductos = ref('')
const venta = reactive({
  cliente_nombre: '',
  cliente_telefono: '',
  origen: 'whatsapp',
  tipo: 'nuevo',
  fecha: hoyColombia(),
  notas: '',
})
const lineas = ref([])
const enviando = ref(false)
const error = ref('')

onMounted(async () => {
  const r = await obtenerProductos()
  if (typeof r === 'string') {
    errorProductos.value = r.replace(/^Error:\s*/, '')
    return
  }
  productos.value = r.productos
  agregarLinea()
})

const productoPorId = computed(() => new Map(productos.value.map((p) => [p.producto_id, p])))

// Precio según el tipo de cliente; si ese precio no existe se usa el de cliente nuevo
function precioPara(productoId) {
  const p = productoPorId.value.get(productoId)
  if (!p) return ''
  const campo = TIPOS_CLIENTE.find((t) => t.valor === venta.tipo).precio
  return p[campo] ?? p.precio
}

function agregarLinea() {
  const primero = productos.value[0]
  lineas.value.push({
    producto: primero ? primero.producto_id : OTRO,
    nombre: '',
    cantidad: 1,
    precio_unitario: primero ? precioPara(primero.producto_id) : '',
  })
}

function alCambiarProducto(linea) {
  if (linea.producto !== OTRO) linea.precio_unitario = precioPara(linea.producto)
}

function alCambiarTipo() {
  for (const l of lineas.value) alCambiarProducto(l)
}

const total = computed(() =>
  lineas.value.reduce((t, l) => t + (numeroDe(l.cantidad) || 0) * (numeroDe(l.precio_unitario) || 0), 0)
)

async function registrar() {
  error.value = ''
  if (!lineas.value.length) {
    error.value = 'Agrega al menos un producto'
    return
  }

  enviando.value = true
  const r = await registrarVenta({
    cliente_nombre: venta.cliente_nombre.trim(),
    cliente_telefono: venta.cliente_telefono.trim() || null,
    notas: venta.notas.trim() || null,
    origen: venta.origen,
    estado: 'entregado',
    fecha: venta.fecha || null,
    items: lineas.value.map((l) =>
      l.producto === OTRO
        ? { nombre: l.nombre.trim(), cantidad: Number(l.cantidad), precio_unitario: Number(l.precio_unitario) }
        : { producto_id: l.producto, cantidad: Number(l.cantidad), precio_unitario: Number(l.precio_unitario) }
    ),
  })
  enviando.value = false

  if (typeof r === 'string') {
    error.value = r.replace(/^Error:\s*/, '')
    return
  }
  emit('registrada', r)
}
</script>

<template>
  <form class="admin-tarjeta admin-formulario admin-venta" @submit.prevent="registrar">
    <h2 class="admin-subtitulo">Registrar una venta</h2>

    <p v-if="errorProductos" class="admin-error" role="alert">{{ errorProductos }}</p>

    <label class="admin-campo">
      <span>Cliente</span>
      <input v-model="venta.cliente_nombre" type="text" minlength="2" maxlength="80" required autocomplete="off" />
    </label>

    <div class="admin-campos-2">
      <label class="admin-campo">
        <span>Teléfono <em>(opcional)</em></span>
        <input v-model="venta.cliente_telefono" type="tel" maxlength="20" inputmode="tel" autocomplete="off" />
      </label>
      <label class="admin-campo">
        <span>Fecha</span>
        <input v-model="venta.fecha" type="date" :max="hoyColombia()" required />
      </label>
    </div>

    <div class="admin-campos-2">
      <label class="admin-campo">
        <span>¿Por dónde te compró?</span>
        <select v-model="venta.origen">
          <option v-for="o in ORIGENES" :key="o.valor" :value="o.valor">{{ o.nombre }}</option>
        </select>
      </label>
      <label class="admin-campo">
        <span>Tipo de cliente</span>
        <select v-model="venta.tipo" @change="alCambiarTipo">
          <option v-for="t in TIPOS_CLIENTE" :key="t.valor" :value="t.valor">{{ t.nombre }}</option>
        </select>
      </label>
    </div>

    <p class="admin-campo__grupo">Productos</p>
    <ul class="admin-venta__lineas">
      <li v-for="(l, i) in lineas" :key="i" class="admin-venta__linea">
        <div class="admin-venta__producto">
          <select v-model="l.producto" :aria-label="`Producto ${i + 1}`" @change="alCambiarProducto(l)">
            <option v-for="p in productos" :key="p.producto_id" :value="p.producto_id">{{ p.nombre }}</option>
            <option :value="OTRO">Otro (escribir)</option>
          </select>
          <button type="button" class="admin-icono-boton" :aria-label="`Quitar producto ${i + 1}`" @click="lineas.splice(i, 1)">
            <Icono nombre="cerrar" :tamano="18" />
          </button>
        </div>
        <input
          v-if="l.producto === OTRO"
          v-model="l.nombre"
          type="text"
          minlength="2"
          maxlength="120"
          placeholder="¿Qué vendiste?"
          :aria-label="`Nombre del producto ${i + 1}`"
          required
        />
        <div class="admin-venta__numeros">
          <label class="admin-campo">
            <span>Cantidad</span>
            <input v-model="l.cantidad" type="number" min="1" max="500" step="1" inputmode="numeric" required @focus="$event.target.select()" />
          </label>
          <label class="admin-campo">
            <span>Precio c/u</span>
            <span class="admin-campo__prefijo">
              <em>$</em>
              <input v-model="l.precio_unitario" type="number" min="0" step="1" inputmode="numeric" required />
            </span>
          </label>
        </div>
      </li>
    </ul>
    <button type="button" class="admin-boton admin-boton--chico admin-boton--suave admin-venta__agregar" @click="agregarLinea">
      <Icono nombre="sumar" :tamano="16" /> Otro producto
    </button>

    <label class="admin-campo">
      <span>Notas <em>(opcional)</em></span>
      <textarea v-model="venta.notas" rows="2" maxlength="1000"></textarea>
    </label>

    <div class="admin-venta__total">
      <span>Total</span>
      <strong>{{ pesos(total) }}</strong>
    </div>

    <p v-if="error" class="admin-error" role="alert">{{ error }}</p>

    <div class="admin-botones">
      <button type="button" class="admin-boton admin-boton--suave" @click="emit('cerrar')">Cancelar</button>
      <button type="submit" class="admin-boton" :disabled="enviando">{{ enviando ? 'Guardando…' : 'Registrar venta' }}</button>
    </div>
  </form>
</template>
