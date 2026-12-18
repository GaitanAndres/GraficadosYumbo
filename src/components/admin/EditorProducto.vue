<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { actualizarProducto, guardarReceta, obtenerReceta } from '../../controllers/AdminController.js'
import Icono from '../Icono.vue'
import { numeroDe, pesos, precioSugerido } from './formato.js'

const props = defineProps({
  producto: { type: Object, required: true },
  insumos: { type: Array, required: true },
  margenes: { type: Object, required: true },
  costoIndirecto: { type: Number, required: true },
})

const emit = defineEmits(['guardado', 'cerrar', 'ir'])

const formulario = reactive({
  precio_conocido: props.producto.precio_conocido ?? '',
  precio: props.producto.precio ?? '',
  precio_mayor: props.producto.precio_mayor ?? '',
  costo_mano_obra: props.producto.costo_mano_obra || '',
  activo: props.producto.activo,
})

// Receta: qué insumos gasta una unidad
const lineas = ref([])
const recetaOriginal = ref('[]')
const cargandoReceta = ref(true)
const guardando = ref(false)
const error = ref('')

onMounted(async () => {
  const r = await obtenerReceta(props.producto.producto_id)
  cargandoReceta.value = false
  if (typeof r === 'string') {
    error.value = r.replace(/^Error:\s*/, '')
    return
  }
  lineas.value = r.map((l) => ({ insumo_id: l.insumo_id, cantidad: l.cantidad }))
  recetaOriginal.value = JSON.stringify(lineas.value)
})

const insumoPorId = computed(() => new Map(props.insumos.map((i) => [i.id, i])))

const costoLinea = (l) => (Number(l.cantidad) || 0) * Number(insumoPorId.value.get(l.insumo_id)?.costo_unitario || 0)
const materiales = computed(() => lineas.value.reduce((t, l) => t + costoLinea(l), 0))
const costoTotal = computed(
  () => Math.round(materiales.value) + (numeroDe(formulario.costo_mano_obra) || 0) + props.costoIndirecto
)

const PRECIOS = [
  { campo: 'precio_conocido', nombre: 'Persona conocida', margen: 'conocido', opcional: true },
  { campo: 'precio', nombre: 'Cliente nuevo', margen: 'nuevo', opcional: false, ayuda: 'Es el precio que se ve en el catálogo.' },
  { campo: 'precio_mayor', nombre: 'Por mayor (6 o más)', margen: 'mayor', opcional: true, ayuda: 'También se ve en el catálogo.' },
]

const sugerido = (p) => precioSugerido(costoTotal.value, props.margenes[p.margen])

function usarSugeridos() {
  for (const p of PRECIOS) formulario[p.campo] = sugerido(p)
}

function agregarLinea() {
  const usados = new Set(lineas.value.map((l) => l.insumo_id))
  const libre = props.insumos.find((i) => !usados.has(i.id))
  if (libre) lineas.value.push({ insumo_id: libre.id, cantidad: 1 })
}

function quitarLinea(indice) {
  lineas.value.splice(indice, 1)
}

const disponiblesPara = (linea) =>
  props.insumos.filter((i) => i.id === linea.insumo_id || !lineas.value.some((l) => l.insumo_id === i.id))

async function guardar() {
  error.value = ''
  const recetaLimpia = lineas.value.map((l) => ({ insumo_id: l.insumo_id, cantidad: Number(l.cantidad) }))
  if (recetaLimpia.some((l) => !(l.cantidad > 0))) {
    error.value = 'Cada insumo necesita una cantidad mayor que cero'
    return
  }

  guardando.value = true
  let fila = await actualizarProducto(props.producto.producto_id, {
    precio: numeroDe(formulario.precio),
    precio_conocido: numeroDe(formulario.precio_conocido),
    precio_mayor: numeroDe(formulario.precio_mayor),
    costo_mano_obra: numeroDe(formulario.costo_mano_obra) || 0,
    activo: formulario.activo,
  })

  if (typeof fila !== 'string' && JSON.stringify(recetaLimpia) !== recetaOriginal.value) {
    fila = await guardarReceta(props.producto.producto_id, recetaLimpia)
  }
  guardando.value = false

  if (typeof fila === 'string') {
    error.value = fila.replace(/^Error:\s*/, '')
    return
  }
  emit('guardado', fila)
}
</script>

