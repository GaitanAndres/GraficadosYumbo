/**
 * AdminController.js — Sesión de la administradora y llamadas a /api/admin.
 *
 * La sesión se guarda en este navegador (para no pedir la contraseña cada vez
 * en el celular) y se renueva sola cuando el token vence. "Salir" la borra.
 * Como el resto de controladores, cada función devuelve los datos o "Error: ...".
 */
import { ref } from 'vue'
import { solicitar } from './api.js'

const CLAVE = 'graficados-yumbo:admin'

function leerSesion() {
  try {
    const guardada = JSON.parse(localStorage.getItem(CLAVE))
    return guardada?.token && guardada?.renovar ? guardada : null
  } catch {
    return null
  }
}

function guardarSesion(datos) {
  sesion.value = datos
  try {
    if (datos) localStorage.setItem(CLAVE, JSON.stringify(datos))
    else localStorage.removeItem(CLAVE)
  } catch {
    // Sin almacenamiento (modo privado): la sesión dura mientras la página esté abierta
  }
}

/** Sesión actual: { token, renovar, expira_en, correo } o null */
export const sesion = ref(leerSesion())

/** Mensaje para mostrar en el inicio de sesión cuando la sesión se cerró sola */
export const avisoSesion = ref('')

export async function iniciarSesion(correo, contrasena) {
  const r = await solicitar('/api/admin/login', { metodo: 'POST', cuerpo: { correo, contrasena } })
  if (!r.ok) return `Error: ${r.mensaje}`
  avisoSesion.value = ''
  guardarSesion(r.datos)
  return r.datos
}

export function cerrarSesion(aviso = '') {
  avisoSesion.value = aviso
  guardarSesion(null)
}

// Si varias llamadas encuentran el token vencido a la vez, se renueva una sola vez
let renovando = null

function renovarSesion() {
  if (!renovando) {
    const renovar = sesion.value?.renovar
    renovando = solicitar('/api/admin/renovar', { metodo: 'POST', cuerpo: { renovar } })
      .then((r) => {
        if (r.ok) guardarSesion(r.datos)
        return r.ok
      })
      .finally(() => {
        renovando = null
      })
  }
  return renovando
}

async function llamar(metodo, ruta, cuerpo) {
  if (!sesion.value) return 'Error: Inicia sesión para continuar'

  // Renueva un poco antes de que venza, para no fallar a mitad de una acción
  const segundosRestantes = (sesion.value.expira_en || 0) - Date.now() / 1000
  if (segundosRestantes < 60) await renovarSesion()

  let r = await solicitar(`/api/admin${ruta}`, { metodo, cuerpo, token: sesion.value?.token })

  if (r.estado === 401 && (await renovarSesion())) {
    r = await solicitar(`/api/admin${ruta}`, { metodo, cuerpo, token: sesion.value?.token })
  }
  if (r.estado === 401 || r.estado === 403) {
    cerrarSesion(r.mensaje)
  }

  return r.ok ? r.datos : `Error: ${r.mensaje}`
}

// ---------- Resumen y configuración ----------
export const obtenerResumen = () => llamar('GET', '/resumen')
export const guardarConfiguracion = (cambios) => llamar('PATCH', '/configuracion', cambios)

// ---------- Listas: 'insumos', 'costos-fijos', 'activos' ----------
export const listar = (lista) => llamar('GET', `/${lista}`)
export const crear = (lista, datos) => llamar('POST', `/${lista}`, datos)
export const actualizar = (lista, id, cambios) => llamar('PATCH', `/${lista}/${id}`, cambios)
export const borrar = (lista, id) => llamar('DELETE', `/${lista}/${id}`)

// ---------- Productos ----------
export const obtenerProductos = () => llamar('GET', '/productos')
export const actualizarProducto = (id, cambios) => llamar('PATCH', `/productos/${id}`, cambios)
export const obtenerReceta = (id) => llamar('GET', `/productos/${id}/receta`)
export const guardarReceta = (id, lineas) => llamar('PUT', `/productos/${id}/receta`, lineas)

// ---------- Pedidos ----------
export const obtenerPedidos = (estado) => llamar('GET', `/pedidos${estado ? `?estado=${estado}` : ''}`)
export const cambiarEstadoPedido = (id, estado) => llamar('PATCH', `/pedidos/${id}`, { estado })
export const registrarVenta = (venta) => llamar('POST', '/ventas', venta)

export const ORIGENES = [
  { valor: 'whatsapp', nombre: 'WhatsApp' },
  { valor: 'tiktok', nombre: 'TikTok' },
  { valor: 'presencial', nombre: 'En persona' },
  { valor: 'pagina', nombre: 'Página web' },
  { valor: 'otro', nombre: 'Otro' },
]

export const ESTADOS_PEDIDO = [
  { valor: 'nuevo', nombre: 'Nuevo' },
  { valor: 'confirmado', nombre: 'Confirmado' },
  { valor: 'en_produccion', nombre: 'En producción' },
  { valor: 'entregado', nombre: 'Entregado' },
  { valor: 'cancelado', nombre: 'Cancelado' },
]
