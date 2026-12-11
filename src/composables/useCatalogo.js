/**
 * useCatalogo — Catálogo compartido por todos los módulos de la página.
 *
 * Se pide al backend una sola vez; cada módulo (categorías, lista de precios, menú…)
 * lee de aquí. También arma la lista ordenada de módulos que usan el menú y los
 * botones "Anterior / Siguiente".
 */
import { ref, computed } from 'vue'
import { obtenerCatalogo } from '../controllers/CatalogoController.js'
import { registrarCatalogo } from './usePedido.js'
import { temaDe } from '../config/sitio.js'

const categorias = ref([])
const cargando = ref(false)
const error = ref('')
let pendiente = null

/** Carga el catálogo. Si ya hay una carga en curso, espera esa misma. */
export function cargarCatalogo() {
  if (pendiente) return pendiente

  cargando.value = true
  error.value = ''

  pendiente = obtenerCatalogo()
    .then((resultado) => {
      if (typeof resultado === 'string') {
        error.value = resultado.replace(/^Error:\s*/, '')
      } else {
        categorias.value = resultado
        registrarCatalogo(resultado)
      }
    })
    .finally(() => {
      cargando.value = false
      pendiente = null
    })

  return pendiente
}

/** Ruta del módulo de una categoría */
export const rutaCategoria = (categoria) => `/categoria/${categoria.slug}`

// Módulos en el orden del catálogo: Inicio, Quiénes somos, una por categoría y Lista de precios
const modulos = computed(() => [
  { id: 'inicio', nombre: 'Inicio', ruta: '/' },
  { id: 'nosotros', nombre: 'Quiénes somos', ruta: '/nosotros' },
  ...categorias.value.map((categoria) => ({
    id: categoria.slug,
    nombre: categoria.nombre,
    ruta: rutaCategoria(categoria),
    tema: temaDe(categoria),
  })),
  { id: 'precios', nombre: 'Lista de precios', ruta: '/precios' },
])

export function useCatalogo() {
  return { categorias, cargando, error, modulos, cargarCatalogo }
}
