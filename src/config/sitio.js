/**
 * sitio.js — Datos fijos de la página que no vienen de la base de datos.
 *
 * Las fotos de los productos se guardan en Supabase (columna imagen_url).
 * Las dos fotos grandes de la página se ponen aquí:
 *   1. Copia la imagen en la carpeta public/img/ (por ejemplo public/img/portada.jpg).
 *   2. Escribe su ruta abajo empezando por "/img/...".
 * Mientras estén vacías se muestra el recuadro punteado del diseño.
 */
export const FOTOS = {
  // Composición con varios productos (horizontal, aprox. 666 × 320)
  portada: '',
  // Mamá e hijo en el taller, trabajando juntos (vertical, aprox. 290 × 380)
  nosotros: '',
}

/**
 * Número de WhatsApp del taller, al que llegan los pedidos.
 * Con el indicativo del país y sin "+" ni espacios. Ejemplo: '573001234567'.
 * Si se deja vacío, WhatsApp le pide al cliente elegir a quién enviar el mensaje.
 */
export const WHATSAPP = ''

/**
 * Colores de cada categoría. En Supabase, la columna "tema" de la tabla
 * categorias elige uno de estos cuatro: azul, magenta, amarillo u oscuro.
 *   ondas:     colores de las ondas de la cabecera (de arriba hacia abajo)
 *   iconoNota: icono del recuadro de nota al final de la sección
 */
export const TEMAS = {
  azul: { ondas: ['var(--magenta)', 'var(--amarillo)'], iconoNota: 'corazon' },
  magenta: { ondas: ['var(--azul-vivo)', 'var(--amarillo)'], iconoNota: 'corazon' },
  amarillo: { ondas: ['var(--magenta)', 'var(--azul-vivo)'], iconoNota: 'corazon' },
  oscuro: { ondas: ['var(--azul-vivo)', 'var(--magenta)', 'var(--amarillo)'], iconoNota: 'mas' },
}

/** Devuelve el tema de una categoría; si no es válido usa "oscuro". */
export function temaDe(categoria) {
  return TEMAS[categoria?.tema] ? categoria.tema : 'oscuro'
}

const formatoPesos = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 })

/** 24000 → "$ 24.000" */
export function formatearPrecio(valor) {
  return `$ ${formatoPesos.format(valor)}`
}