<template>
  <form class="admin-editor admin-formulario" @submit.prevent="guardar">
    <h4 class="admin-editor__titulo">Insumos que gasta una unidad</h4>

    <p v-if="cargandoReceta" class="admin-cargando">Cargando…</p>
    <template v-else>
      <p v-if="!insumos.length" class="admin-aviso admin-aviso--compacto">
        Primero registra tus insumos en
        <button type="button" class="admin-enlace-texto" @click="emit('ir', 'insumos')">Insumos</button>.
      </p>

      <ul v-else class="admin-receta">
        <li v-for="(linea, i) in lineas" :key="i" class="admin-receta__linea">
          <select v-model="linea.insumo_id" :aria-label="`Insumo ${i + 1}`">
            <option v-for="ins in disponiblesPara(linea)" :key="ins.id" :value="ins.id">{{ ins.nombre }}</option>
          </select>
          <span class="admin-campo__sufijo admin-receta__cantidad">
            <input
              v-model="linea.cantidad"
              type="number"
              min="0.0001"
              step="any"
              inputmode="decimal"
              :aria-label="`Cantidad de ${insumoPorId.get(linea.insumo_id)?.nombre}`"
              required
            />
            <em>{{ insumoPorId.get(linea.insumo_id)?.unidad }}</em>
          </span>
          <span class="admin-receta__costo">{{ pesos(costoLinea(linea)) }}</span>
          <button type="button" class="admin-icono-boton" :aria-label="`Quitar ${insumoPorId.get(linea.insumo_id)?.nombre}`" @click="quitarLinea(i)">
            <Icono nombre="cerrar" :tamano="18" />
          </button>
        </li>
      </ul>

      <button
        v-if="insumos.length && lineas.length < insumos.length"
        type="button"
        class="admin-boton admin-boton--suave admin-boton--agregar"
        @click="agregarLinea"
      >
        <Icono nombre="sumar" :tamano="18" /> Agregar insumo
      </button>
      <small class="admin-ayuda">Ej.: un mug gasta 1 taza blanca y 1 hoja de papel de sublimación.</small>
    </template>

    <label class="admin-campo">
      <span>Mano de obra por unidad</span>
      <span class="admin-campo__prefijo">
        <em>$</em>
        <input v-model="formulario.costo_mano_obra" type="number" min="0" step="1" inputmode="numeric" />
      </span>
      <small>Lo que vale tu tiempo para hacer una (diseño, impresión, planchado). Ej.: si tu hora vale $10.000 y haces 5 por hora, son $2.000.</small>
    </label>

    <div class="admin-editor__costo">
      <span>Costo con estos datos</span>
      <strong>{{ pesos(costoTotal) }}</strong>
    </div>

    <h4 class="admin-editor__titulo">Precios</h4>
    <div v-for="p in PRECIOS" :key="p.campo" class="admin-campo">
      <label :for="`precio-${producto.producto_id}-${p.campo}`">
        {{ p.nombre }}<em v-if="p.opcional"> (opcional)</em>
      </label>
      <div class="admin-precio-editable">
        <span class="admin-campo__prefijo">
          <em>$</em>
          <input
            :id="`precio-${producto.producto_id}-${p.campo}`"
            v-model="formulario[p.campo]"
            type="number"
            min="1"
            step="1"
            inputmode="numeric"
            :required="!p.opcional"
          />
        </span>
        <button
          type="button"
          class="admin-sugerido"
          :disabled="!sugerido(p)"
          @click="formulario[p.campo] = sugerido(p)"
        >
          Usar {{ pesos(sugerido(p)) }}
        </button>
      </div>
      <small v-if="numeroDe(formulario[p.campo]) != null && numeroDe(formulario[p.campo]) < costoTotal" class="admin-error-texto">
        Con este precio pierdes {{ pesos(costoTotal - numeroDe(formulario[p.campo])) }} por unidad.
      </small>
      <small v-else-if="p.ayuda">{{ p.ayuda }}</small>
    </div>
    <button type="button" class="admin-enlace-texto admin-editor__todos" @click="usarSugeridos">
      Usar los tres precios sugeridos
    </button>

    <label class="admin-check">
      <input v-model="formulario.activo" type="checkbox" />
      <span>Mostrar este producto en el catálogo</span>
    </label>

    <p v-if="error" class="admin-error" role="alert">{{ error }}</p>

    <div class="admin-botones">
      <button type="button" class="admin-boton admin-boton--suave" @click="emit('cerrar')">Cancelar</button>
      <button type="submit" class="admin-boton" :disabled="guardando || cargandoReceta">
        {{ guardando ? 'Guardando…' : 'Guardar' }}
      </button>
    </div>
  </form>
</template>
