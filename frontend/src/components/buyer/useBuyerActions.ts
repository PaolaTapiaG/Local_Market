import { useCallback } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import type { AuthUser, CrearPedidoCarritoCompradorResponse, PortalResumen } from '../../types/portal'
import { comprarCarrito, crearResenaComprador, eliminarFavoritoComprador, guardarFavoritoComprador } from '../../services/api'
import type { BuyerProduct, BuyerScreen, CartItem, DeliveryMode, PaymentOption, ProfileSection } from './types'
import { BUYER_SCREEN, DISTANCE_CONFIG } from './constants'
import { resolvePaymentMethodId } from './utils'

type BuyerActionsParams = {
  data: PortalResumen
  user: AuthUser | undefined
  cartItems: CartItem[]
  deliveryMode: DeliveryMode
  paymentOption: PaymentOption
  favoriteIds: Set<number>
  navigate: (nextScreen: BuyerScreen) => void
  onLoginClick: (() => void) | undefined
  onReload: (() => Promise<void>) | undefined
  setCartItems: Dispatch<SetStateAction<CartItem[]>>
  setDetailTab: Dispatch<SetStateAction<string>>
  setDistanceKm: Dispatch<SetStateAction<number>>
  setDeliveryOnly: Dispatch<SetStateAction<boolean>>
  setLocalFavoriteIds: Dispatch<SetStateAction<Set<number>>>
  setMinRating: Dispatch<SetStateAction<number>>
  setNotice: Dispatch<SetStateAction<string>>
  setPaymentResult: Dispatch<SetStateAction<CrearPedidoCarritoCompradorResponse | null>>
  setPlacingOrder: Dispatch<SetStateAction<boolean>>
  setProfileSection: Dispatch<SetStateAction<ProfileSection>>
  setRemovedFavoriteIds: Dispatch<SetStateAction<Set<number>>>
  setSavingFavoriteId: Dispatch<SetStateAction<number | null>>
  setSelectedCategory: Dispatch<SetStateAction<string>>
  setSelectedOrderId: Dispatch<SetStateAction<number | null>>
  setSelectedProductId: Dispatch<SetStateAction<number | null>>
  setShowFavoritesOnly: Dispatch<SetStateAction<boolean>>
}

export function useBuyerActions(params: BuyerActionsParams) {
  const openProduct = useCallback((productId: number) => {
    params.setSelectedProductId(productId)
    params.setDetailTab('Descripcion')
    params.navigate(BUYER_SCREEN.DETAIL)
  }, [params])

  const openProductAndReview = useCallback((productId: number) => {
    params.setSelectedProductId(productId)
    params.setDetailTab('Resenas')
    params.navigate(BUYER_SCREEN.DETAIL)
  }, [params])

  const openAccount = useCallback((section: ProfileSection) => {
    params.setProfileSection(section)
    params.navigate(BUYER_SCREEN.PROFILE)
  }, [params])

  const addToCart = useCallback((item: BuyerProduct, itemQuantity = 1, goToCart = false) => {
    if (!params.user) {
      params.setNotice('Debes iniciar sesion para agregar productos al carrito.')
      params.onLoginClick?.()
      return
    }

    params.setCartItems((current) => upsertCartItem(current, item, itemQuantity))
    params.setNotice(`${item.producto.nombreProducto} agregado al carrito.`)
    if (goToCart) {
      params.navigate(BUYER_SCREEN.CART)
    }
  }, [params])

  const updateCartQuantity = useCallback((productId: number, nextQuantity: number) => {
    params.setCartItems((current) =>
      current.map((item) =>
        item.producto.idProducto === productId
          ? { ...item, quantity: Math.max(1, Math.min(nextQuantity, item.producto.stock)) }
          : item,
      ),
    )
  }, [params])

  const removeFromCart = useCallback((productId: number) => {
    params.setCartItems((current) => current.filter((item) => item.producto.idProducto !== productId))
  }, [params])

  const toggleSavedCartItem = useCallback((productId: number) => {
    params.setCartItems((current) =>
      current.map((item) => (item.producto.idProducto === productId ? { ...item, saved: !item.saved } : item)),
    )
  }, [params])

  const toggleFavorite = useCallback(async (item: BuyerProduct) => {
    if (!params.user) {
      params.onLoginClick?.()
      params.setNotice('Inicia sesion para guardar favoritos en PostgreSQL.')
      return
    }

    const productId = item.producto.idProducto
    const isFavorite = params.favoriteIds.has(productId)
    updateOptimisticFavorite(params, productId, isFavorite)

    try {
      if (isFavorite) {
        await eliminarFavoritoComprador({ idUsuario: params.user.idUsuario, idProducto: productId })
      } else {
        await guardarFavoritoComprador({ idUsuario: params.user.idUsuario, idProducto: productId })
      }
      await params.onReload?.()
    } catch (error) {
      console.error(error)
      params.setNotice('No se pudo actualizar el favorito. Revisa que la API este encendida.')
    } finally {
      params.setSavingFavoriteId(null)
    }
  }, [params])

  const confirmOrder = useCallback(async () => {
    if (!params.user) {
      params.onLoginClick?.()
      params.setNotice('Inicia sesion para confirmar el pedido.')
      return
    }

    if (params.cartItems.length === 0) {
      params.navigate(BUYER_SCREEN.CART)
      return
    }

    await placeOrder(params)
  }, [params])

  const createReview = useCallback(async (payload: { idProducto?: number; idTienda?: number; calificacion: number; comentario: string }) => {
    if (!params.user) {
      params.onLoginClick?.()
      params.setNotice('Inicia sesion para escribir una resena.')
      return
    }

    try {
      await crearResenaComprador({ idUsuario: params.user.idUsuario, ...payload })
      await params.onReload?.()
      params.setNotice('Gracias. Tu resena ya aparece en el producto y el vendedor.')
    } catch (error) {
      console.error(error)
      params.setNotice('No se pudo guardar la resena. Revisa que la API este encendida.')
    }
  }, [params])

  const reorder = useCallback((items: BuyerProduct[]) => {
    items.forEach((item) => addToCart(item, 1))
    params.navigate(BUYER_SCREEN.CART)
  }, [addToCart, params])

  const clearFilters = useCallback(() => {
    params.setSelectedCategory('Todas')
    params.setDistanceKm(DISTANCE_CONFIG.DEFAULT)
    params.setMinRating(0)
    params.setDeliveryOnly(false)
    params.setShowFavoritesOnly(false)
  }, [params])

  return { openProduct, openProductAndReview, openAccount, addToCart, updateCartQuantity, removeFromCart, toggleSavedCartItem, toggleFavorite, confirmOrder, createReview, reorder, clearFilters }
}

