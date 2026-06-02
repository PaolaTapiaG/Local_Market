// Constantes del marketplace - elimina magic numbers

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

export type CategoryOption = (typeof CATEGORY_OPTIONS)[number]

export const DEFAULT_FILTERS = {
  distanceKm: 25,
  minRating: 0,
  deliveryOnly: false,
  showFavoritesOnly: false,
} as const

export const CART_LIMITS = {
  minQuantity: 1,
  maxQuantity: 99,
} as const

export const DELIVERY = {
  maxKm: 12,
  defaultMode: 'DELIVERY' as const,
} as const

export const PAGINATION = {
  defaultPageSize: 12,
  nearbyStoresLimit: 5,
} as const

export const ANIMATION = {
  toastDuration: 3000,
  scrollBehavior: 'smooth' as const,
} as const

export const STORAGE_KEYS = {
  cart: 'marketplace_cart',
  favorites: 'marketplace_favorites',
} as const
