<script setup>
import AdminLista from './AdminLista.vue'
import { pesos } from './formato.js'

const emit = defineEmits(['ir'])

const CAMPOS = [
  { campo: 'nombre', etiqueta: 'Nombre', tipo: 'texto', ayuda: 'Ej.: Taza blanca 11 oz, Papel de sublimación, Camiseta blanca talla M' },
  {
    campo: 'unidad',
    etiqueta: 'Se compra por',
    tipo: 'texto',
    inicial: 'unidad',
    maximo: 30,
    sugerencias: ['unidad', 'hoja', 'metro', 'rollo', 'paquete', 'litro'],
  },
  {
    campo: 'costo_unitario',
    etiqueta: 'Costo de cada unidad',
    tipo: 'pesos',
    ayuda: 'Si compras un paquete, divide el precio entre lo que trae (incluye el envío si lo pagas).',
  },
  { campo: 'proveedor', etiqueta: 'Proveedor', tipo: 'texto', opcional: true },
  { campo: 'ciudad', etiqueta: 'Ciudad', tipo: 'texto', opcional: true, maximo: 60, sugerencias: ['Bogotá', 'Cali', 'Yumbo'] },
]

const detalle = (i) => [i.proveedor, i.ciudad].filter(Boolean).join(' · ') || 'Sin proveedor registrado'
const monto = (i) => ({ valor: pesos(i.costo_unitario), etiqueta: `por ${i.unidad}` })
</script>

<template>
  <section>
    <h1 class="admin-titulo">Insumos</h1>
    <p class="admin-texto admin-intro">
      Todo lo que compras para producir: tazas de 11 y 6 oz y papel de sublimación (Bogotá),
      telas y camisetas al por mayor (Cali), tinta, cajas… Con estos costos se calcula lo que
      cuesta hacer cada producto en
      <button type="button" class="admin-enlace-texto" @click="emit('ir', 'productos')">Precios y costos</button>.
    </p>

    <AdminLista
      lista="insumos"
      titulo="Lo que compras"
      :campos="CAMPOS"
      principal="nombre"
      :detalle="detalle"
      :monto="monto"
      texto-agregar="Agregar insumo"
      vacio="Agrega tu primer insumo, por ejemplo: Taza blanca 11 oz."
    />
  </section>
</template>
