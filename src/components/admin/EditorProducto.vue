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
const materiales = computed(() => Math.round(lineas.value.reduce((t, l) => t + costoLinea(l), 0)))
const manoObra = computed(() => numeroDe(formulario.costo_mano_obra) || 0)
const costoTotal = computed(() => materiales.value + manoObra.value + props.costoIndirecto)

// Sin insumos ni mano de obra el costo no es real: no se muestran ganancias ni sugeridos
const costeado = computed(() => materiales.value > 0 || manoObra.value > 0)

const PRECIOS = [
  { campo: 'precio_conocido', nombre: 'Persona conocida', margen: 'conocido', opcional: true },
  { campo: 'precio', nombre: 'Cliente nuevo', margen: 'nuevo', opcional: false, nota: 'Se ve en el catálogo' },
  { campo: 'precio_mayor', nombre: 'Por mayor (6 o más)', margen: 'mayor', opcional: true, nota: 'Se ve en el catálogo' },
]

const sugerido = (p) => precioSugerido(costoTotal.value, props.margenes[p.margen])

function ganancia(p) {
  const precio = numeroDe(formulario[p.campo])
  if (!costeado.value || precio == null) return null
  const valor = precio - costoTotal.value
  return { valor, porcentaje: precio ? Math.round((valor / precio) * 100) : 0 }
}

function usarSugeridos() {
  for (const p of PRECIOS) formulario[p.campo] = sugerido(p)
}

function agregarLinea() {
  const usados = new Set(lineas.value.map((l) => l.insumo_id))
  const libre = props.insumos.find((i) => !usados.has(i.id))
  if (libre) lineas.value.push({ insumo_id: libre.id, cantidad: 1 })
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
    costo_mano_obra: manoObra.value,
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
    <!-- 1. Costo -->
    <div class="admin-editor__costo">
      <div>
        <span class="admin-editor__etiqueta">Cuesta hacerlo</span>
        <strong>{{ costeado ? pesos(costoTotal) : '—' }}</strong>
      </div>
      <span class="admin-editor__desglose">
        Insumos {{ pesos(materiales) }} · Mano de obra {{ pesos(manoObra) }} · Gastos fijos {{ pesos(costoIndirecto) }}
      </span>
    </div>

    <!-- 2. Insumos que usa -->
    <fieldset class="admin-editor__bloque">
      <legend class="admin-editor__titulo">Insumos que usa una unidad</legend>

      <p v-if="cargandoReceta" class="admin-cargando">Cargando…</p>

      <p v-else-if="!insumos.length" class="admin-nota">
        <span>Aún no tienes insumos registrados.</span>
        <button type="button" class="admin-enlace-texto" @click="emit('ir', 'insumos')">Ir a Insumos</button>
      </p>

      <template v-else>
        <ul v-if="lineas.length" class="admin-receta">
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
            <button
              type="button"
              class="admin-icono-boton"
              :aria-label="`Quitar ${insumoPorId.get(linea.insumo_id)?.nombre}`"
              @click="lineas.splice(i, 1)"
            >
              <Icono nombre="cerrar" :tamano="18" />
            </button>
          </li>
        </ul>

        <button
          v-if="lineas.length < insumos.length"
          type="button"
          class="admin-boton admin-boton--chico admin-boton--suave admin-editor__agregar"
          @click="agregarLinea"
        >
          <Icono nombre="sumar" :tamano="16" /> {{ lineas.length ? 'Agregar otro insumo' : 'Agregar insumo' }}
        </button>
      </template>
    </fieldset>

    <!-- 3. Mano de obra -->
    <label class="admin-campo">
      <span>Mano de obra por unidad</span>
      <span class="admin-campo__prefijo">
        <em>$</em>
        <input v-model="formulario.costo_mano_obra" type="number" min="0" step="1" inputmode="numeric" placeholder="0" />
      </span>
      <small>Lo que vale tu tiempo para hacer una unidad.</small>
    </label>

    <!-- 4. Precios -->
    <fieldset class="admin-editor__bloque">
      <legend class="admin-editor__titulo">Precios</legend>

      <div v-for="p in PRECIOS" :key="p.campo" class="admin-precio">
        <label :for="`precio-${producto.producto_id}-${p.campo}`" class="admin-precio__nombre">
          {{ p.nombre }}<em v-if="p.opcional"> (opcional)</em>
        </label>
        <div class="admin-precio__entrada">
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
            v-if="costeado"
            type="button"
            class="admin-sugerido"
            :title="`Precio sugerido para ${p.nombre.toLowerCase()}`"
            @click="formulario[p.campo] = sugerido(p)"
          >
            Sugerido {{ pesos(sugerido(p)) }}
          </button>
        </div>
        <small v-if="ganancia(p)" class="admin-precio__resultado" :class="{ 'admin-precio__resultado--perdida': ganancia(p).valor < 0 }">
          <template v-if="ganancia(p).valor < 0">Pierdes {{ pesos(-ganancia(p).valor) }} por unidad</template>
          <template v-else>Te quedan {{ pesos(ganancia(p).valor) }} ({{ ganancia(p).porcentaje }} %)</template>
        </small>
        <small v-else-if="p.nota" class="admin-precio__resultado admin-precio__resultado--nota">{{ p.nota }}</small>
      </div>

      <button v-if="costeado" type="button" class="admin-enlace-texto admin-editor__todos" @click="usarSugeridos">
        Usar los tres precios sugeridos
      </button>
    </fieldset>

    <label class="admin-check">
      <input v-model="formulario.activo" type="checkbox" />
      <span>Mostrar en el catálogo</span>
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
