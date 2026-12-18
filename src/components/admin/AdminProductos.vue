<script setup>
import { computed, onMounted, ref } from 'vue'
import { listar, obtenerProductos } from '../../controllers/AdminController.js'
import EditorProducto from './EditorProducto.vue'
import AdminVacio from './AdminVacio.vue'
import Icono from '../Icono.vue'
import { pesos } from './formato.js'

const emit = defineEmits(['ir'])

const productos = ref([])
const insumos = ref([])
const margenes = ref({ conocido: 0, nuevo: 0, mayor: 0 })
const costoIndirecto = ref(0)
const cargando = ref(true)
const error = ref('')
const abierto = ref(null)
const filtro = ref('todos')

async function cargar() {
  cargando.value = true
  const [r, listaInsumos] = await Promise.all([obtenerProductos(), listar('insumos')])
  cargando.value = false
  const fallo = [r, listaInsumos].find((x) => typeof x === 'string')
  if (fallo) {
    error.value = fallo.replace(/^Error:\s*/, '')
    return
  }
  error.value = ''
  productos.value = r.productos
  margenes.value = r.margenes
  costoIndirecto.value = r.costo_indirecto
  insumos.value = listaInsumos
}

onMounted(cargar)

// Un producto está costeado cuando ya tiene insumos o mano de obra
const costeado = (p) => p.costo_materiales > 0 || p.costo_mano_obra > 0
const PRECIOS = ['precio_conocido', 'precio', 'precio_mayor']
const conPerdida = (p) => costeado(p) && PRECIOS.some((c) => p[c] != null && p[c] < p.costo_total)

const FILTROS = [
  { id: 'todos', nombre: 'Todos', cumple: () => true },
  { id: 'perdida', nombre: 'Con pérdida', cumple: conPerdida },
  { id: 'sin-costo', nombre: 'Sin costo', cumple: (p) => !costeado(p) },
]

const cuantos = computed(() =>
  Object.fromEntries(FILTROS.map((f) => [f.id, productos.value.filter(f.cumple).length]))
)
const hayCosteados = computed(() => cuantos.value['sin-costo'] < productos.value.length)

const grupos = computed(() => {
  const cumple = FILTROS.find((f) => f.id === filtro.value).cumple
  const porCategoria = new Map()
  for (const p of productos.value.filter(cumple)) {
    if (!porCategoria.has(p.categoria)) porCategoria.set(p.categoria, [])
    porCategoria.get(p.categoria).push(p)
  }
  return [...porCategoria].map(([categoria, lista]) => ({ categoria, lista }))
})

function estado(p) {
  if (!costeado(p)) return { texto: 'Sin costo calculado', tipo: 'pendiente' }
  if (conPerdida(p)) return { texto: `Cuesta ${pesos(p.costo_total)} · un precio da pérdida`, tipo: 'perdida' }
  return { texto: `Cuesta ${pesos(p.costo_total)} · te quedan ${pesos(p.precio - p.costo_total)}`, tipo: 'bien' }
}

function alternar(id) {
  abierto.value = abierto.value === id ? null : id
}

function alGuardar(fila) {
  productos.value = productos.value.map((p) => (p.producto_id === fila.producto_id ? fila : p))
  abierto.value = null
}
</script>

<template>
  <section>
    <header class="admin-encabezado">
      <h1 class="admin-titulo">Precios y costos</h1>
      <p class="admin-texto">Toca un producto para calcular su costo y ajustar sus precios.</p>
    </header>

    <p v-if="cargando && !productos.length" class="admin-cargando">Cargando…</p>
    <div v-else-if="error" class="admin-error" role="alert">
      {{ error }}
      <button type="button" class="admin-boton admin-boton--suave" @click="cargar">Intentar de nuevo</button>
    </div>

    <AdminVacio
      v-else-if="!productos.length"
      icono="paquete"
      titulo="No hay productos"
      texto="Los productos del catálogo aparecerán aquí."
    />

    <template v-else>
      <div v-if="!insumos.length" class="admin-nota">
        <span>Para calcular costos, primero registra tus insumos.</span>
        <button type="button" class="admin-enlace-texto" @click="emit('ir', 'insumos')">Ir a Insumos</button>
      </div>

      <p v-if="cuantos.perdida" class="admin-alerta" role="status">
        {{ cuantos.perdida === 1 ? '1 producto tiene' : `${cuantos.perdida} productos tienen` }}
        un precio por debajo de su costo.
      </p>

      <div v-if="hayCosteados" class="admin-filtros" role="group" aria-label="Filtrar productos">
        <button
          v-for="f in FILTROS"
          :key="f.id"
          type="button"
          class="admin-filtro"
          :class="{ 'admin-filtro--activo': filtro === f.id }"
          :aria-pressed="filtro === f.id"
          @click="filtro = f.id"
        >
          {{ f.nombre }} <span>{{ cuantos[f.id] }}</span>
        </button>
      </div>

      <p v-if="!grupos.length" class="admin-texto admin-sin-resultados">No hay productos en este filtro.</p>

      <section v-for="g in grupos" :key="g.categoria" class="admin-tarjeta admin-grupo">
        <h2 class="admin-grupo__titulo">{{ g.categoria }}</h2>

        <ul class="admin-productos">
          <li
            v-for="p in g.lista"
            :key="p.producto_id"
            class="admin-producto"
            :class="{ 'admin-producto--abierto': abierto === p.producto_id }"
          >
            <button
              type="button"
              class="admin-producto__fila"
              :aria-expanded="abierto === p.producto_id"
              @click="alternar(p.producto_id)"
            >
              <span class="admin-producto__texto">
                <span class="admin-producto__nombre">
                  {{ p.nombre }}
                  <span v-if="!p.activo" class="admin-etiqueta">Oculto</span>
                </span>
                <span class="admin-producto__estado" :class="`admin-producto__estado--${estado(p).tipo}`">
                  {{ estado(p).texto }}
                </span>
              </span>
              <span class="admin-producto__precio">{{ pesos(p.precio) }}</span>
              <Icono nombre="chevron" :tamano="18" class="admin-producto__chevron" />
            </button>

            <EditorProducto
              v-if="abierto === p.producto_id"
              :producto="p"
              :insumos="insumos"
              :margenes="margenes"
              :costo-indirecto="costoIndirecto"
              @guardado="alGuardar"
              @cerrar="abierto = null"
              @ir="emit('ir', $event)"
            />
          </li>
        </ul>
      </section>
    </template>
  </section>
</template>
