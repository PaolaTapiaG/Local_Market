import type {
  AuthUser,
  Pedido,
  PedidoDetalle,
  PedidoTienda,
  PortalResumen,
  ProductoPg,
  Tienda,
} from '../../types/portal'

export type BuyerScreen = 'home' | 'catalog' | 'detail' | 'cart' | 'checkout' | 'orders' | 'profile' | 'messages'
export type DeliveryMode = 'DELIVERY' | 'RECOJO_EN_TIENDA'
export type PaymentOption = 'QR' | 'EFECTIVO'
export type ProfileSection = 'profile' | 'orders' | 'favorites' | 'addresses'

export interface BuyerProduct {
  producto: ProductoPg
  tienda: Tienda
  categoria: string
  imagen: string
  distanciaKm: number
  rating: number
  reviews: number
}

export interface CartItem extends BuyerProduct {
  quantity: number
  saved: boolean
}

export interface NearbyStore {
  idTienda: number
  nombreTienda: string
  categoria: string
  distanciaKm: number
  imagen: string
  rating: number
}

export interface BuyerLocation {
  latitud: number
  longitud: number
  precision?: number
  isFallback: boolean
}

export interface BuyerLocationStatus {
  isSupported: boolean
  isLoading: boolean
  isTracking: boolean
  errorMessage?: string
  onRetry: () => void
}

export interface OrderBundle {
  order: Pedido
  storeOrders: PedidoTienda[]
  details: PedidoDetalle[]
}

export interface BuyerMarketplaceViewProps {
  data: PortalResumen
  user?: AuthUser
  backendUnavailable: boolean
  onReload?: () => Promise<void>
  onLoginClick?: () => void
  onLogout?: () => void
}

export interface CartTotals {
  subtotal: number
  shipping: number
  discount: number
  total: number
}

export interface CartGroup {
  store: Tienda
  items: CartItem[]
}
