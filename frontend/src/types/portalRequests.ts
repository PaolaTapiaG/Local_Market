export type CrearProductoVendedorRequest = {
  idUsuario: number
  idTienda?: number
  nombreProducto: string
  descripcion?: string
  precio: number
  stock: number
  unidadMedida?: string
  categoria?: string
  urlImagen?: string
  vendedorConTienda: boolean
  nombreTienda?: string
  descripcionTienda?: string
  direccionTexto?: string
  ciudad?: string
  departamento?: string
  telefonoContacto?: string
  latitud?: number
  longitud?: number
  qrPagoUrl?: string
  horariosEntrega?: string
  tiposPagoAceptados?: string
  entregaDomicilio: boolean
  recojoEnTienda: boolean
}

export type EditarProductoVendedorRequest = {
  idUsuario: number
  nombreProducto?: string
  descripcion?: string
  precio?: number
  stock?: number
  unidadMedida?: string
}

export type EditarProductoVendedorResponse = {
  idProducto: number
  nombreProducto: string
  precio: number
  stock: number
  urlImagen?: string
  estado: string
  mensaje: string
}

export type GuardarPerfilVendedorRequest = Omit<
  CrearProductoVendedorRequest,
  'nombreProducto' | 'descripcion' | 'precio' | 'stock' | 'unidadMedida' | 'categoria' | 'urlImagen'
>

export type CrearPedidoCompradorRequest = {
  idUsuario: number
  idProducto: number
  cantidad: number
  tipoEntrega: 'DELIVERY' | 'RECOJO_EN_TIENDA'
  distanciaKm?: number
  idMetodoPago?: number
}

export type CrearPedidoCompradorResponse = {
  idPedido: number
  idPedidoTienda: number
  subtotal: number
  costoEnvio: number
  total: number
  metodoPago: string
  referenciaPago: string
  qrDataUrl?: string
  comprobanteUrl: string
  mensaje: string
}

export type CarritoProductoRequest = {
  idProducto: number
  cantidad: number
}

export type CrearPedidoCarritoCompradorRequest = {
  idUsuario: number
  tipoEntrega: 'DELIVERY' | 'RECOJO_EN_TIENDA'
  distanciaKm?: number
  idMetodoPago?: number
  items: CarritoProductoRequest[]
}

export type PedidoTiendaCarritoResponse = {
  idPedidoTienda: number
  idTienda: number
  subtotalTienda: number
  costoEnvioTienda: number
  totalTienda: number
}

export type PagoTiendaCarritoResponse = {
  idPago: number
  idPedidoTienda: number
  idTienda: number
  monto: number
  estadoPago: string
  referenciaPago: string
  qrDataUrl?: string
  comprobanteUrl: string
}

export type PedidoCarritoDetalleResponse = {
  idProducto: number
  nombreProducto: string
  cantidad: number
  precioUnitario: number
  subtotal: number
}

export type CrearPedidoCarritoCompradorResponse = {
  idCarrito: number
  idPedido: number
  pedidosTienda: PedidoTiendaCarritoResponse[]
  pagosTienda: PagoTiendaCarritoResponse[]
  detalles: PedidoCarritoDetalleResponse[]
  subtotal: number
  costoEnvio: number
  total: number
  metodoPago: string
  referenciaPago: string
  qrDataUrl?: string
  comprobanteUrl: string
  mensaje: string
}

export type ConfirmarEntregaResponse = {
  idPedido: number
  idPedidoTienda: number
  estadoEntrega: string
  estadoPago: string
  mensaje: string
}

export type GuardarPerfilUsuarioRequest = {
  idUsuario: number
  nombres: string
  apellidos?: string
  email: string
  telefono?: string
  fotoPerfilUrl?: string
}

export type CrearResenaCompradorRequest = {
  idUsuario: number
  idProducto?: number
  idTienda?: number
  calificacion: number
  comentario?: string
}

export type ConfirmarPagoVendedorResponse = {
  idPago: number
  idPedido: number
  estadoPago: string
  estadoPedido: string
  fechaConfirmado?: string
  mensaje: string
}

export type GuardarQrPagoVendedorRequest = {
  idUsuario: number
  idTienda?: number
  qrPagoUrl?: string
}

export type ActualizarEstadoPedidoVendedorRequest = {
  idUsuario: number
  estadoTienda: 'PENDIENTE' | 'ACEPTADO' | 'EN_PREPARACION' | 'LISTO' | 'EN_CAMINO' | 'ENTREGADO' | 'CANCELADO'
}

export type ActualizarEstadoPedidoVendedorResponse = {
  idPedido: number
  idPedidoTienda: number
  estadoPedido: string
  estadoTienda: string
  estadoEntrega: string
  mensaje: string
}
