<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { guardarConfiguracion, obtenerResumen } from '../../controllers/AdminController.js'
import { mesActual, nombreMes, pesos } from './formato.js'

const emit = defineEmits(['ir'])

const datos = ref(null)
const error = ref('')
const cargando = ref(true)

// Formulario de configuración (los márgenes se editan en %)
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

const esteMes = computed(() => datos.value?.ventas_mensuales.find((m) => m.mes === mesActual()) || null)
const mesAnterior = computed(() => datos.value?.ventas_mensuales.find((m) => m.mes < mesActual()) || null)

const maximoMensual = computed(() =>
  Math.max(1, ...(datos.value?.ventas_mensuales || []).map((m) => m.ingresos))
)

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
  mensajeConfig.value = 'Guardado. Los precios sugeridos ya usan estos valores.'
  cargar()
}
</script>

<template>
  <section>
    <h1 class="admin-titulo">Resumen del negocio</h1>

    <p v-if="cargando && !datos" class="admin-cargando">Cargando…</p>
    <div v-else-if="error" class="admin-error" role="alert">
      {{ error }}
      <button type="button" class="admin-boton admin-boton--suave" @click="cargar">Intentar de nuevo</button>
    </div>

    <template v-else-if="datos">
      <div class="admin-cifras">
        <article class="admin-cifra admin-cifra--azul">
          <p class="admin-cifra__etiqueta">Ventas de {{ nombreMes(mesActual()).split(' ')[0].toLowerCase() }}</p>
          <p class="admin-cifra__valor">{{ pesos(esteMes?.ingresos || 0) }}</p>
          <p class="admin-cifra__detalle">
            {{ esteMes?.pedidos || 0 }} ventas · {{ esteMes?.unidades || 0 }} unidades
            <template v-if="mesAnterior"><br />{{ nombreMes(mesAnterior.mes) }}: {{ pesos(mesAnterior.ingresos) }}</template>
          </p>
        </article>

        <article class="admin-cifra admin-cifra--magenta">
          <p class="admin-cifra__etiqueta">Gastos fijos del mes</p>
          <p class="admin-cifra__valor">{{ pesos(datos.costos_mes.total) }}</p>
          <p class="admin-cifra__detalle">
            Gastos {{ pesos(datos.costos_mes.fijos) }} · Desgaste de máquinas {{ pesos(datos.costos_mes.depreciacion) }}
          </p>
        </article>

        <article class="admin-cifra admin-cifra--amarillo">
          <p class="admin-cifra__etiqueta">Gastos fijos por unidad</p>
          <p class="admin-cifra__valor">{{ pesos(datos.costos_mes.indirecto_por_unidad) }}</p>
          <p class="admin-cifra__detalle">
            Se suma al costo de cada producto (repartido entre {{ datos.configuracion.unidades_mes_estimadas }} unidades al mes)
          </p>
        </article>

        <button type="button" class="admin-cifra admin-cifra--boton" @click="emit('ir', 'pedidos')">
          <p class="admin-cifra__etiqueta">Pedidos nuevos por atender</p>
          <p class="admin-cifra__valor">{{ datos.pedidos_nuevos }}</p>
          <p class="admin-cifra__detalle">Ver pedidos →</p>
        </button>
      </div>

      <div v-if="!datos.costos_mes.total" class="admin-aviso">
        Aún no hay gastos registrados. Empieza por
        <button type="button" class="admin-enlace-texto" @click="emit('ir', 'insumos')">tus insumos</button>
        y luego
        <button type="button" class="admin-enlace-texto" @click="emit('ir', 'gastos')">los gastos del mes y tus máquinas</button>:
        así cada producto muestra lo que de verdad cuesta hacerlo.
      </div>

      <section class="admin-tarjeta">
        <h2 class="admin-subtitulo">Ventas por mes</h2>
        <p v-if="!datos.ventas_mensuales.length" class="admin-texto">
          Todavía no hay ventas. Los pedidos de la página y las ventas que registres en
          “Pedidos y ventas” aparecen aquí.
        </p>
        <ul v-else class="admin-meses">
          <li v-for="m in datos.ventas_mensuales" :key="m.mes" class="admin-mes">
            <div class="admin-mes__fila">
              <span class="admin-mes__nombre">{{ nombreMes(m.mes) }}</span>
              <strong>{{ pesos(m.ingresos) }}</strong>
            </div>
            <div class="admin-barra admin-barra--fina">
              <span :style="{ width: `${Math.round((m.ingresos / maximoMensual) * 100)}%` }"></span>
            </div>
            <p class="admin-mes__detalle">
              {{ m.pedidos }} ventas · {{ m.unidades }} unidades · promedio {{ pesos(m.ticket_promedio) }} por venta
            </p>
          </li>
        </ul>
      </section>

      <section class="admin-tarjeta">
        <h2 class="admin-subtitulo">Lo más vendido</h2>
        <p v-if="!datos.mas_vendidos.length" class="admin-texto">Aparecerá cuando haya ventas.</p>
        <ol v-else class="admin-ranking">
          <li v-for="p in datos.mas_vendidos" :key="`${p.producto_id}-${p.nombre}`">
            <span>{{ p.nombre }}</span>
            <span class="admin-ranking__valor">{{ p.unidades }} und · {{ pesos(p.ingresos) }}</span>
          </li>
        </ol>
      </section>

      <form class="admin-tarjeta admin-formulario" @submit.prevent="guardar">
        <h2 class="admin-subtitulo">Cómo se calculan los precios sugeridos</h2>
        <p class="admin-texto">
          El costo de cada producto suma sus insumos, la mano de obra y una parte de los gastos
          fijos. Sobre ese costo se calcula un precio para cada tipo de cliente, con la ganancia que
          elijas aquí.
        </p>

        <label class="admin-campo">
          <span>Unidades que haces en un mes normal</span>
          <input v-model="formulario.unidades" type="number" min="1" step="1" inputmode="numeric" required />
          <small>Los gastos fijos y el desgaste de las máquinas se reparten entre estas unidades.</small>
        </label>

        <div class="admin-campos-3">
          <label class="admin-campo">
            <span>Ganancia persona conocida</span>
            <span class="admin-campo__sufijo">
              <input v-model="formulario.conocido" type="number" min="0" max="89" step="1" inputmode="numeric" required />
              <em>%</em>
            </span>
          </label>
          <label class="admin-campo">
            <span>Ganancia cliente nuevo</span>
            <span class="admin-campo__sufijo">
              <input v-model="formulario.nuevo" type="number" min="0" max="89" step="1" inputmode="numeric" required />
              <em>%</em>
            </span>
          </label>
          <label class="admin-campo">
            <span>Ganancia por mayor</span>
            <span class="admin-campo__sufijo">
              <input v-model="formulario.mayor" type="number" min="0" max="89" step="1" inputmode="numeric" required />
              <em>%</em>
            </span>
          </label>
        </div>
        <small class="admin-ayuda">
          La ganancia es el porcentaje del precio de venta que te queda después de cubrir el costo.
        </small>

        <p v-if="errorConfig" class="admin-error" role="alert">{{ errorConfig }}</p>
        <p v-if="mensajeConfig" class="admin-exito" role="status">{{ mensajeConfig }}</p>

        <button type="submit" class="admin-boton" :disabled="guardando">
          {{ guardando ? 'Guardando…' : 'Guardar' }}
        </button>
      </form>
    </template>
  </section>
</template>
