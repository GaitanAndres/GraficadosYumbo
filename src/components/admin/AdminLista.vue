<script setup>
/**
 * Lista editable para insumos, gastos fijos y máquinas.
 *  campos: [{ campo, etiqueta, tipo: 'texto'|'numero'|'pesos'|'opcion'|'fecha'|'si_no',
 *             opciones?, ayuda?, opcional?, paso?, sufijo? }]
 */
import { computed, onMounted, reactive, ref } from 'vue'
import { actualizar, borrar, crear, listar } from '../../controllers/AdminController.js'
import Icono from '../Icono.vue'
import AdminCampos from './AdminCampos.vue'

const props = defineProps({
  lista: { type: String, required: true },
  titulo: { type: String, required: true },
  descripcion: { type: String, default: '' },
  campos: { type: Array, required: true },
  principal: { type: String, required: true },
  // (fila) => texto pequeño bajo el nombre
  detalle: { type: Function, default: () => '' },
  // (fila) => { valor, etiqueta } a la derecha de cada fila
  monto: { type: Function, default: null },
  // (filas) => texto del total, o '' para no mostrarlo
  total: { type: Function, default: null },
  textoAgregar: { type: String, default: 'Agregar' },
  vacio: { type: String, default: 'Todavía no hay nada registrado.' },
})

const emit = defineEmits(['cambio'])

const filas = ref([])
const cargando = ref(true)
const error = ref('')

// null = nada abierto; 'nuevo' = formulario para agregar; un id = editando esa fila
const editando = ref(null)
const formulario = reactive({})
const guardando = ref(false)
const errorFormulario = ref('')

async function cargar() {
  const r = await listar(props.lista)
  cargando.value = false
  if (typeof r === 'string') {
    error.value = r.replace(/^Error:\s*/, '')
    return
  }
  error.value = ''
  filas.value = r
}

onMounted(cargar)

const ordenadas = computed(() =>
  [...filas.value].sort((a, b) => Number(b.activo !== false) - Number(a.activo !== false))
)

function abrir(fila) {
  errorFormulario.value = ''
  for (const c of props.campos) {
    const valor = fila ? fila[c.campo] : c.inicial
    formulario[c.campo] = c.tipo === 'si_no' ? valor !== false : valor ?? ''
  }
  editando.value = fila ? fila.id : 'nuevo'
}

function cerrar() {
  editando.value = null
}

function datosDelFormulario() {
  const datos = {}
  for (const c of props.campos) {
    const valor = formulario[c.campo]
    if (c.tipo === 'numero' || c.tipo === 'pesos') {
      datos[c.campo] = valor === '' || valor == null ? null : Number(valor)
    } else if (c.tipo === 'si_no') {
      datos[c.campo] = Boolean(valor)
    } else {
      datos[c.campo] = typeof valor === 'string' ? valor.trim() : valor
    }
  }
  return datos
}

async function guardar() {
  guardando.value = true
  errorFormulario.value = ''
  const datos = datosDelFormulario()
  const r =
    editando.value === 'nuevo'
      ? await crear(props.lista, datos)
      : await actualizar(props.lista, editando.value, datos)
  guardando.value = false

  if (typeof r === 'string') {
    errorFormulario.value = r.replace(/^Error:\s*/, '')
    return
  }
  if (editando.value === 'nuevo') filas.value.push(r)
  else filas.value = filas.value.map((f) => (f.id === r.id ? r : f))
  editando.value = null
  emit('cambio')
}

async function eliminar(fila) {
  if (!window.confirm(`¿Borrar "${fila[props.principal]}"? Esta acción no se puede deshacer.`)) return
  const r = await borrar(props.lista, fila.id)
  if (typeof r === 'string') {
    error.value = r.replace(/^Error:\s*/, '')
    return
  }
  filas.value = filas.value.filter((f) => f.id !== fila.id)
  editando.value = null
  emit('cambio')
}

const textoOpcion = (campo, valor) => campo.opciones?.find((o) => o.valor === valor)?.nombre || valor
</script>

<template>
  <section class="admin-tarjeta">
    <div class="admin-lista__cabecera">
      <div>
        <h2 class="admin-subtitulo">{{ titulo }}</h2>
        <p v-if="descripcion" class="admin-texto">{{ descripcion }}</p>
      </div>
    </div>

    <p v-if="total && filas.length" class="admin-total">{{ total(filas) }}</p>

    <p v-if="cargando" class="admin-cargando">Cargando…</p>
    <p v-else-if="error" class="admin-error" role="alert">{{ error }}</p>

    <template v-else>
      <button
        v-if="editando !== 'nuevo'"
        type="button"
        class="admin-boton admin-boton--suave admin-boton--agregar"
        @click="abrir(null)"
      >
        <Icono nombre="sumar" :tamano="18" /> {{ textoAgregar }}
      </button>

      <ul class="admin-filas">
        <li v-if="editando === 'nuevo'" class="admin-fila admin-fila--editando">
          <form class="admin-formulario" @submit.prevent="guardar">
            <p class="admin-fila__titulo">{{ textoAgregar }}</p>
            <AdminCampos :campos="campos" :formulario="formulario" />
            <p v-if="errorFormulario" class="admin-error" role="alert">{{ errorFormulario }}</p>
            <div class="admin-botones">
              <button type="button" class="admin-boton admin-boton--suave" @click="cerrar">Cancelar</button>
              <button type="submit" class="admin-boton" :disabled="guardando">{{ guardando ? 'Guardando…' : 'Guardar' }}</button>
            </div>
          </form>
        </li>

        <li
          v-for="fila in ordenadas"
          :key="fila.id"
          class="admin-fila"
          :class="{ 'admin-fila--inactiva': fila.activo === false, 'admin-fila--editando': editando === fila.id }"
        >
          <form v-if="editando === fila.id" class="admin-formulario" @submit.prevent="guardar">
            <p class="admin-fila__titulo">Editar</p>
            <AdminCampos :campos="campos" :formulario="formulario" />
            <p v-if="errorFormulario" class="admin-error" role="alert">{{ errorFormulario }}</p>
            <div class="admin-botones">
              <button type="button" class="admin-boton admin-boton--peligro" @click="eliminar(fila)">
                <Icono nombre="basura" :tamano="18" /> Borrar
              </button>
              <button type="button" class="admin-boton admin-boton--suave" @click="cerrar">Cancelar</button>
              <button type="submit" class="admin-boton" :disabled="guardando">{{ guardando ? 'Guardando…' : 'Guardar' }}</button>
            </div>
          </form>

          <button v-else type="button" class="admin-fila__resumen" @click="abrir(fila)">
            <span class="admin-fila__texto">
              <span class="admin-fila__nombre">
                {{ fila[principal] }}
                <span v-if="fila.activo === false" class="admin-etiqueta">No se cuenta</span>
              </span>
              <span class="admin-fila__detalle">{{ detalle(fila, textoOpcion) }}</span>
            </span>
            <span v-if="monto" class="admin-fila__monto">
              <strong>{{ monto(fila).valor }}</strong>
              <small>{{ monto(fila).etiqueta }}</small>
            </span>
            <Icono nombre="lapiz" :tamano="18" class="admin-fila__icono" />
          </button>
        </li>
      </ul>

      <p v-if="!filas.length && editando !== 'nuevo'" class="admin-texto admin-vacio">{{ vacio }}</p>
    </template>
  </section>
</template>
