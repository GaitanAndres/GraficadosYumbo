<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { guardarConfiguracion, obtenerResumen } from '../../controllers/AdminController.js'
import AdminVacio from './AdminVacio.vue'
import Icono from '../Icono.vue'
import { mesActual, nombreMes, pesos } from './formato.js'

const emit = defineEmits(['ir'])

const datos = ref(null)
const error = ref('')
const cargando = ref(true)

// Ajustes de los precios sugeridos (los márgenes se editan en %)
const formulario = reactive({ unidades: '', conocido: '', nuevo: '', mayor: '' })
const guardando = ref(false)
const mensajeConfig = ref('')
const errorConfig = ref('')

async function cargar() {
  cargando.value = true
  const r = await obtenerResumen()
  cargando.value = false
  if (typeof r === 'string') {
    error.value = r.replace(/^Error:\s*/, '')
    return
  }
  error.value = ''
  datos.value = r
  const c = r.configuracion
  Object.assign(formulario, {
    unidades: c.unidades_mes_estimadas,
    conocido: Math.round(c.margen_conocido * 100),
    nuevo: Math.round(c.margen_nuevo * 100),
    mayor: Math.round(c.margen_mayor * 100),
  })
}

onMounted(cargar)

const mes = computed(() => nombreMes(mesActual()).split(' ')[0].toLowerCase())
const esteMes = computed(() => datos.value?.ventas_mensuales.find((m) => m.mes === mesActual()) || null)
const maximoMensual = computed(() =>
  Math.max(1, ...(datos.value?.ventas_mensuales || []).map((m) => m.ingresos))
)

const registrados = (n) => `${n} ${n === 1 ? 'registrado' : 'registrados'}`

// Guía para la primera vez: desaparece cuando todo está listo
const pasos = computed(() => {
  const p = datos.value?.primeros_pasos
  if (!p) return []
  return [
    {
      seccion: 'insumos',
      titulo: 'Registra tus insumos',
      detalle: p.insumos ? registrados(p.insumos) : 'Tazas, papel de sublimación, camisetas…',
      hecho: p.insumos > 0,
    },
    {
      seccion: 'gastos',
      titulo: 'Agrega tus gastos y máquinas',
      detalle: p.gastos ? registrados(p.gastos) : 'Luz, internet, arriendo y tus equipos',
      hecho: p.gastos > 0,
    },
    {
      seccion: 'productos',
      titulo: 'Calcula el costo de tus productos',
      detalle: `${p.productos_costeados} de ${p.productos} listos`,
      hecho: p.productos > 0 && p.productos_costeados >= p.productos,
    },
  ]
})
const pasosPendientes = computed(() => pasos.value.some((p) => !p.hecho))

async function guardar() {
  guardando.value = true
  mensajeConfig.value = ''
  errorConfig.value = ''
  const r = await guardarConfiguracion({
    unidades_mes_estimadas: Number(formulario.unidades),
    margen_conocido: Number(formulario.conocido) / 100,
    margen_nuevo: Number(formulario.nuevo) / 100,
    margen_mayor: Number(formulario.mayor) / 100,
  })
  guardando.value = false
  if (typeof r === 'string') {
    errorConfig.value = r.replace(/^Error:\s*/, '')
    return
  }
  mensajeConfig.value = 'Guardado.'
  cargar()
}
</script>

