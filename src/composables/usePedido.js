/**
 * usePedido — El pedido que el visitante va armando (carrito).
 *
 * Se guarda en el navegador (localStorage), así no se pierde al recargar la página.
 * Los precios que se muestran aquí son informativos: el total definitivo lo calcula
 * la base de datos al registrar el pedido.
 */
import { ref, computed, watch } from 'vue'

const CLAVE = 'graficados-yumbo:pedido'
export const MINIMO_MAYOR = 6
export const MAXIMO_UNIDADES = 500

function leerGuardado() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE)) || {}
    return {
      cantidades: guardado.cantidades && typeof guardado.cantidades === 'object' ? guardado.cantidades : {},
      cliente: { nombre: '', telefono: '', notas: '', ...guardado.cliente },
    }
  } catch {
    return { cantidades: {}, cliente: { nombre: '', telefono: '', notas: '' } }
  }
}

const inicial = leerGuardado()

// { [id del producto]: cantidad }
const cantidades = ref(inicial.cantidades)
// Datos del formulario (se recuerdan para el próximo pedido)
const cliente = ref(inicial.cliente)
// Productos del catálogo cargado, en orden: id → { producto, categoria }
const catalogo = ref(new Map())

watch(
  [cantidades, cliente],
  () => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify({ cantidades: cantidades.value, cliente: cliente.value }))
    } catch {
      // Navegación privada o almacenamiento lleno: el pedido funciona igual, solo no se recuerda
    }
  },
  { deep: true }
)

/** Se llama cuando llega el catálogo: quita del pedido los productos que ya no existen. */
export function registrarCatalogo(categorias) {
  const mapa = new Map()
  for (const categoria of categorias) {
    for (const producto of categoria.productos) {
      mapa.set(String(producto.id), { producto, categoria })
    }
  }
  catalogo.value = mapa

  for (const id of Object.keys(cantidades.value)) {
    if (!mapa.has(id)) delete cantidades.value[id]
  }
}

/** Precio por unidad: desde 6 unidades se usa el precio por mayor, si el producto lo tiene. */
export function precioUnitario(producto, cantidad) {
  return cantidad >= MINIMO_MAYOR && producto.precio_mayor != null ? producto.precio_mayor : producto.precio
}

const limitar = (n) => Math.min(MAXIMO_UNIDADES, Math.max(0, Math.floor(Number(n) || 0)))

export function usePedido() {
  const lineas = computed(() => {
    const resultado = []
    for (const [id, { producto, categoria }] of catalogo.value) {
      const cantidad = cantidades.value[id]
      if (!cantidad) continue
      const precio = precioUnitario(producto, cantidad)
      resultado.push({
        producto,
        categoria,
        cantidad,
        precio,
        subtotal: precio * cantidad,
        esMayor: precio !== producto.precio,
      })
    }
    return resultado
  })

  const unidades = computed(() => lineas.value.reduce((suma, l) => suma + l.cantidad, 0))
  const total = computed(() => lineas.value.reduce((suma, l) => suma + l.subtotal, 0))

  const cantidadDe = (producto) => cantidades.value[String(producto.id)] || 0

  function cambiarCantidad(producto, cantidad) {
    const n = limitar(cantidad)
    if (n === 0) delete cantidades.value[String(producto.id)]
    else cantidades.value[String(producto.id)] = n
  }

  const agregar = (producto) => cambiarCantidad(producto, cantidadDe(producto) + 1)
  const quitar = (producto) => cambiarCantidad(producto, 0)

  function vaciar() {
    cantidades.value = {}
    cliente.value.notas = ''
  }

  return { lineas, unidades, total, cliente, cantidadDe, cambiarCantidad, agregar, quitar, vaciar }
}
