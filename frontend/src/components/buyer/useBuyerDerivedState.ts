import { useMemo } from 'react'
import type { AuthUser, PortalResumen } from '../../types/portal'
import type { CartItem, DeliveryMode } from './types'
import { DISTANCE_CONFIG } from './constants'
import {
  buildNearbyStores,
  buildOrderBundles,
  buildProducts,
  getCartTotals,
  matchesCategory,
  matchesSearch,
} from './utils'

type BuyerDerivedStateParams = {
  data: PortalResumen
  user: AuthUser | undefined
  buyerLocation: { latitud: number; longitud: number; precision?: number; isFallback: boolean }
  selectedProductId: number | null
  selectedOrderId: number | null
  cartItems: CartItem[]
  deliveryMode: DeliveryMode
  query: string
  selectedCategory: string
  distanceKm: number
  minRating: number
  deliveryOnly: boolean
  showFavoritesOnly: boolean
  localFavoriteIds: Set<number>
  removedFavoriteIds: Set<number>
}

export function useBuyerDerivedState(params: BuyerDerivedStateParams) {
  const products = useMemo(
    () => buildProducts(params.data, params.buyerLocation),
    [params.data, params.buyerLocation],
  )

  const favoriteIds = useMemo(() => {
    const ids = new Set<number>()
    if (!params.user) {
      return ids
    }

    params.data.favoritos
      .filter((favorite) => favorite.idUsuario === params.user?.idUsuario)
      .forEach((favorite) => ids.add(favorite.idProducto))
    params.localFavoriteIds.forEach((id) => ids.add(id))
    params.removedFavoriteIds.forEach((id) => ids.delete(id))
    return ids
  }, [params.data.favoritos, params.localFavoriteIds, params.removedFavoriteIds, params.user])

  const filteredProducts = useMemo(() => {
    return products
      .filter((item) => item.producto.estado === 'DISPONIBLE' && item.producto.stock > 0)
      .filter((item) => matchesCategory(item, params.selectedCategory))
      .filter((item) => matchesSearch(item, params.query))
      .filter((item) => item.distanciaKm <= params.distanceKm)
      .filter((item) => item.rating >= params.minRating)
      .filter((item) => !params.deliveryOnly || item.distanciaKm <= DISTANCE_CONFIG.DELIVERY_LIMIT_KM)
      .filter((item) => !params.showFavoritesOnly || favoriteIds.has(item.producto.idProducto))
      .sort((first, second) => first.distanciaKm - second.distanciaKm)
  }, [products, params.selectedCategory, params.query, params.distanceKm, params.minRating, params.deliveryOnly, params.showFavoritesOnly, favoriteIds])

  const selectedProduct = useMemo(() => {
    return (
      products.find((item) => item.producto.idProducto === params.selectedProductId) ??
      filteredProducts[0] ??
      products[0] ??
      null
    )
  }, [products, params.selectedProductId, filteredProducts])

  const nearbyStores = useMemo(() => {
    return buildNearbyStores(filteredProducts.length > 0 ? filteredProducts : products).slice(0, 5)
  }, [filteredProducts, products])

  const cartTotals = useMemo(
    () => getCartTotals(params.cartItems, params.deliveryMode),
    [params.cartItems, params.deliveryMode],
  )

  const orderBundles = useMemo(
    () => buildOrderBundles(params.data, params.user),
    [params.data, params.user],
  )

  const selectedOrder = useMemo(() => {
    return orderBundles.find((bundle) => bundle.order.idPedido === params.selectedOrderId) ?? orderBundles[0] ?? null
  }, [orderBundles, params.selectedOrderId])

  const favoriteProducts = useMemo(
    () => products.filter((item) => favoriteIds.has(item.producto.idProducto)),
    [products, favoriteIds],
  )

  const cartCount = useMemo(
    () => params.cartItems.reduce((total, item) => total + item.quantity, 0),
    [params.cartItems],
  )

  return {
    products,
    favoriteIds,
    filteredProducts,
    selectedProduct,
    nearbyStores,
    cartTotals,
    orderBundles,
    selectedOrder,
    favoriteProducts,
    cartCount,
  }
}
