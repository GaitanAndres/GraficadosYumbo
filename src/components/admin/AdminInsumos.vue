<script setup>
import AdminLista from './AdminLista.vue'
import { pesos } from './formato.js'

const CAMPOS = [
  { campo: 'nombre', etiqueta: 'Nombre', tipo: 'texto', ejemplo: 'Taza blanca 11 oz' },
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
    etiqueta: 'Costo de cada una',
    tipo: 'pesos',
    ejemplo: '4500',
    ayuda: 'Si compras por paquete, divide el precio entre las unidades que trae.',
  },
  { campo: 'proveedor', etiqueta: 'Proveedor', tipo: 'texto', opcional: true },
  { campo: 'ciudad', etiqueta: 'Ciudad', tipo: 'texto', opcional: true, maximo: 60, sugerencias: ['Bogotá', 'Cali', 'Yumbo'] },
]

const detalle = (i) => [i.proveedor, i.ciudad].filter(Boolean).join(' · ')
const monto = (i) => ({ valor: pesos(i.costo_unitario), etiqueta: `por ${i.unidad}` })
</script>

<template>
  <section>
    <header class="admin-encabezado">
      <h1 class="admin-titulo">Insumos</h1>
      <p class="admin-texto">Lo que compras para producir. Con esto se calcula el costo de cada producto.</p>
    </header>

    <AdminLista
      lista="insumos"
      :campos="CAMPOS"
      principal="nombre"
      :detalle="detalle"
      :monto="monto"
      texto-agregar="Agregar insumo"
      :vacio="{
        icono: 'paquete',
        titulo: 'Aún no tienes insumos',
        texto: 'Registra lo que compras: tazas, papel de sublimación, camisetas…',
      }"
    />
  </section>
</template>
