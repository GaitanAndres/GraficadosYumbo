/**
 * CatalogoController — Trae del backend las categorías con sus productos.
 *
 * Devuelve la lista de categorías, o un texto que empieza por "Error: ..." si algo falló.
 */
import { obtener } from './api.js'

export async function obtenerCatalogo() {
  const resultado = await obtener('/api/catalogo')

  if (typeof resultado === 'string') return resultado
  if (!Array.isArray(resultado.categorias)) {
    return 'Error: El servidor respondió con un formato inesperado'
  }

  // Se descartan las categorías sin productos para no mostrar secciones vacías
  return resultado.categorias.filter((categoria) => categoria.productos?.length)
}
