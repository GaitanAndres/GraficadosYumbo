/**
 * PedidoController — Registra el pedido en el backend y arma el mensaje de WhatsApp.
 */
import { enviar } from './api.js'
import { WHATSAPP, formatearPrecio } from '../config/sitio.js'

/**
 * Envía el pedido al backend.
 * @returns {Promise<{pedido_id:number,total:number}|string>} El pedido creado, o "Error: ..." si falló
 */
export function registrarPedido(cliente, lineas) {
  return enviar('/api/pedidos', {
    nombre: cliente.nombre.trim(),
    telefono: cliente.telefono.trim() || null,
    notas: cliente.notas.trim() || null,
    items: lineas.map((l) => ({ producto_id: l.producto.id, cantidad: l.cantidad })),
  })
}

/** Arma el texto del pedido para WhatsApp. */
export function mensajeWhatsApp({ cliente, lineas, total, numero }) {
  const partes = ['¡Hola, Graficados Yumbo! Quiero hacer este pedido:']
  if (numero) partes.push(`*Pedido #${numero}*`)

  partes.push(
    '',
    ...lineas.map(
      (l) =>
        `• ${l.cantidad} × ${l.producto.nombre} (${l.categoria.nombre}) — ${formatearPrecio(l.subtotal)}` +
        (l.esMayor ? ' _precio por mayor_' : '')
    ),
    '',
    `*Total: ${formatearPrecio(total)}*`
  )

  if (cliente.notas.trim()) partes.push('', `*Mi idea:* ${cliente.notas.trim()}`)
  partes.push('', `*Nombre:* ${cliente.nombre.trim()}`)
  if (cliente.telefono.trim()) partes.push(`*Teléfono:* ${cliente.telefono.trim()}`)

  return partes.join('\n')
}

/** Enlace que abre WhatsApp con el mensaje escrito (al número del taller, si está configurado). */
export function enlaceWhatsApp(mensaje) {
  const numero = String(WHATSAPP).replace(/\D/g, '')
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`
}
