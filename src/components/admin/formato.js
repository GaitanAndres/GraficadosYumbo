import { formatearPrecio } from '../../config/sitio.js'

/** 1234.6 → "$ 1.235"; -4000 → "-$ 4.000"; vacío → "—" */
export function pesos(valor) {
  if (valor == null || valor === '' || Number.isNaN(Number(valor))) return '—'
  const redondeado = Math.round(Number(valor))
  return redondeado < 0 ? `-${formatearPrecio(-redondeado)}` : formatearPrecio(redondeado)
}

/** 0.35 → "35 %" */
export function porcentaje(fraccion) {
  return `${Math.round(fraccion * 100)} %`
}

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio',
  'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

/** "2026-12-01" → "Diciembre 2026" */
export function nombreMes(fechaIso) {
  const [anio, mes] = String(fechaIso).split('-').map(Number)
  const nombre = MESES[mes - 1] || ''
  return `${nombre.charAt(0).toUpperCase()}${nombre.slice(1)} ${anio}`
}

/** Primer día del mes actual en hora de Colombia: "2026-12-01" */
export function mesActual() {
  const hoy = hoyColombia()
  return `${hoy.slice(0, 7)}-01`
}

/** Fecha de hoy en Colombia: "2026-12-11" */
export function hoyColombia() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date())
}

const formatoFecha = new Intl.DateTimeFormat('es-CO', {
  timeZone: 'America/Bogota',
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
})

/** Marca de tiempo → "11 dic, 6:37 p. m." */
export function fechaHora(iso) {
  return formatoFecha.format(new Date(iso))
}

/**
 * Precio sugerido para que la ganancia sea "margen" del precio de venta,
 * redondeado hacia arriba a $500 (la misma cuenta que hace la base de datos).
 */
export function precioSugerido(costo, margen) {
  if (!(costo > 0) || margen >= 1) return 0
  return Math.ceil(costo / (1 - margen) / 500) * 500
}

/** Número escrito en un campo → número, o null si quedó vacío */
export function numeroDe(valor) {
  if (valor === '' || valor == null) return null
  const n = Number(valor)
  return Number.isFinite(n) ? n : null
}
