import type { CrearProductoVendedorRequest } from '../types/portal'

const allowedCategoryKeywords = [
  'alimento local',
  'alimentos locales',
  'artesania',
  'artesanias',
  'ceramica',
  'cuero',
  'decoracion',
  'gastronomia local',
  'joyeria artesanal',
  'madera',
  'miel',
  'producto local',
  'productos locales',
  'tejido',
  'tejidos',
  'textil',
  'textiles',
]

const artisanContentKeywords = [
  'abeja',
  'andino',
  'arcilla',
  'artesanal',
  'barro',
  'bordado',
  'ceramica',
  'decorado',
  'hecho a mano',
  'miel',
  'tejido',
  'tradicional',
]

const prohibitedTerms = [
  'arma',
  'armas',
  'cocaina',
  'contrabando',
  'droga',
  'drogas',
  'explosivo',
  'falsificado',
  'ilegal',
  'marihuana',
  'medicamento controlado',
  'municion',
  'municiones',
  'pirateria',
  'pornografia',
  'tabaco',
]

export function validateSellerProductPublication(payload: CrearProductoVendedorRequest) {
  const normalizedCategory = normalizeText(payload.categoria ?? '')
  const normalizedContent = normalizeText([
    payload.nombreProducto,
    payload.descripcion,
    payload.categoria,
  ].filter(Boolean).join(' '))

  if (!payload.nombreProducto.trim()) {
    throw new Error('Ingresa el nombre del producto antes de publicarlo.')
  }

  if (payload.precio <= 0) {
    throw new Error('El precio debe ser mayor a Bs 0.')
  }

  if (payload.stock < 0) {
    throw new Error('El stock no puede ser negativo.')
  }

  const hasAllowedCategory = allowedCategoryKeywords.some((keyword) => normalizedCategory.includes(keyword))
  const hasArtisanSignal = artisanContentKeywords.some((keyword) => normalizedContent.includes(keyword))

  if (!hasAllowedCategory && !hasArtisanSignal) {
    throw new Error('Solo se permiten artesanías, alimentos locales o productos regionales relacionados con Mercado Local.')
  }

  const blockedTerm = prohibitedTerms.find((term) => normalizedContent.includes(term))
  if (blockedTerm) {
    throw new Error(`No se puede publicar este producto porque contiene un término no permitido: ${blockedTerm}.`)
  }

  if (payload.latitud !== undefined && (payload.latitud < -90 || payload.latitud > 90)) {
    throw new Error('La latitud de la tienda debe estar entre -90 y 90.')
  }

  if (payload.longitud !== undefined && (payload.longitud < -180 || payload.longitud > 180)) {
    throw new Error('La longitud de la tienda debe estar entre -180 y 180.')
  }
}

function normalizeText(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
}
