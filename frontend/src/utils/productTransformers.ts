import type { PortalResumen } from '../types/portal'
import type { BuyerProduct, NearbyStore, OrderBundle } from '../types/marketplaceView'
import { getCategoriaNombre, getImagenPrincipal } from './portalSelectors'
import { PAGINATION, DEFAULT_LOCATION } from '../constants/marketplace'

export function buildProducts(data: PortalResumen): BuyerProduct[] {
  return data.productos
    .map((product) => {
      const store = data.tiendas.find((item) => item.idTienda === product.idTienda)
      if (!store) {
        return null
      }

      const distance = calculateDistance(
        DEFAULT_LOCATION.latitud,
        DEFAULT_LOCATION.longitud,
        Number(store.latitud),
        Number(store.longitud)
      )

      return {
        producto: product,
        tienda: store,
        categoria: getCategoriaNombre(data, product.idCategoria),
        imagen: getImagenPrincipal(data, product.idProducto),
        distanciaKm: distance,
        rating: calculateReviewAverage(data, product.idProducto, store.idTienda),
        reviews: countReviews(data, product.idProducto, store.idTienda),
      }
    })
    .filter((item): item is BuyerProduct => item !== null)
}

export function buildNearbyStores(products: BuyerProduct[]): NearbyStore[] {
  const storeMap = new Map<number, NearbyStore>()

  products.forEach((product) => {
    const storeId = product.tienda.idTienda
    if (!storeMap.has(storeId)) {
      storeMap.set(storeId, {
        idTienda: storeId,
        nombreTienda: product.tienda.nombreTienda,
        categoria: product.categoria,
        distanciaKm: product.distanciaKm,
        imagen: product.imagen,
        rating: product.rating,
      })
    }
  })

  return Array.from(storeMap.values())
    .sort((a, b) => a.distanciaKm - b.distanciaKm)
    .slice(0, PAGINATION.nearbyStoresLimit)
}

function countReviews(data: PortalResumen, productId: number, storeId: number): number {
  return data.resenas.filter((review) => review.idProducto === productId || review.idTienda === storeId).length
}

function calculateReviewAverage(data: PortalResumen, productId: number, storeId: number): number {
  const reviews = data.resenas.filter((review) => review.idProducto === productId || review.idTienda === storeId)
  if (reviews.length === 0) {
    return 0
  }

  return reviews.reduce((total, review) => total + review.calificacion, 0) / reviews.length
}

export function buildOrderBundles(
  data: PortalResumen,
  userId?: number
): OrderBundle[] {
  if (!userId) return []

  const userOrders = data.pedidos.filter((p) => p.idUsuario === userId)

  return userOrders.map((order) => {
    const storeOrders = data.pedidoTiendas.filter(
      (pt) => pt.idPedido === order.idPedido
    )
    const details = data.pedidoDetalles.filter((pd) =>
      storeOrders.some((so) => so.idPedidoTienda === pd.idPedidoTienda)
    )

    return {
      order,
      storeOrders,
      details,
    }
  })
}

export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371 // Radio de la Tierra en km
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

export function getInitials(user: { nombres: string; apellidos?: string }): string {
  const first = user.nombres?.charAt(0) ?? ''
  const last = user.apellidos?.charAt(0) ?? ''
  return (first + last).toUpperCase()
}
