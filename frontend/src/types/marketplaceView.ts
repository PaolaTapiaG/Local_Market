// Tipos extraídos de BuyerMarketplaceView para eliminar duplicación

import type {
  AuthUser,
  Pedido,
  PedidoDetalle,
  PedidoTienda,
  ProductoPg,
  Tienda,
} from './portal'

// Importar desde './portal' cuando sea necesario

export type BuyerScreen = 'home' | 'catalog' | 'detail' | 'cart' | 'checkout' | 'orders'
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

export interface OrderBundle {
  order: Pedido
  storeOrders: PedidoTienda[]
  details: PedidoDetalle[]
}

export interface CartTotals {
  subtotal: number
  delivery: number
  total: number
}

export interface BuyerFilters {
  query: string
  selectedCategory: string
  distanceKm: number
  minRating: number
  deliveryOnly: boolean
  showFavoritesOnly: boolean
}

export interface BuyerState {
  screen: BuyerScreen
  selectedProductId: number | null
  selectedOrderId: number | null
  quantity: number
  detailTab: string
  deliveryMode: DeliveryMode
  paymentOption: PaymentOption
  profileSection: ProfileSection
  notice: string
}

export interface BuyerActions {
  navigate: (screen: BuyerScreen) => void
  openProduct: (productId: number) => void
  openAccount: (section: ProfileSection) => void
  addToCart: (item: BuyerProduct, quantity?: number, goToCart?: boolean) => void
  updateCartQuantity: (productId: number, quantity: number) => void
  removeFromCart: (productId: number) => void
  toggleSavedCartItem: (productId: number) => void
  toggleFavorite: (item: BuyerProduct) => void
  confirmOrder: () => Promise<void>
  setNotice: (message: string) => void
  clearNotice: () => void
}

export interface BuyerMarketplaceViewProps {
  data: {
    productos: ProductoPg[]
    tiendas: Tienda[]
    pedidos: Pedido[]
    favoritos: { idUsuario: number; idProducto: number }[]
  }
  user?: AuthUser
  backendUnavailable: boolean
  onReload?: () => Promise<void>
  onLoginClick?: () => void
  onLogout?: () => void
}
