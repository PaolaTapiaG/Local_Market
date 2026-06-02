import type {
  ActualizarEstadoPedidoVendedorRequest,
  ActualizarEstadoPedidoVendedorResponse,
  ConfirmarPagoVendedorResponse,
  CrearProductoVendedorRequest,
  EditarProductoVendedorRequest,
  EditarProductoVendedorResponse,
  GuardarQrPagoVendedorRequest,
  GuardarPerfilVendedorRequest,
  Tienda,
} from '../types/portal'
import { validateSellerProductPublication } from '../utils/productPublishingPolicy'
import { apiBaseUrl, ensureOk, jsonHeaders } from './apiClient'

export async function publicarProductoVendedor(payload: CrearProductoVendedorRequest) {
  validateSellerProductPublication(payload)

  const response = await fetch(`${apiBaseUrl}/portal/vendedor/productos`, {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  })

  await ensureOk(response, 'No se pudo publicar el producto.')
  return await response.json() as {
    idProducto: number
    idTienda: number
    idCategoria: number
    urlImagen: string
  }
}

export async function editarProductoVendedor(idProducto: number, payload: EditarProductoVendedorRequest) {
  const response = await fetch(`${apiBaseUrl}/portal/vendedor/productos/${idProducto}`, {
    method: 'PUT',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  })

  await ensureOk(response, 'No se pudo editar el producto.')
  return await response.json() as EditarProductoVendedorResponse
}

export async function guardarPerfilVendedor(payload: GuardarPerfilVendedorRequest) {
  const response = await fetch(`${apiBaseUrl}/portal/vendedor/perfil`, {
    method: 'PUT',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  })

  await ensureOk(response, 'No se pudo guardar el perfil de venta.')
  return await response.json()
}

export async function subirImagenProductoVendedor(file: File) {
  const formData = new FormData()
  formData.append('archivo', file)

  const response = await fetch(`${apiBaseUrl}/portal/vendedor/productos/imagen`, {
    method: 'POST',
    body: formData,
  })

  await ensureOk(response, 'No se pudo subir la imagen del producto.')
  return await response.json() as { urlImagen: string }
}

export async function subirImagenQrPagoVendedor(file: File) {
  const formData = new FormData()
  formData.append('archivo', file)

  const response = await fetch(`${apiBaseUrl}/portal/vendedor/qr-pago/imagen`, {
    method: 'POST',
    body: formData,
  })

  await ensureOk(response, 'No se pudo subir la imagen del QR.')
  return await response.json() as { urlImagen: string }
}

export async function guardarQrPagoVendedor(payload: GuardarQrPagoVendedorRequest) {
  const response = await fetch(`${apiBaseUrl}/portal/vendedor/qr-pago`, {
    method: 'PUT',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  })

  await ensureOk(response, 'No se pudo guardar el QR de pago.')
  return await response.json() as Tienda
}

export async function confirmarPagoQrVendedor(payload: { idPago: number; idUsuario: number; observacion?: string }) {
  const response = await fetch(`${apiBaseUrl}/portal/vendedor/pagos/${payload.idPago}/confirmar`, {
    method: 'PUT',
    headers: jsonHeaders,
    body: JSON.stringify({
      idUsuario: payload.idUsuario,
      observacion: payload.observacion,
    }),
  })

  await ensureOk(response, 'No se pudo confirmar el pago QR.')
  return await response.json() as ConfirmarPagoVendedorResponse
}

export async function actualizarEstadoPedidoVendedor(
  idPedidoTienda: number,
  payload: ActualizarEstadoPedidoVendedorRequest,
) {
  const response = await fetch(`${apiBaseUrl}/portal/vendedor/pedidos/${idPedidoTienda}/estado`, {
    method: 'PUT',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  })

  await ensureOk(response, 'No se pudo actualizar el pedido.')
  return await response.json() as ActualizarEstadoPedidoVendedorResponse
}
