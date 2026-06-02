import type { PortalResumen } from '../types/portal'
import { apiBaseUrl } from '../services/apiClient'
import { resolveImageUrl } from './imageUrlResolver'

export function getUsuarioNombre(data: PortalResumen, idUsuario: number) {
  const usuario = data.usuarios.find((item) => item.idUsuario === idUsuario)
  return usuario ? `${usuario.nombres} ${usuario.apellidos ?? ''}`.trim() : 'Usuario no encontrado'
}

export function getRolesUsuario(data: PortalResumen, idUsuario: number) {
  return data.usuarioRoles
    .filter((item) => item.idUsuario === idUsuario)
    .map((item) => data.roles.find((rol) => rol.idRol === item.idRol)?.nombreRol)
    .filter(Boolean)
    .join(', ')
}

export function getTiendaNombre(data: PortalResumen, idTienda: number) {
  return data.tiendas.find((item) => item.idTienda === idTienda)?.nombreTienda ?? 'Tienda no encontrada'
}

export function getCategoriaNombre(data: PortalResumen, idCategoria: number) {
  return data.categorias.find((item) => item.idCategoria === idCategoria)?.nombreCategoria ?? 'General'
}

export function getMetodoPagoNombre(data: PortalResumen, idMetodoPago: number) {
  return data.metodosPago.find((item) => item.idMetodoPago === idMetodoPago)?.nombreMetodo ?? 'Metodo no encontrado'
}

export function getImagenPrincipal(data: PortalResumen, idProducto: number) {
  const url = data.productoImagenes.find((item) => item.idProducto === idProducto && item.esPrincipal)?.urlImagen
  return resolveImageUrl(url, apiBaseUrl)
}

export function getPedidosPorTienda(data: PortalResumen, idTienda: number) {
  return data.pedidoTiendas.filter((item) => item.idTienda === idTienda)
}

export function getProductoNombre(data: PortalResumen, idProducto: number) {
  return data.productos.find((item) => item.idProducto === idProducto)?.nombreProducto ?? 'Producto no encontrado'
}
