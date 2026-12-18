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
  const r = await solicitar(ruta, { metodo, cuerpo })
  return r.ok ? r.datos : `Error: ${r.mensaje}`
}

/**
 * Petición completa, para quien necesita saber el código de respuesta
 * (por ejemplo, la administración, que renueva la sesión si recibe 401).
 *
 * @param {string} ruta
 * @param {{ metodo?: string, cuerpo?: any, token?: string }} opciones
 * @returns {Promise<{ ok: boolean, estado: number, datos?: any, mensaje?: string }>}
 */
export async function solicitar(ruta, { metodo = 'GET', cuerpo, token } = {}) {
  try {
    const opciones = { method: metodo, headers: {} }
    if (cuerpo !== undefined) {
      opciones.headers['Content-Type'] = 'application/json'
      opciones.body = JSON.stringify(cuerpo)
    }
    if (token) {
      opciones.headers.Authorization = `Bearer ${token}`
    }

    const respuesta = await fetch(`${API_URL}${ruta}`, opciones)
    // Si el servidor no responde con JSON (por ejemplo, una página de error) se trata como respuesta vacía
    const resultado = await respuesta.json().catch(() => ({}))

    // El backend explica el problema en el campo "mensaje"
    if (!respuesta.ok) {
      return {
        ok: false,
        estado: respuesta.status,
        mensaje: resultado.mensaje || 'El servidor no pudo completar la acción',
      }
    }

    return { ok: true, estado: respuesta.status, datos: resultado }
  } catch (error) {
    console.error(`Error en ${metodo} ${ruta}:`, error)
    return { ok: false, estado: 0, mensaje: 'No se pudo conectar con el servidor' }
  }
}
