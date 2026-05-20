export type ProductoMarketplace = {
  idProducto: string
  nombreProducto: string
  categoria: string
  nombreArtesano: string
  descripcion: string
  precio: number
  moneda: string
  admiteEntregaLocal: boolean
  latitud: number
  longitud: number
  distanciaKm: number
  costoEntregaEstimado: number
  ventanaEntrega: string
  imagenUrl: string
  etiquetas: string[]
}

export type RespuestaBusquedaMarketplace = {
  origenBusqueda: string
  productos: ProductoMarketplace[]
}

export type ModoEntrega = 'entrega' | 'recojo'

export type SolicitudPagoLocal = {
  idProducto: string
  nombreCliente: string
  emailCliente?: string
  direccionCliente: string
  modoEntrega: ModoEntrega
  latitud?: number
  longitud?: number
}

export type RespuestaPagoLocal = {
  nombreProducto: string
  nombreArtesano: string
  montoProducto: number
  montoEntrega: number
  montoTotal: number
  moneda: string
  distanciaKm: number
  ventanaEntrega: string
  modoEntrega: ModoEntrega
  referenciaPago: string
  proveedorPago: string
  urlComprobante: string
  qrUrl: string
  expiraEn: string
}