<template>
  <section>
    <header class="admin-encabezado">
      <h1 class="admin-titulo">Resumen</h1>
    </header>

    <p v-if="cargando && !datos" class="admin-cargando">Cargando…</p>
    <div v-else-if="error" class="admin-error" role="alert">
      {{ error }}
      <button type="button" class="admin-boton admin-boton--suave" @click="cargar">Intentar de nuevo</button>
    </div>

    <template v-else-if="datos">
      <!-- Primeros pasos -->
      <section v-if="pasosPendientes" class="admin-tarjeta admin-pasos">
        <h2 class="admin-subtitulo">Primeros pasos</h2>
        <p class="admin-texto">Completa esto una vez para conocer cuánto te cuesta cada producto.</p>
        <ol class="admin-pasos__lista">
          <li v-for="(paso, i) in pasos" :key="paso.seccion">
            <button
              type="button"
              class="admin-paso"
              :class="{ 'admin-paso--hecho': paso.hecho }"
              @click="emit('ir', paso.seccion)"
            >
              <span class="admin-paso__marca" aria-hidden="true">
                <Icono v-if="paso.hecho" nombre="check" :tamano="14" :grosor="3" />
                <template v-else>{{ i + 1 }}</template>
              </span>
              <span class="admin-paso__texto">
                <span class="admin-paso__titulo">
                  {{ paso.titulo }}<span v-if="paso.hecho" class="sr-only"> (listo)</span>
                </span>
                <span class="admin-paso__detalle">{{ paso.detalle }}</span>
              </span>
              <Icono nombre="chevron-derecha" :tamano="18" class="admin-paso__flecha" />
            </button>
          </li>
        </ol>
      </section>

      <!-- Cifras del mes -->
      <div class="admin-cifras">
        <article class="admin-cifra admin-cifra--principal">
          <p class="admin-cifra__etiqueta">Ventas de {{ mes }}</p>
          <p class="admin-cifra__valor">{{ pesos(esteMes?.ingresos || 0) }}</p>
          <p class="admin-cifra__detalle">
            {{ esteMes ? `${esteMes.pedidos} ventas · ${esteMes.unidades} unidades` : 'Sin ventas este mes' }}
          </p>
        </article>

        <button type="button" class="admin-cifra admin-cifra--boton" @click="emit('ir', 'gastos')">
          <p class="admin-cifra__etiqueta">Gastos fijos del mes</p>
          <p class="admin-cifra__valor">{{ pesos(datos.costos_mes.total) }}</p>
          <p class="admin-cifra__detalle">
            {{ datos.costos_mes.total ? `${pesos(datos.costos_mes.indirecto_por_unidad)} por unidad` : 'Sin registrar' }}
          </p>
        </button>

        <button type="button" class="admin-cifra admin-cifra--boton" @click="emit('ir', 'pedidos')">
          <p class="admin-cifra__etiqueta">Pedidos por atender</p>
          <p class="admin-cifra__valor" :class="{ 'admin-cifra__valor--resaltado': datos.pedidos_nuevos }">
            {{ datos.pedidos_nuevos }}
          </p>
          <p class="admin-cifra__detalle">{{ datos.pedidos_nuevos ? 'Ver pedidos' : 'Todo al día' }}</p>
        </button>
      </div>

      <!-- Ventas -->
      <section class="admin-tarjeta">
        <h2 class="admin-subtitulo">Ventas por mes</h2>
        <AdminVacio
          v-if="!datos.ventas_mensuales.length"
          icono="grafica"
          titulo="Aún no hay ventas"
          texto="Aquí verás cuánto vendes cada mes. Se suman los pedidos de la página y las ventas que registres."
          accion="Registrar una venta"
          @accion="emit('ir', 'pedidos')"
        />
        <ul v-else class="admin-meses">
          <li v-for="m in datos.ventas_mensuales" :key="m.mes" class="admin-mes">
            <div class="admin-mes__fila">
              <span>{{ nombreMes(m.mes) }}</span>
              <strong>{{ pesos(m.ingresos) }}</strong>
            </div>
            <div class="admin-barra">
              <span :style="{ width: `${Math.round((m.ingresos / maximoMensual) * 100)}%` }"></span>
            </div>
            <p class="admin-mes__detalle">{{ m.pedidos }} ventas · {{ m.unidades }} unidades</p>
          </li>
        </ul>
      </section>

      <section v-if="datos.mas_vendidos.length" class="admin-tarjeta">
        <h2 class="admin-subtitulo">Lo más vendido</h2>
        <ol class="admin-ranking">
          <li v-for="p in datos.mas_vendidos" :key="`${p.producto_id}-${p.nombre}`">
            <span>{{ p.nombre }}</span>
            <span class="admin-ranking__valor">{{ p.unidades }} und</span>
          </li>
        </ol>
      </section>

      <!-- Ajustes (plegado) -->
      <details class="admin-tarjeta admin-detalles">
        <summary>
          <span>
            <span class="admin-subtitulo">Ajustes de precios sugeridos</span>
            <span class="admin-detalles__resumen">
              Ganancia {{ formulario.conocido }} % · {{ formulario.nuevo }} % · {{ formulario.mayor }} %
            </span>
          </span>
          <Icono nombre="chevron" :tamano="20" class="admin-detalles__chevron" />
        </summary>

        <form class="admin-formulario" @submit.prevent="guardar">
          <label class="admin-campo">
            <span>Unidades que haces en un mes normal</span>
            <input v-model="formulario.unidades" type="number" min="1" step="1" inputmode="numeric" required />
            <small>Los gastos fijos se reparten entre estas unidades.</small>
          </label>

          <p class="admin-campo__grupo">Ganancia sobre el precio de venta</p>
          <div class="admin-campos-3">
            <label class="admin-campo">
              <span>Persona conocida</span>
              <span class="admin-campo__sufijo">
                <input v-model="formulario.conocido" type="number" min="0" max="89" step="1" inputmode="numeric" required />
                <em>%</em>
              </span>
            </label>
            <label class="admin-campo">
              <span>Cliente nuevo</span>
              <span class="admin-campo__sufijo">
                <input v-model="formulario.nuevo" type="number" min="0" max="89" step="1" inputmode="numeric" required />
                <em>%</em>
              </span>
            </label>
            <label class="admin-campo">
              <span>Por mayor</span>
              <span class="admin-campo__sufijo">
                <input v-model="formulario.mayor" type="number" min="0" max="89" step="1" inputmode="numeric" required />
                <em>%</em>
              </span>
            </label>
          </div>

          <p v-if="errorConfig" class="admin-error" role="alert">{{ errorConfig }}</p>
          <p v-if="mensajeConfig" class="admin-exito" role="status">{{ mensajeConfig }}</p>

          <div class="admin-botones">
            <button type="submit" class="admin-boton" :disabled="guardando">
              {{ guardando ? 'Guardando…' : 'Guardar' }}
            </button>
          </div>
        </form>
      </details>
    </template>
  </section>
</template>
