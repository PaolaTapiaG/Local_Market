import type {
  ProductoMarketplace,
  RespuestaBusquedaMarketplace,
  RespuestaPagoLocal,
  SolicitudPagoLocal,
} from '../types/marketplace'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5169/api'

type ProductoApi = {
  productId: string
  productName: string
  category: string
  vendorName: string
  description: string
  price: number
  currency: string
  supportsLocalDelivery: boolean
  latitude: number
  longitude: number
  distanceKm: number
  estimatedDeliveryFee: number
  deliveryWindow: string
  imageUrl: string
  tags: string[]
}

type RespuestaBusquedaApi = {
  searchOrigin: string
  items: ProductoApi[]
}

type RespuestaPagoApi = {
  productName: string
  vendorName: string
  productAmount: number
  deliveryAmount: number
  totalAmount: number
  currency: string
  distanceKm: number
  deliveryWindow: string
  deliveryMode: 'entrega' | 'recojo'
  paymentReference: string
  providerName: string
  paymentUrl: string
  qrUrl: string
  expiresAt: string
}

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

  return mapearBusqueda(await response.json() as RespuestaBusquedaApi)
}

export async function buscarProductosCercanosPorUbicacion(parametros: {
  direccion: string
  categoria: string
  latitud: number
  longitud: number
}) {
  const response = await fetch(`${apiBaseUrl}/ubicaciones/productos-cercanos`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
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

  return mapearBusqueda(await response.json() as RespuestaBusquedaApi)
}

export async function crearPagoLocal(payload: SolicitudPagoLocal) {
  const response = await fetch(`${apiBaseUrl}/pedidos/pago-local`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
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

  return mapearPago(await response.json() as RespuestaPagoApi)
}

function mapearBusqueda(respuesta: RespuestaBusquedaApi): RespuestaBusquedaMarketplace {
  return {
    origenBusqueda: respuesta.searchOrigin,
    productos: respuesta.items.map(mapearProducto),
  }
}

function mapearProducto(producto: ProductoApi): ProductoMarketplace {
  return {
    idProducto: producto.productId,
    nombreProducto: producto.productName,
    categoria: producto.category,
    nombreArtesano: producto.vendorName,
    descripcion: producto.description,
    precio: producto.price,
    moneda: producto.currency,
    admiteEntregaLocal: producto.supportsLocalDelivery,
    latitud: producto.latitude,
    longitud: producto.longitude,
    distanciaKm: producto.distanceKm,
    costoEntregaEstimado: producto.estimatedDeliveryFee,
    ventanaEntrega: producto.deliveryWindow,
    imagenUrl: producto.imageUrl,
    etiquetas: producto.tags,
  }
}

function mapearPago(pago: RespuestaPagoApi): RespuestaPagoLocal {
  return {
    nombreProducto: pago.productName,
    nombreArtesano: pago.vendorName,
    montoProducto: pago.productAmount,
    montoEntrega: pago.deliveryAmount,
    montoTotal: pago.totalAmount,
    moneda: pago.currency,
    distanciaKm: pago.distanceKm,
    ventanaEntrega: pago.deliveryWindow,
    modoEntrega: pago.deliveryMode,
    referenciaPago: pago.paymentReference,
    proveedorPago: pago.providerName,
    urlComprobante: pago.paymentUrl,
    qrUrl: pago.qrUrl,
    expiraEn: pago.expiresAt,
  }
}
