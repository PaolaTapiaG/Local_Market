import type {
  ConfirmarEntregaResponse,
  CrearPedidoCarritoCompradorRequest,
  CrearPedidoCarritoCompradorResponse,
  CrearPedidoCompradorRequest,
  CrearPedidoCompradorResponse,
  CrearResenaCompradorRequest,
  Favorito,
  GuardarPerfilUsuarioRequest,
  PortalResumen,
} from '../types/portal'
import { apiBaseUrl, ensureOk, jsonHeaders } from './apiClient'

export async function obtenerResumenPortal() {
  const response = await fetch(`${apiBaseUrl}/portal/resumen`)
  if (!response.ok) {
    throw new Error('No se pudo cargar el resumen del portal desde PostgreSQL.')
  }

  return (await response.json()) as PortalResumen
}

export async function guardarPerfilUsuario(payload: GuardarPerfilUsuarioRequest) {
  const response = await fetch(`${apiBaseUrl}/portal/usuarios/${payload.idUsuario}/perfil`, {
    method: 'PUT',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  })

  await ensureOk(response, 'No se pudo guardar el perfil.')
  return await response.json()
}

export async function comprarProducto(payload: CrearPedidoCompradorRequest) {
  const response = await fetch(`${apiBaseUrl}/portal/comprador/pedidos`, {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  })

  await ensureOk(response, 'No se pudo generar el pedido.')
  return await response.json() as CrearPedidoCompradorResponse
}

export async function comprarCarrito(payload: CrearPedidoCarritoCompradorRequest) {
  const response = await fetch(`${apiBaseUrl}/portal/comprador/carrito/checkout`, {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  })

  await ensureOk(response, 'No se pudo generar el pedido desde el carrito.')
  return await response.json() as CrearPedidoCarritoCompradorResponse
}

export async function confirmarEntregaComprador(payload: { idPedidoTienda: number; idUsuario: number }) {
  const response = await fetch(`${apiBaseUrl}/portal/comprador/pedidos/${payload.idPedidoTienda}/confirmar-entrega`, {
    method: 'PUT',
    headers: jsonHeaders,
    body: JSON.stringify({ idUsuario: payload.idUsuario }),
  })

  await ensureOk(response, 'No se pudo confirmar la entrega.')
  return await response.json() as ConfirmarEntregaResponse
}

export async function guardarFavoritoComprador(payload: { idUsuario: number; idProducto: number }) {
  const response = await fetch(`${apiBaseUrl}/portal/comprador/favoritos`, {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  })

  await ensureOk(response, 'No se pudo guardar el favorito.')
  return await response.json() as Favorito
}

export async function eliminarFavoritoComprador(payload: { idUsuario: number; idProducto: number }) {
  const query = new URLSearchParams({
    idUsuario: String(payload.idUsuario),
    idProducto: String(payload.idProducto),
  })
  const response = await fetch(`${apiBaseUrl}/portal/comprador/favoritos?${query.toString()}`, {
    method: 'DELETE',
  })

  await ensureOk(response, 'No se pudo quitar el favorito.')
}

export async function crearResenaComprador(payload: CrearResenaCompradorRequest) {
  const response = await fetch(`${apiBaseUrl}/portal/comprador/resenas`, {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  })

  await ensureOk(response, 'No se pudo guardar la resena.')
  return await response.json()
}

export async function subirComprobantePagoLocal(referencia: string, file: File) {
  const form = new FormData()
  form.append('comprobante', file)

  const response = await fetch(`${apiBaseUrl}/pagos/qr-local/comprobante?referencia=${encodeURIComponent(
    referencia,
  )}`, {
    method: 'POST',
    body: form,
  })

  await ensureOk(response, 'No se pudo subir el comprobante.')
  return (await response.json()) as { urlComprobante?: string }
}
