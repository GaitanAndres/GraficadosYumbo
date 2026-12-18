<script setup>
import AdminLista from './AdminLista.vue'
import { pesos } from './formato.js'

const CATEGORIAS = [
  { valor: 'arriendo', nombre: 'Arriendo' },
  { valor: 'servicios', nombre: 'Servicios (luz, agua, internet)' },
  { valor: 'transporte', nombre: 'Transporte y envíos' },
  { valor: 'publicidad', nombre: 'Publicidad (TikTok, redes)' },
  { valor: 'nomina', nombre: 'Pagos a personas' },
  { valor: 'otro', nombre: 'Otro' },
]

const CAMPOS_GASTOS = [
  { campo: 'concepto', etiqueta: 'Concepto', tipo: 'texto', ayuda: 'Ej.: Energía, Internet, Arriendo del local' },
  { campo: 'categoria', etiqueta: 'Tipo de gasto', tipo: 'opcion', opciones: CATEGORIAS, inicial: 'servicios' },
  { campo: 'monto_mensual', etiqueta: 'Cuánto pagas al mes', tipo: 'pesos', paso: 1 },
  { campo: 'activo', etiqueta: 'Contar este gasto en los costos', tipo: 'si_no', inicial: true },
]

const CAMPOS_MAQUINAS = [
  { campo: 'nombre', etiqueta: 'Máquina o equipo', tipo: 'texto', ayuda: 'Ej.: Plancha de tazas, Impresora, Plancha de camisetas' },
  { campo: 'valor_compra', etiqueta: 'Cuánto costó', tipo: 'pesos', paso: 1, minimo: 1 },
  {
    campo: 'vida_util_meses',
    etiqueta: 'Cuántos meses crees que va a durar',
    tipo: 'numero',
    paso: 1,
    minimo: 1,
    sufijo: 'meses',
    inicial: 60,
    ayuda: 'Una plancha o impresora suele durar entre 3 y 5 años (36 a 60 meses).',
  },
  { campo: 'fecha_compra', etiqueta: 'Fecha de compra', tipo: 'fecha', opcional: true },
  { campo: 'activo', etiqueta: 'Todavía la uso (contar su desgaste)', tipo: 'si_no', inicial: true },
]

const sumaActivos = (filas, valor) =>
  filas.filter((f) => f.activo !== false).reduce((total, f) => total + valor(f), 0)

const depreciacion = (m) => Number(m.valor_compra) / m.vida_util_meses
</script>

<template>
  <section>
    <h1 class="admin-titulo">Gastos y máquinas</h1>
    <p class="admin-texto admin-intro">
      Lo que pagas cada mes aunque no vendas nada, y el desgaste de tus máquinas. Todo esto se
      reparte entre las unidades que haces al mes y se suma al costo de cada producto.
    </p>

    <AdminLista
      lista="costos-fijos"
      titulo="Gastos del mes"
      :campos="CAMPOS_GASTOS"
      principal="concepto"
      :detalle="(g, opcion) => opcion(CAMPOS_GASTOS[1], g.categoria)"
      :monto="(g) => ({ valor: pesos(g.monto_mensual), etiqueta: 'al mes' })"
      :total="(filas) => `Total: ${pesos(sumaActivos(filas, (g) => Number(g.monto_mensual)))} al mes`"
      texto-agregar="Agregar gasto"
      vacio="Agrega gastos como la energía, el internet o la publicidad en TikTok."
    />

    <AdminLista
      lista="activos"
      titulo="Máquinas y equipos"
      descripcion="Cada mes una máquina pierde parte de su valor. Guardar esa parte permite reponerla cuando se dañe."
      :campos="CAMPOS_MAQUINAS"
      principal="nombre"
      :detalle="(m) => `Costó ${pesos(m.valor_compra)} · dura ${m.vida_util_meses} meses`"
      :monto="(m) => ({ valor: pesos(depreciacion(m)), etiqueta: 'de desgaste al mes' })"
      :total="(filas) => `Desgaste total: ${pesos(sumaActivos(filas, depreciacion))} al mes`"
      texto-agregar="Agregar máquina"
      vacio="Agrega tus máquinas: plancha de tazas, plancha de camisetas, impresora…"
    />
  </section>
</template>
