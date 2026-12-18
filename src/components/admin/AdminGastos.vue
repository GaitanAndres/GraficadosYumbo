<script setup>
import AdminLista from './AdminLista.vue'
import { pesos } from './formato.js'

const CATEGORIAS = [
  { valor: 'arriendo', nombre: 'Arriendo' },
  { valor: 'servicios', nombre: 'Servicios (luz, agua, internet)' },
  { valor: 'transporte', nombre: 'Transporte y envíos' },
  { valor: 'publicidad', nombre: 'Publicidad' },
  { valor: 'nomina', nombre: 'Pagos a personas' },
  { valor: 'otro', nombre: 'Otro' },
]

const CAMPOS_GASTOS = [
  { campo: 'concepto', etiqueta: 'Concepto', tipo: 'texto', ejemplo: 'Energía' },
  { campo: 'categoria', etiqueta: 'Tipo', tipo: 'opcion', opciones: CATEGORIAS, inicial: 'servicios' },
  { campo: 'monto_mensual', etiqueta: 'Cuánto pagas al mes', tipo: 'pesos', paso: 1, ejemplo: '120000' },
  { campo: 'activo', etiqueta: 'Contar este gasto en los costos', tipo: 'si_no', inicial: true },
]

const CAMPOS_MAQUINAS = [
  { campo: 'nombre', etiqueta: 'Máquina o equipo', tipo: 'texto', ejemplo: 'Plancha de tazas' },
  { campo: 'valor_compra', etiqueta: 'Cuánto costó', tipo: 'pesos', paso: 1, minimo: 1, ejemplo: '1200000' },
  {
    campo: 'vida_util_meses',
    etiqueta: 'Meses que va a durar',
    tipo: 'numero',
    paso: 1,
    minimo: 1,
    sufijo: 'meses',
    inicial: 60,
    ayuda: 'Una plancha o impresora suele durar de 36 a 60 meses.',
  },
  { campo: 'fecha_compra', etiqueta: 'Fecha de compra', tipo: 'fecha', opcional: true },
  { campo: 'activo', etiqueta: 'Todavía la uso', tipo: 'si_no', inicial: true },
]

const sumaActivos = (filas, valor) =>
  filas.filter((f) => f.activo !== false).reduce((total, f) => total + valor(f), 0)

const depreciacion = (m) => Number(m.valor_compra) / m.vida_util_meses
</script>

<template>
  <section>
    <header class="admin-encabezado">
      <h1 class="admin-titulo">Gastos y máquinas</h1>
      <p class="admin-texto">Lo que pagas cada mes y el desgaste de tus equipos. Se reparte en el costo de cada producto.</p>
    </header>

    <AdminLista
      lista="costos-fijos"
      titulo="Gastos del mes"
      :campos="CAMPOS_GASTOS"
      principal="concepto"
      :detalle="(g, opcion) => opcion(CAMPOS_GASTOS[1], g.categoria)"
      :monto="(g) => ({ valor: pesos(g.monto_mensual), etiqueta: 'al mes' })"
      :total="(filas) => `Total: ${pesos(sumaActivos(filas, (g) => Number(g.monto_mensual)))} al mes`"
      texto-agregar="Agregar gasto"
      :vacio="{
        icono: 'recibo',
        titulo: 'Sin gastos registrados',
        texto: 'Agrega lo que pagas cada mes: luz, internet, arriendo o publicidad.',
      }"
    />

    <AdminLista
      lista="activos"
      titulo="Máquinas y equipos"
      :campos="CAMPOS_MAQUINAS"
      principal="nombre"
      :detalle="(m) => `Costó ${pesos(m.valor_compra)} · dura ${m.vida_util_meses} meses`"
      :monto="(m) => ({ valor: pesos(depreciacion(m)), etiqueta: 'de desgaste al mes' })"
      :total="(filas) => `Desgaste total: ${pesos(sumaActivos(filas, depreciacion))} al mes`"
      texto-agregar="Agregar máquina"
      :vacio="{
        icono: 'llave',
        titulo: 'Sin máquinas registradas',
        texto: 'Agrega tus equipos para tener en cuenta su desgaste: plancha, impresora…',
      }"
    />
  </section>
</template>
