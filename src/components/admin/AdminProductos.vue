<script setup>
import { computed, onMounted, ref } from 'vue'
import { listar, obtenerProductos } from '../../controllers/AdminController.js'
import EditorProducto from './EditorProducto.vue'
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

// Tres tipos de cliente, como en la plantilla de precios de la bitácora
const TIPOS = [
  { id: 'conocido', nombre: 'Persona conocida', precio: 'precio_conocido', sugerido: 'sugerido_conocido' },
  { id: 'nuevo', nombre: 'Cliente nuevo', precio: 'precio', sugerido: 'sugerido_nuevo' },
  { id: 'mayor', nombre: 'Por mayor (6+)', precio: 'precio_mayor', sugerido: 'sugerido_mayor' },
]

const sinCostear = (p) => p.costo_materiales === 0 && p.costo_mano_obra === 0
const conPerdida = (p) => TIPOS.some((t) => p[t.precio] != null && p[t.precio] < p.costo_total)

const FILTROS = [
  { id: 'todos', nombre: 'Todos', cumple: () => true },
  { id: 'perdida', nombre: 'Por debajo del costo', cumple: (p) => !sinCostear(p) && conPerdida(p) },
  { id: 'sin-costear', nombre: 'Sin costear', cumple: sinCostear },
]

const cuantos = computed(() =>
  Object.fromEntries(FILTROS.map((f) => [f.id, productos.value.filter(f.cumple).length]))
)

const grupos = computed(() => {
  const cumple = FILTROS.find((f) => f.id === filtro.value).cumple
  const porCategoria = new Map()
  for (const p of productos.value.filter(cumple)) {
    if (!porCategoria.has(p.categoria)) porCategoria.set(p.categoria, [])
    porCategoria.get(p.categoria).push(p)
  }
  return [...porCategoria].map(([categoria, lista]) => ({ categoria, lista }))
})

function ganancia(p, tipo) {
  const precio = p[tipo.precio]
  if (precio == null || sinCostear(p)) return null
  const valor = precio - p.costo_total
  return { valor, porcentaje: precio ? Math.round((valor / precio) * 100) : 0 }
}

function alGuardar(fila) {
  productos.value = productos.value.map((p) => (p.producto_id === fila.producto_id ? fila : p))
  abierto.value = null
}
</script>

<template>
  <section>
    <h1 class="admin-titulo">Precios y costos</h1>
    <p class="admin-texto admin-intro">
      Cuánto cuesta hacer cada producto y cuánto te queda con cada tipo de cliente. El costo suma
      los insumos que gasta, la mano de obra y {{ pesos(costoIndirecto) }} de gastos fijos por unidad
      (<button type="button" class="admin-enlace-texto" @click="emit('ir', 'gastos')">gastos y máquinas</button>).
    </p>

    <p v-if="cargando && !productos.length" class="admin-cargando">Cargando…</p>
    <div v-else-if="error" class="admin-error" role="alert">
      {{ error }}
      <button type="button" class="admin-boton admin-boton--suave" @click="cargar">Intentar de nuevo</button>
    </div>

    <template v-else>
      <div v-if="cuantos.perdida" class="admin-alerta" role="status">
        <strong>{{ cuantos.perdida }} {{ cuantos.perdida === 1 ? 'producto se vende' : 'productos se venden' }} por debajo de lo que cuesta hacerlo.</strong>
        Revisa los marcados en rojo.
      </div>

      <div class="admin-filtros" role="group" aria-label="Filtrar productos">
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

      <p v-if="!grupos.length" class="admin-texto admin-vacio">No hay productos en este filtro.</p>

      <section v-for="g in grupos" :key="g.categoria" class="admin-grupo">
        <h2 class="admin-grupo__titulo">{{ g.categoria }}</h2>

        <article
          v-for="p in g.lista"
          :key="p.producto_id"
          class="admin-tarjeta admin-producto"
          :class="{ 'admin-producto--oculto': !p.activo }"
        >
          <header class="admin-producto__cabecera">
            <h3 class="admin-producto__nombre">{{ p.nombre }}</h3>
            <span v-if="!p.activo" class="admin-etiqueta">Oculto en el catálogo</span>
          </header>

          <div class="admin-producto__costo">
            <span>Cuesta hacerlo</span>
            <strong>{{ pesos(p.costo_total) }}</strong>
          </div>
          <p class="admin-producto__desglose">
            Insumos {{ pesos(p.costo_materiales) }} · Mano de obra {{ pesos(p.costo_mano_obra) }} ·
            Gastos fijos {{ pesos(p.costo_indirecto) }}
          </p>
          <p v-if="sinCostear(p)" class="admin-aviso admin-aviso--compacto">
            Falta decir qué insumos gasta y cuánto vale la mano de obra: por ahora el costo solo tiene los gastos fijos.
          </p>

          <table class="admin-precios">
            <thead>
              <tr>
                <th scope="col">Cliente</th>
                <th scope="col">Precio</th>
                <th scope="col">Te queda</th>
                <th scope="col">Sugerido</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="t in TIPOS" :key="t.id">
                <th scope="row">{{ t.nombre }}</th>
                <td>{{ pesos(p[t.precio]) }}</td>
                <td
                  :class="{
                    'admin-precios--perdida': ganancia(p, t)?.valor < 0,
                    'admin-precios--ganancia': ganancia(p, t)?.valor >= 0,
                  }"
                >
                  <template v-if="ganancia(p, t)">
                    {{ pesos(ganancia(p, t).valor) }}
                    <small>{{ ganancia(p, t).porcentaje }} %</small>
                  </template>
                  <template v-else>—</template>
                </td>
                <td class="admin-precios--sugerido">{{ sinCostear(p) ? '—' : pesos(p[t.sugerido]) }}</td>
              </tr>
            </tbody>
          </table>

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
          <button v-else type="button" class="admin-boton admin-boton--suave" @click="abierto = p.producto_id">
            Editar precios y costos
          </button>
        </article>
      </section>
    </template>
  </section>
</template>