function upsertCartItem(current: CartItem[], item: BuyerProduct, itemQuantity: number) {
  const existing = current.find((cartItem) => cartItem.producto.idProducto === item.producto.idProducto)
  if (!existing) {
    return [...current, { ...item, quantity: Math.min(itemQuantity, item.producto.stock), saved: false }]
  }

  return current.map((cartItem) =>
    cartItem.producto.idProducto === item.producto.idProducto
      ? { ...cartItem, quantity: Math.min(cartItem.quantity + itemQuantity, item.producto.stock) }
      : cartItem,
  )
}

function updateOptimisticFavorite(params: BuyerActionsParams, productId: number, isFavorite: boolean) {
  params.setSavingFavoriteId(productId)
  if (isFavorite) {
    params.setRemovedFavoriteIds((current) => new Set(current).add(productId))
    params.setLocalFavoriteIds((current) => {
      const next = new Set(current)
      next.delete(productId)
      return next
    })
    return
  }

  params.setLocalFavoriteIds((current) => new Set(current).add(productId))
  params.setRemovedFavoriteIds((current) => {
    const next = new Set(current)
    next.delete(productId)
    return next
  })
}

async function placeOrder(params: BuyerActionsParams) {
  params.setPlacingOrder(true)
  params.setNotice('')
  try {
    const result = await comprarCarrito({
      idUsuario: params.user!.idUsuario,
      tipoEntrega: params.deliveryMode,
      distanciaKm: params.cartItems.reduce((max, item) => Math.max(max, item.distanciaKm), 0),
      idMetodoPago: resolvePaymentMethodId(params.data, params.paymentOption),
      items: params.cartItems.map((item) => ({ idProducto: item.producto.idProducto, cantidad: item.quantity })),
    })
    params.setPaymentResult(result)
    params.setSelectedOrderId(result.idPedido)
    params.setCartItems([])
    await params.onReload?.()
    params.setNotice(`${result.mensaje} Referencia: ${result.referenciaPago}`)
    params.navigate(BUYER_SCREEN.ORDERS)
  } catch (error) {
    console.error(error)
    params.setNotice('No se pudo confirmar el pedido. Verifica que la API y PostgreSQL esten encendidos.')
  } finally {
    params.setPlacingOrder(false)
  }
}
