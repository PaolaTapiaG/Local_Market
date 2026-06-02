import { useState, useCallback } from 'react'
import { comprarCarrito } from '../services/api'
import type { AuthUser, CrearPedidoCarritoCompradorResponse } from '../types/portal'
import type { 
  DeliveryMode, 
  PaymentOption 
} from '../types/marketplaceView'
import type { CartItem } from '../components/buyer/types'

interface UseCheckoutOptions {
  user?: AuthUser
  cartItems: CartItem[]
  metodosPago: { idMetodoPago: number; nombreMetodo: string }[]
  onClearCart: () => void
  onReload?: () => Promise<void>
  onNotice?: (message: string) => void
  onNavigate?: (screen: 'orders') => void
}

export function useCheckout(options: UseCheckoutOptions) {
  const { 
    user, 
    cartItems, 
    metodosPago, 
    onClearCart, 
    onReload, 
    onNotice, 
    onNavigate 
  } = options

  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>('DELIVERY')
  const [paymentOption, setPaymentOption] = useState<PaymentOption>('QR')
  const [isPlacingOrder, setIsPlacingOrder] = useState(false)
  const [paymentResult, setPaymentResult] = useState<CrearPedidoCarritoCompradorResponse | null>(null)

  const resolvePaymentMethodId = useCallback((): number => {
    const methodMap: Record<PaymentOption, string> = {
      QR: 'QR',
      EFECTIVO: 'EFECTIVO',
    }
    
    const method = metodosPago.find(
      (m) => m.nombreMetodo.includes(methodMap[paymentOption])
    )
    return method?.idMetodoPago ?? 1
  }, [metodosPago, paymentOption])

  const confirmOrder = useCallback(async () => {
    if (!user) {
      onNotice?.('Inicia sesión para confirmar el pedido.')
      return null
    }

    if (cartItems.length === 0) {
      onNotice?.('El carrito está vacío.')
      return null
    }

    setIsPlacingOrder(true)
    onNotice?.('')

    try {
      const paymentMethodId = resolvePaymentMethodId()
      const maxDistance = cartItems.reduce((max, item) => Math.max(max, item.distanciaKm), 0)
      const lastResult = await comprarCarrito({
        idUsuario: user.idUsuario,
        tipoEntrega: deliveryMode,
        distanciaKm: maxDistance,
        idMetodoPago: paymentMethodId,
        items: cartItems.map((item) => ({
          idProducto: item.producto.idProducto,
          cantidad: item.quantity,
        })),
      })

      setPaymentResult(lastResult)
      onClearCart()
      await onReload?.()
      onNotice?.('Pedido confirmado correctamente.')
      onNavigate?.('orders')
      return lastResult
    } catch (error) {
      console.error(error)
      onNotice?.('No se pudo confirmar el pedido.')
      return null
    } finally {
      setIsPlacingOrder(false)
    }
  }, [
    user, 
    cartItems, 
    deliveryMode, 
    resolvePaymentMethodId, 
    onClearCart, 
    onReload, 
    onNotice, 
    onNavigate
  ])

  return {
    deliveryMode,
    paymentOption,
    isPlacingOrder,
    paymentResult,
    setDeliveryMode,
    setPaymentOption,
    confirmOrder,
  }
}
