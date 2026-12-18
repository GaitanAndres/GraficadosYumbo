<script setup>
/**
 * Lista editable para insumos, gastos fijos y máquinas.
 *  campos: [{ campo, etiqueta, tipo: 'texto'|'numero'|'pesos'|'opcion'|'fecha'|'si_no',
 *             opciones?, ayuda?, ejemplo?, opcional?, paso?, sufijo? }]
 */
import { computed, onMounted, reactive, ref } from 'vue'
import { actualizar, borrar, crear, listar } from '../../controllers/AdminController.js'
import Icono from '../Icono.vue'
import AdminCampos from './AdminCampos.vue'
import AdminVacio from './AdminVacio.vue'

const props = defineProps({
  lista: { type: String, required: true },
  titulo: { type: String, default: '' },
  campos: { type: Array, required: true },
  principal: { type: String, required: true },
  // (fila, textoOpcion) => texto pequeño bajo el nombre
  detalle: { type: Function, default: () => '' },
  // (fila) => { valor, etiqueta } a la derecha de cada fila
  monto: { type: Function, default: null },
  // (filas) => texto del total
  total: { type: Function, default: null },
  textoAgregar: { type: String, default: 'Agregar' },
  // { icono, titulo, texto } cuando no hay nada registrado
  vacio: { type: Object, required: true },
})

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

// Los que no se cuentan van al final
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
}

async function eliminar(fila) {
  if (!window.confirm(`¿Borrar "${fila[props.principal]}"? Esta acción no se puede deshacer.`)) return
  const r = await borrar(props.lista, fila.id)
  if (typeof r === 'string') {
    errorFormulario.value = r.replace(/^Error:\s*/, '')
    return
  }
  filas.value = filas.value.filter((f) => f.id !== fila.id)
  editando.value = null
}

const textoOpcion = (campo, valor) => campo.opciones?.find((o) => o.valor === valor)?.nombre || valor
</script>

<template>
  <section class="admin-tarjeta admin-lista">
    <header v-if="titulo || (filas.length && editando !== 'nuevo')" class="admin-lista__cabecera">
      <h2 v-if="titulo" class="admin-subtitulo">{{ titulo }}</h2>
      <button
        v-if="filas.length && editando !== 'nuevo'"
        type="button"
        class="admin-boton admin-boton--chico admin-boton--suave"
        @click="abrir(null)"
      >
        <Icono nombre="sumar" :tamano="16" /> Agregar
      </button>
    </header>

    <p v-if="cargando" class="admin-cargando">Cargando…</p>
    <p v-else-if="error" class="admin-error" role="alert">{{ error }}</p>

    <template v-else>
      <form v-if="editando === 'nuevo'" class="admin-formulario admin-fila--editando" @submit.prevent="guardar">
        <p class="admin-fila__titulo">{{ textoAgregar }}</p>
        <AdminCampos :campos="campos" :formulario="formulario" />
        <p v-if="errorFormulario" class="admin-error" role="alert">{{ errorFormulario }}</p>
        <div class="admin-botones">
          <button type="button" class="admin-boton admin-boton--suave" @click="cerrar">Cancelar</button>
          <button type="submit" class="admin-boton" :disabled="guardando">{{ guardando ? 'Guardando…' : 'Guardar' }}</button>
        </div>
      </form>

      <AdminVacio
        v-else-if="!filas.length"
        :icono="vacio.icono"
        :titulo="vacio.titulo"
        :texto="vacio.texto"
        :accion="textoAgregar"
        @accion="abrir(null)"
      />

      <ul v-if="filas.length" class="admin-filas">
        <li
          v-for="fila in ordenadas"
          :key="fila.id"
          class="admin-fila"
          :class="{ 'admin-fila--inactiva': fila.activo === false }"
        >
          <form v-if="editando === fila.id" class="admin-formulario admin-fila--editando" @submit.prevent="guardar">
            <AdminCampos :campos="campos" :formulario="formulario" />
            <p v-if="errorFormulario" class="admin-error" role="alert">{{ errorFormulario }}</p>
            <div class="admin-botones">
              <button type="button" class="admin-boton admin-boton--peligro" @click="eliminar(fila)">
                <Icono nombre="basura" :tamano="16" /> Borrar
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
              <span v-if="detalle(fila, textoOpcion)" class="admin-fila__detalle">{{ detalle(fila, textoOpcion) }}</span>
            </span>
            <span v-if="monto" class="admin-fila__monto">
              <strong>{{ monto(fila).valor }}</strong>
              <small>{{ monto(fila).etiqueta }}</small>
            </span>
            <Icono nombre="chevron-derecha" :tamano="18" class="admin-fila__icono" />
          </button>
        </li>
      </ul>

      <p v-if="total && filas.length" class="admin-total">{{ total(filas) }}</p>
    </template>
  </section>
</template>
