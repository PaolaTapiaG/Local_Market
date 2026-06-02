import { useState, useCallback, useMemo } from 'react'
import type { BuyerProduct, CartItem, CartTotals } from '../types/marketplaceView'
import { CART_LIMITS, DELIVERY } from '../constants/marketplace'

interface UseCartOptions {
  onNotice?: (message: string) => void
  isAuthenticated?: boolean
}

export function useCart(options: UseCartOptions = {}) {
  const { onNotice, isAuthenticated = false } = options
  const [cartItems, setCartItems] = useState<CartItem[]>([])

  const addToCart = useCallback((item: BuyerProduct, quantity = 1, goToCart = false) => {
    if (!isAuthenticated) {
      onNotice?.('Debes iniciar sesión para agregar productos al carrito.')
      return false
    }
    // Prevent mixing products from different vendors in a single cart
    if (cartItems.length > 0) {
      const existingVendorId = cartItems[0].tienda.idTienda
      if (existingVendorId !== item.tienda.idTienda) {
        onNotice?.('No puedes agregar productos de diferentes vendedores al mismo carrito.')
        return false
      }
    }
    setCartItems((current) => {
      const existing = current.find(
        (cartItem) => cartItem.producto.idProducto === item.producto.idProducto
      )

      if (existing) {
        return current.map((cartItem) =>
          cartItem.producto.idProducto === item.producto.idProducto
            ? {
                ...cartItem,
                quantity: Math.min(
                  cartItem.quantity + quantity,
                  item.producto.stock,
                  CART_LIMITS.maxQuantity
                ),
              }
            : cartItem
        )
      }

      return [
        ...current,
        {
          ...item,
          quantity: Math.min(quantity, item.producto.stock, CART_LIMITS.maxQuantity),
          saved: false,
        },
      ]
    })

    onNotice?.(`${item.producto.nombreProducto} agregado al carrito.`)
    return goToCart
  }, [onNotice])

  const updateQuantity = useCallback((productId: number, nextQuantity: number) => {
    setCartItems((current) =>
      current.map((item) =>
        item.producto.idProducto === productId
          ? {
              ...item,
              quantity: Math.max(
                CART_LIMITS.minQuantity,
                Math.min(nextQuantity, item.producto.stock, CART_LIMITS.maxQuantity)
              ),
            }
          : item
      )
    )
  }, [])

  const removeFromCart = useCallback((productId: number) => {
    setCartItems((current) =>
      current.filter((item) => item.producto.idProducto !== productId)
    )
  }, [])

  const toggleSaved = useCallback((productId: number) => {
    setCartItems((current) =>
      current.map((item) =>
        item.producto.idProducto === productId ? { ...item, saved: !item.saved } : item
      )
    )
  }, [])

  const clearCart = useCallback(() => {
    setCartItems([])
  }, [])

  const cartCount = useMemo(
    () => cartItems.reduce((total, item) => total + item.quantity, 0),
    [cartItems]
  )

  const cartTotals = useMemo((): CartTotals => {
    const subtotal = cartItems.reduce(
      (sum, item) => sum + item.producto.precio * item.quantity,
      0
    )
    const delivery = cartItems.reduce(
      (sum, item) =>
        item.distanciaKm <= DELIVERY.maxKm ? sum + item.distanciaKm * 1.5 : sum,
      0
    )
    return { subtotal, delivery, total: subtotal + delivery }
  }, [cartItems])

  const savedItems = useMemo(
    () => cartItems.filter((item) => item.saved),
    [cartItems]
  )

  return {
    cartItems,
    cartCount,
    cartTotals,
    savedItems,
    addToCart,
    updateQuantity,
    removeFromCart,
    toggleSaved,
    clearCart,
  }
}
