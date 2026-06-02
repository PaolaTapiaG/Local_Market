export type RolPortal = 'ADMINISTRADOR' | 'VENDEDOR' | 'CLIENTE'

export type Rol = {
  idRol: number
  nombreRol: RolPortal
  descripcion?: string
}

export type Usuario = {
  idUsuario: number
  nombres: string
  apellidos?: string
  email: string
  telefono?: string
  fotoPerfilUrl?: string
  estado: 'ACTIVO' | 'INACTIVO' | 'BLOQUEADO'
}

export type UsuarioRol = {
  idUsuario: number
  idRol: number
}

export type DireccionUsuario = {
  idDireccion: number
  idUsuario: number
  alias?: string
  direccionTexto: string
  ciudad: string
  departamento?: string
  latitud?: number
  longitud?: number
  esPrincipal: boolean
}

export type Tienda = {
  idTienda: number
  idUsuario: number
  nombreTienda: string
  descripcion?: string
  telefonoContacto?: string
  emailContacto?: string
  horarioAtencion?: string
  redes?: {
    whatsapp?: string
    facebook?: string
    instagram?: string
  }
  direccionTexto: string
  ciudad: string
  departamento?: string
  latitud: number
  longitud: number
  qrPagoUrl?: string
  estado: 'ACTIVA' | 'INACTIVA' | 'SUSPENDIDA'
}

export type CategoriaPg = {
  idCategoria: number
  nombreCategoria: string
  descripcion?: string
  estado: 'ACTIVA' | 'INACTIVA'
}

export type ProductoPg = {
  idProducto: number
  idTienda: number
  idCategoria: number
  nombreProducto: string
  descripcion?: string
  precio: number
  stock: number
  unidadMedida?: string
  esArtesanal: boolean
  estado: 'DISPONIBLE' | 'AGOTADO' | 'INACTIVO'
}

export type ProductoImagen = {
  idImagen: number
  idProducto: number
  urlImagen: string
  esPrincipal: boolean
}

export type Carrito = {
  idCarrito: number
  idUsuario: number
  estado: 'ACTIVO' | 'CERRADO' | 'ABANDONADO'
  fechaCreacion?: string
}

export type CarritoDetalle = {
  idCarritoDetalle: number
  idCarrito: number
  idProducto: number
  cantidad: number
  precioUnitario: number
  subtotal: number
}

export type Pedido = {
  idPedido: number
  idUsuario: number
  subtotal: number
  costoEnvio: number
  total: number
  estadoPedido: 'PENDIENTE' | 'ESPERANDO_PAGO' | 'PAGO_PARCIAL' | 'PAGADO' | 'EN_PREPARACION' | 'EN_CAMINO' | 'ENTREGADO' | 'CANCELADO'
  fechaPedido?: string
}

export type PedidoTienda = {
  idPedidoTienda: number
  idPedido: number
  idTienda: number
  subtotalTienda: number
  estadoTienda: 'PENDIENTE' | 'ACEPTADO' | 'EN_PREPARACION' | 'LISTO' | 'EN_CAMINO' | 'ENTREGADO' | 'CANCELADO'
}

export type PedidoDetalle = {
  idPedidoDetalle: number
  idPedidoTienda: number
  idProducto: number
  cantidad: number
  precioUnitario: number
  subtotal: number
}

export type MetodoPago = {
  idMetodoPago: number
  nombreMetodo: string
  descripcion?: string
  estado: 'ACTIVO' | 'INACTIVO'
}

export type Pago = {
  idPago: number
  idPedido: number
  idPedidoTienda?: number
  idMetodoPago: number
  monto: number
  moneda: string
  codigoQr?: string
  referenciaPago?: string
  estadoPago: 'PENDIENTE' | 'APROBADO' | 'RECHAZADO' | 'ANULADO'
  fechaGenerado?: string
  fechaConfirmado?: string
  observacion?: string
}

export type Entrega = {
  idEntrega: number
  idPedidoTienda: number
  tipoEntrega: 'DELIVERY' | 'RECOJO_EN_TIENDA'
  estadoEntrega: 'PENDIENTE' | 'PREPARANDO' | 'EN_CAMINO' | 'ENTREGADO' | 'RECOGIDO' | 'CANCELADO'
  distanciaKm?: number
  costoEntrega: number
}

export type Resena = {
  idResena: number
  idUsuario: number
  idProducto?: number
  idTienda?: number
  calificacion: number
  comentario?: string
  fechaResena?: string
}

export type Favorito = {
  idFavorito: number
  idUsuario: number
  idProducto: number
}

export type PortalResumen = {
  roles: Rol[]
  usuarios: Usuario[]
  usuarioRoles: UsuarioRol[]
  direccionesUsuario: DireccionUsuario[]
  tiendas: Tienda[]
  categorias: CategoriaPg[]
  productos: ProductoPg[]
  productoImagenes: ProductoImagen[]
  carritos?: Carrito[]
  carritoDetalles?: CarritoDetalle[]
  pedidos: Pedido[]
  pedidoTiendas: PedidoTienda[]
  pedidoDetalles: PedidoDetalle[]
  metodosPago: MetodoPago[]
  pagos: Pago[]
  entregas: Entrega[]
  resenas: Resena[]
  favoritos: Favorito[]
}
