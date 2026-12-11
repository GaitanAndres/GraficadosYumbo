/**
 * api.js — Punto único de comunicación con el backend.
 *
 *  - Si todo sale bien, devuelve los datos de la respuesta.
 *  - Si algo falla, devuelve un texto que empieza por "Error: ...".
 *
 * La dirección del servidor se toma de la variable VITE_API_URL
 * (archivo .env.local); si no existe, se usa el servidor local.
 */
const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/+$/, '')

/**
 * Pide datos al backend (GET).
 *
 * @param {string} ruta    Ruta de la API, por ejemplo '/api/catalogo'
 * @returns {Promise<any>} Los datos de la respuesta, o "Error: ..." si falló
 */
export function obtener(ruta) {
  return peticion(ruta, 'GET')
}

/**
 * Envía datos al backend en formato JSON (POST).
 *
 * @param {string} ruta    Ruta de la API, por ejemplo '/api/pedidos'
 * @param {object} cuerpo  Datos a enviar
 * @returns {Promise<any>} Los datos de la respuesta, o "Error: ..." si falló
 */
export function enviar(ruta, cuerpo) {
  return peticion(ruta, 'POST', cuerpo)
}

async function peticion(ruta, metodo, cuerpo) {
  try {
    const opciones = { method: metodo }
    if (cuerpo) {
      opciones.headers = { 'Content-Type': 'application/json' }
      opciones.body = JSON.stringify(cuerpo)
    }

    const respuesta = await fetch(`${API_URL}${ruta}`, opciones)
    // Si el servidor no responde con JSON (por ejemplo, una página de error) se trata como respuesta vacía
    const resultado = await respuesta.json().catch(() => ({}))

    // El backend explica el problema en el campo "mensaje"
    if (!respuesta.ok) {
      return `Error: ${resultado.mensaje || 'El servidor no pudo completar la acción'}`
    }

    return resultado
  } catch (error) {
    console.error(`Error en ${metodo} ${ruta}:`, error)
    return 'Error: No se pudo conectar con el servidor'
  }
}
