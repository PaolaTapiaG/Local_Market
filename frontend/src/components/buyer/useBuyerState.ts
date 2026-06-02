import { useCallback, useEffect, useMemo, useState } from 'react'
import type { AuthUser, CrearPedidoCarritoCompradorResponse, PortalResumen } from '../../types/portal'
import { useRealtimeLocation } from '../../hooks/useRealtimeLocation'
import type { BuyerScreen, DeliveryMode, PaymentOption, ProfileSection, CartItem } from './types'
import { BUYER_SCREEN, DEFAULT_LOCATION, DELIVERY_MODE, PAYMENT_OPTION, PROFILE_SECTION, DISTANCE_CONFIG } from './constants'
import { useBuyerActions } from './useBuyerActions'
import { useBuyerDerivedState } from './useBuyerDerivedState'

export function useBuyerState(
  data: PortalResumen,
  user: AuthUser | undefined,
  onReload: (() => Promise<void>) | undefined,
  onLoginClick: (() => void) | undefined,
) {
  const [screen, setScreen] = useState<BuyerScreen>(BUYER_SCREEN.HOME)
  const [query, setQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('Todas')
  const [distanceKm, setDistanceKm] = useState<number>(DISTANCE_CONFIG.DEFAULT)
  const [minRating, setMinRating] = useState(0)
  const [deliveryOnly, setDeliveryOnly] = useState(false)
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false)
  const [selectedProductId, setSelectedProductId] = useState<number | null>(data.productos[0]?.idProducto ?? null)
  const [detailTab, setDetailTab] = useState('Descripcion')
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>(DELIVERY_MODE.DELIVERY)
  const [paymentOption, setPaymentOption] = useState<PaymentOption>(PAYMENT_OPTION.QR)
  const [paymentResult, setPaymentResult] = useState<CrearPedidoCarritoCompradorResponse | null>(null)
  const [placingOrder, setPlacingOrder] = useState(false)
  const [savingFavoriteId, setSavingFavoriteId] = useState<number | null>(null)
  const [localFavoriteIds, setLocalFavoriteIds] = useState<Set<number>>(new Set())
  const [removedFavoriteIds, setRemovedFavoriteIds] = useState<Set<number>>(new Set())
  const [profileSection, setProfileSection] = useState<ProfileSection>(PROFILE_SECTION.ORDERS)
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(data.pedidos[0]?.idPedido ?? null)
  const [notice, setNotice] = useState('')

  const navigate = useCallback((nextScreen: BuyerScreen) => {
    setScreen(nextScreen)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  useEffect(() => {
    setLocalFavoriteIds(new Set())
    setRemovedFavoriteIds(new Set())
    if (!user) {
      setShowFavoritesOnly(false)
    }
  }, [user?.idUsuario])

  const location = useRealtimeLocation(undefined, {
    minDistance: 3,
    minInterval: 1200,
    maxHistory: 60,
    followUser: true,
  })

  const buyerLocation = useMemo(
    () => ({
      latitud: location.position?.latitud ?? DEFAULT_LOCATION.latitud,
      longitud: location.position?.longitud ?? DEFAULT_LOCATION.longitud,
      precision: location.position?.precision,
      isFallback: !location.position,
    }),
    [location.position],
  )

  const derived = useBuyerDerivedState({
    data,
    user,
    buyerLocation,
    selectedProductId,
    selectedOrderId,
    cartItems,
    deliveryMode,
    query,
    selectedCategory,
    distanceKm,
    minRating,
    deliveryOnly,
    showFavoritesOnly,
    localFavoriteIds,
    removedFavoriteIds,
  })

  const actions = useBuyerActions({
    data,
    user,
    cartItems,
    deliveryMode,
    paymentOption,
    favoriteIds: derived.favoriteIds,
    navigate,
    onLoginClick,
    onReload,
    setCartItems,
    setDetailTab,
    setDistanceKm,
    setDeliveryOnly,
    setLocalFavoriteIds,
    setMinRating,
    setNotice,
    setPaymentResult,
    setPlacingOrder,
    setProfileSection,
    setRemovedFavoriteIds,
    setSavingFavoriteId,
    setSelectedCategory,
    setSelectedOrderId,
    setSelectedProductId,
    setShowFavoritesOnly,
  })

  return {
    screen,
    query,
    selectedCategory,
    distanceKm,
    minRating,
    deliveryOnly,
    showFavoritesOnly,
    selectedProductId,
    detailTab,
    cartItems,
    deliveryMode,
    paymentOption,
    paymentResult,
    placingOrder,
    savingFavoriteId,
    profileSection,
    selectedOrderId,
    notice,
    buyerLocation,
    locationStatus: {
      isSupported: location.isSupported,
      isLoading: location.isLoading,
      isTracking: location.isTracking,
      errorMessage: location.error?.message,
      onRetry: location.retry,
    },
    ...derived,
    setQuery,
    setSelectedCategory,
    setDistanceKm,
    setMinRating,
    setDeliveryOnly,
    setShowFavoritesOnly,
    setDetailTab,
    setDeliveryMode,
    setPaymentOption,
    setSelectedOrderId,
    setProfileSection,
    setNotice,
    navigate,
    ...actions,
  }
}
