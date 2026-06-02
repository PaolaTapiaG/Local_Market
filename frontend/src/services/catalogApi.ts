import type { SolicitudPagoLocal } from '../types/marketplace'
import { mapSearchResponse, type SearchApiResponse } from '../mappers/searchMapper'
import { mapPayment, type PaymentApiResponse } from '../mappers/paymentMapper'
import { apiBaseUrl, jsonHeaders } from './apiClient'

export async function obtenerCategorias() {
  const response = await fetch(`${apiBaseUrl}/catalogo/categorias`)
  if (!response.ok) {
    throw new Error('No se pudieron cargar las categorias.')
  }

  return (await response.json()) as string[]
}

export async function buscarProductosCercanos(parametros: {
  direccion: string
  categoria: string
  latitud?: number
  longitud?: number
}) {
  const query = new URLSearchParams()
  if (parametros.direccion) {
    query.set('direccion', parametros.direccion)
  }
  if (parametros.categoria) {
    query.set('categoria', parametros.categoria)
  }
  if (parametros.latitud !== undefined) {
    query.set('latitud', String(parametros.latitud))
  }
  if (parametros.longitud !== undefined) {
    query.set('longitud', String(parametros.longitud))
  }

  const response = await fetch(`${apiBaseUrl}/catalogo/productos-cercanos?${query.toString()}`)
  if (!response.ok) {
    throw new Error('No se pudo consultar el catalogo.')
  }

  return mapSearchResponse(await response.json() as SearchApiResponse)
}

export async function buscarProductosCercanosPorUbicacion(parametros: {
  direccion: string
  categoria: string
  latitud: number
  longitud: number
}) {
  const response = await fetch(`${apiBaseUrl}/ubicaciones/productos-cercanos`, {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify({
      address: parametros.direccion,
      category: parametros.categoria,
      latitude: parametros.latitud,
      longitude: parametros.longitud,
    }),
  })

  if (!response.ok) {
    throw new Error('No se pudo consultar el catalogo por ubicacion.')
  }

  return mapSearchResponse(await response.json() as SearchApiResponse)
}

export async function crearPagoLocal(payload: SolicitudPagoLocal) {
  const response = await fetch(`${apiBaseUrl}/pedidos/pago-local`, {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify({
      productId: payload.idProducto,
      customerName: payload.nombreCliente,
      customerEmail: payload.emailCliente,
      customerAddress: payload.direccionCliente,
      deliveryMode: payload.modoEntrega,
      latitude: payload.latitud,
      longitude: payload.longitud,
    }),
  })

  if (!response.ok) {
    throw new Error('No se pudo crear el pago local.')
  }

  return mapPayment(await response.json() as PaymentApiResponse)
}
