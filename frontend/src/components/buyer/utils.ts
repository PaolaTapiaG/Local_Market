import type { BuyerLocation, BuyerProduct, CartItem, CartTotals, CartGroup, NearbyStore } from './types'
import type { PortalResumen } from '../../types/portal'
import { getCategoriaNombre, getImagenPrincipal } from '../../utils/portalSelectors'
import { DEFAULT_LOCATION } from './constants'

export function buildProducts(data: PortalResumen, buyerLocation: BuyerLocation): BuyerProduct[] {
  return data.productos.flatMap((producto) => {
    const tienda = data.tiendas.find((t) => t.idTienda === producto.idTienda)

    if (!tienda || producto.estado !== 'DISPONIBLE' || tienda.estado !== 'ACTIVA') {
      return []
    }

    const categoria = getCategoriaNombre(data, producto.idCategoria)
    const imagen = getImagenPrincipal(data, producto.idProducto)
    const distanciaKm = calculateDistance(
      buyerLocation.latitud,
      buyerLocation.longitud,
      tienda.latitud ?? DEFAULT_LOCATION.latitud,
      tienda.longitud ?? DEFAULT_LOCATION.longitud,
    )
    const productReviews = data.resenas.filter(
      (review) => review.idProducto === producto.idProducto || review.idTienda === tienda.idTienda,
    )
    const reviews = productReviews.length
    const rating = reviews > 0
      ? productReviews.reduce((sum, review) => sum + review.calificacion, 0) / reviews
      : 0

    return {
      producto,
      tienda,
      categoria,
      imagen,
      distanciaKm,
      rating,
      reviews,
    }
  })
}

export function buildNearbyStores(products: BuyerProduct[]): NearbyStore[] {
  const storeMap = new Map<number, NearbyStore>()

  products.forEach((item) => {
    if (!storeMap.has(item.tienda.idTienda)) {
      storeMap.set(item.tienda.idTienda, {
        idTienda: item.tienda.idTienda,
        nombreTienda: item.tienda.nombreTienda,
        categoria: item.categoria,
        distanciaKm: item.distanciaKm,
        imagen: item.imagen,
        rating: item.rating,
      })
    }
  })

  return Array.from(storeMap.values()).sort((a, b) => a.distanciaKm - b.distanciaKm)
}

export function buildOrderBundles(
  data: PortalResumen,
  user: { idUsuario: number } | undefined,
): import('./types').OrderBundle[] {
  if (!user) return []

  return data.pedidos
    .filter((pedido) => pedido.idUsuario === user.idUsuario)
    .map((order) => {
      const storeOrders = data.pedidoTiendas.filter((pt) => pt.idPedido === order.idPedido)
      const details = data.pedidoDetalles.filter((d) =>
        storeOrders.some((so) => so.idPedidoTienda === d.idPedidoTienda),
      )
      return { order, storeOrders, details }
    })
}

export function groupCartByStore(cartItems: CartItem[]): CartGroup[] {
  const groups = new Map<number, CartGroup>()

  cartItems.forEach((item) => {
    const existing = groups.get(item.tienda.idTienda)
    if (existing) {
      existing.items.push(item)
    } else {
      groups.set(item.tienda.idTienda, { store: item.tienda, items: [item] })
    }
  })

  return Array.from(groups.values())
}

export function getCartTotals(cartItems: CartItem[], deliveryMode: string): CartTotals {
  const subtotal = cartItems.reduce((sum, item) => sum + item.producto.precio * item.quantity, 0)
  const maxDistance = cartItems.reduce((max, item) => Math.max(max, item.distanciaKm), 0)
  const shipping = deliveryMode === 'DELIVERY' && cartItems.length > 0
    ? Math.round(Math.max(5, maxDistance * 1.8 + 4) * 100) / 100
    : 0
  const discount = 0
  const total = subtotal + shipping - discount

  return { subtotal, shipping, discount, total }
}

export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371 // Radio de la Tierra en km
  const dLat = toRadians(lat2 - lat1)
  const dLon = toRadians(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return Math.round(R * c * 10) / 10
}

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180
}

export function matchesSearch(item: BuyerProduct, query: string): boolean {
  if (!query.trim()) return true
  const normalizedQuery = normalize(query)
  return (
    normalize(item.producto.nombreProducto).includes(normalizedQuery) ||
    normalize(item.tienda.nombreTienda).includes(normalizedQuery) ||
    normalize(item.categoria).includes(normalizedQuery)
  )
}

export function matchesCategory(item: BuyerProduct, category: string): boolean {
  const normalizedCategory = normalize(category)
  if (!normalizedCategory || normalizedCategory === 'todas') {
    return true
  }

  if (normalizedCategory === 'artesanias' || normalizedCategory === 'artesania') {
    return item.producto.esArtesanal
  }

  const productCategory = normalize(item.categoria)
  if (normalizedCategory === 'alimentos') {
    return productCategory.includes('alimento') || productCategory.includes('miel')
  }

  return productCategory.includes(normalizedCategory)
}

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

export function formatBs(amount: number): string {
  return `Bs ${amount.toFixed(2).replace('.', ',')}`
}

export function getInitials(user: { nombres: string; apellidos?: string | null }): string {
  const first = user.nombres.charAt(0).toUpperCase()
  const last = user.apellidos?.charAt(0).toUpperCase() ?? ''
  return first + last
}

export function resolvePaymentMethodId(data: PortalResumen, paymentOption: string): number {
  const method = data.metodosPago.find((m) => {
    const methodName = normalize(m.nombreMetodo)
    if (paymentOption === 'QR') return methodName.includes('qr')
    if (paymentOption === 'EFECTIVO') return methodName.includes('efectivo')
    return false
  })
  return method?.idMetodoPago ?? data.metodosPago.find((m) => normalize(m.nombreMetodo).includes('qr'))?.idMetodoPago ?? 1
}
