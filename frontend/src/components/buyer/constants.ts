// Constantes para el marketplace de comprador

export const DEFAULT_LOCATION = {
  latitud: -21.5355,
  longitud: -64.7296,
} as const

export const CATEGORY_OPTIONS = [
  'Todas',
  'Artesanias',
  'Textiles',
  'Ceramica',
  'Joyeria',
  'Alimentos',
  'Decoracion',
] as const

export const DELIVERY_MODE = {
  DELIVERY: 'DELIVERY',
  RECOJO_EN_TIENDA: 'RECOJO_EN_TIENDA',
} as const

export const PAYMENT_OPTION = {
  QR: 'QR',
  EFECTIVO: 'EFECTIVO',
} as const

export const BUYER_SCREEN = {
  HOME: 'home',
  CATALOG: 'catalog',
  DETAIL: 'detail',
  CART: 'cart',
  CHECKOUT: 'checkout',
  ORDERS: 'orders',
  PROFILE: 'profile',
  MESSAGES: 'messages',
} as const

export const PROFILE_SECTION = {
  PROFILE: 'profile',
  ORDERS: 'orders',
  FAVORITES: 'favorites',
  ADDRESSES: 'addresses',
} as const

export const PRODUCT_TABS = ['Descripcion', 'Materiales', 'Envio', 'Resenas'] as const

export const RATING_OPTIONS = [4.5, 4, 3, 2] as const

export const DISTANCE_CONFIG = {
  MIN: 1,
  MAX: 50,
  DEFAULT: 25,
  DELIVERY_LIMIT_KM: 12,
} as const

export const CART_CONFIG = {
  MAX_ITEMS_DISPLAY: 12,
  DELIVERY_FEE: 15,
} as const

export const ORDER_STATUS = {
  PENDIENTE: 'PENDIENTE',
  ENVIADO: 'ENVIADO',
  ENTREGADO: 'ENTREGADO',
  CANCELADO: 'CANCELADO',
} as const

// Colores del tema
export const THEME = {
  primary: '#c7471c',
  primaryHover: '#9d3415',
  secondary: '#315a2e',
  background: '#fffaf1',
  cardBg: '#fffdf9',
  border: '#ead2bf',
  textPrimary: '#2b160e',
  textSecondary: '#725848',
  accent: '#4a2414',
} as const
