import type { BestProduct, CategorySlice } from '../components/seller'
import type { PortalResumen, ProductoPg } from '../types/portal'
import { getCategoriaNombre, getImagenPrincipal } from '../utils/portalSelectors'
import { formatBs } from './sellerDashboardFormat'

export function buildCategorySales(
  data: PortalResumen,
  products: ProductoPg[],
  orderDetails: PortalResumen['pedidoDetalles'],
): CategorySlice[] {
  if (products.length === 0 || orderDetails.length === 0) {
    return [{ color: '#b9b2a4', label: 'Sin categorias', value: 100 }]
  }

  const productById = new Map(products.map((product) => [product.idProducto, product]))
  const totalsByCategory = new Map<string, number>()
  orderDetails.forEach((detail) => {
    const product = productById.get(detail.idProducto)
    if (!product) {
      return
    }

    const category = getCategoriaNombre(data, product.idCategoria)
    totalsByCategory.set(category, (totalsByCategory.get(category) ?? 0) + (detail.subtotal ?? 0))
  })

  const total = Array.from(totalsByCategory.values()).reduce((sum, value) => sum + value, 0)
  if (total <= 0) {
    return [{ color: '#b9b2a4', label: 'Sin ventas', value: 100 }]
  }

  const colors = ['#d85d2f', '#68783a', '#e5a22a', '#7a4b21', '#b9b2a4']
  return Array.from(totalsByCategory.entries())
    .sort(([, left], [, right]) => right - left)
    .slice(0, 5)
    .map(([label, value], index) => ({
      color: colors[index] ?? '#b9b2a4',
      label,
      value: Math.round((value / total) * 100),
    }))
}

export function buildBestProducts(
  data: PortalResumen,
  products: ProductoPg[],
  orderDetails: PortalResumen['pedidoDetalles'],
): BestProduct[] {
  if (products.length === 0) {
    return []
  }

  const productById = new Map(products.map((product) => [product.idProducto, product]))
  const totals = new Map<number, { amount: number; units: number }>()
  orderDetails.forEach((detail) => {
    const current = totals.get(detail.idProducto) ?? { amount: 0, units: 0 }
    current.amount += detail.subtotal ?? 0
    current.units += detail.cantidad ?? 0
    totals.set(detail.idProducto, current)
  })

  const soldProducts = Array.from(totals.entries())
    .map(([productId, total]) => ({ product: productById.get(productId), total }))
    .filter((item): item is { product: ProductoPg; total: { amount: number; units: number } } => Boolean(item.product))
    .sort((left, right) => right.total.units - left.total.units)
    .slice(0, 5)

  const source = soldProducts.length > 0
    ? soldProducts
    : products.slice(0, 5).map((product) => ({ product, total: { amount: 0, units: 0 } }))

  return source.map(({ product, total }) => ({
    amount: formatBs(total.amount),
    image: getImagenPrincipal(data, product.idProducto),
    name: product.nombreProducto,
    units: `${total.units} unidades vendidas`,
  }))
}

export function getAverageRating(data: PortalResumen, products: ProductoPg[], storeId?: number) {
  if (data.resenas.length === 0 || products.length === 0) {
    return 0
  }

  const productIds = new Set(products.map((product) => product.idProducto))
  const ratings = data.resenas
    .filter((review) => review.idTienda === storeId || (review.idProducto !== undefined && productIds.has(review.idProducto)))
    .map((review) => review.calificacion)

  return ratings.length === 0 ? 0 : ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length
}
