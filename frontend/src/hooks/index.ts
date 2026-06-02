// Exportaciones centralizadas de hooks

export { useAuth } from './useAuth'
export { useCart } from './useCart'
export { useFavorites } from './useFavorites'
export { useProductFilters } from './useProductFilters'
export { useBuyerNavigation } from './useBuyerNavigation'
export { useCheckout } from './useCheckout'
export { useNotice } from './useNotice'
export { usePortalData } from './usePortalData'
export { useRealtimeLocation, type LocationCoordinates } from './useRealtimeLocation'
export { useCategories } from './useCategories'
export { useGeolocation } from './useGeolocation'
export { useLocationThrottling } from './useLocationThrottling'
export { useMarketplace } from './useMarketplace'
export { usePayment } from './usePayment'
export { usePortalData as usePortalDataLegacy } from './usePortalData'
export { useProductSearch } from './useProductSearch'
export { useProductSelection } from './useProductSelection'

// Tipos
export type { 
  CartItem, 
  CartTotals, 
  BuyerProduct,
  BuyerScreen,
  DeliveryMode,
  PaymentOption,
  ProfileSection,
  NearbyStore,
  OrderBundle,
  BuyerFilters,
  BuyerState,
  BuyerActions,
} from '../types/marketplaceView'
