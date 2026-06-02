import { useState, useMemo, useCallback } from 'react'
import type { BuyerProduct, BuyerFilters } from '../types/marketplaceView'
import { DEFAULT_FILTERS, CATEGORY_OPTIONS } from '../constants/marketplace'

function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

function matchesSearch(item: BuyerProduct, query: string): boolean {
  if (!query) return true
  const normalizedQuery = normalize(query)
  return (
    normalize(item.producto.nombreProducto).includes(normalizedQuery) ||
    normalize(item.tienda.nombreTienda).includes(normalizedQuery) ||
    normalize(item.categoria).includes(normalizedQuery)
  )
}

interface UseProductFiltersOptions {
  products: BuyerProduct[]
  favoriteIds: Set<number>
}

export function useProductFilters(options: UseProductFiltersOptions) {
  const { products, favoriteIds } = options

  const [filters, setFilters] = useState<BuyerFilters>({
    query: '',
    selectedCategory: CATEGORY_OPTIONS[0],
    distanceKm: DEFAULT_FILTERS.distanceKm,
    minRating: DEFAULT_FILTERS.minRating,
    deliveryOnly: DEFAULT_FILTERS.deliveryOnly,
    showFavoritesOnly: DEFAULT_FILTERS.showFavoritesOnly,
  })

  const setQuery = useCallback((query: string) => {
    setFilters((prev) => ({ ...prev, query }))
  }, [])

  const setSelectedCategory = useCallback((category: string) => {
    setFilters((prev) => ({ ...prev, selectedCategory: category }))
  }, [])

  const setDistanceKm = useCallback((distance: number) => {
    setFilters((prev) => ({ ...prev, distanceKm: distance }))
  }, [])

  const setMinRating = useCallback((rating: number) => {
    setFilters((prev) => ({ ...prev, minRating: rating }))
  }, [])

  const setDeliveryOnly = useCallback((value: boolean) => {
    setFilters((prev) => ({ ...prev, deliveryOnly: value }))
  }, [])

  const setShowFavoritesOnly = useCallback((value: boolean) => {
    setFilters((prev) => ({ ...prev, showFavoritesOnly: value }))
  }, [])

  const resetFilters = useCallback(() => {
    setFilters({
      query: '',
      selectedCategory: CATEGORY_OPTIONS[0],
      distanceKm: DEFAULT_FILTERS.distanceKm,
      minRating: DEFAULT_FILTERS.minRating,
      deliveryOnly: DEFAULT_FILTERS.deliveryOnly,
      showFavoritesOnly: DEFAULT_FILTERS.showFavoritesOnly,
    })
  }, [])

  const filteredProducts = useMemo(() => {
    return products
      .filter((item) => item.producto.estado === 'DISPONIBLE')
      .filter((item) =>
        filters.selectedCategory === CATEGORY_OPTIONS[0] ||
        normalize(item.categoria).includes(normalize(filters.selectedCategory))
      )
      .filter((item) => matchesSearch(item, filters.query))
      .filter((item) => item.distanciaKm <= filters.distanceKm)
      .filter((item) => item.rating >= filters.minRating)
      .filter((item) => !filters.deliveryOnly || item.distanciaKm <= 12)
      .filter((item) => !filters.showFavoritesOnly || favoriteIds.has(item.producto.idProducto))
      .sort((a, b) => a.distanciaKm - b.distanciaKm)
  }, [products, filters, favoriteIds])

  const activeFiltersCount = useMemo(() => {
    let count = 0
    if (filters.query) count++
    if (filters.selectedCategory !== CATEGORY_OPTIONS[0]) count++
    if (filters.distanceKm !== DEFAULT_FILTERS.distanceKm) count++
    if (filters.minRating > 0) count++
    if (filters.deliveryOnly) count++
    if (filters.showFavoritesOnly) count++
    return count
  }, [filters])

  return {
    filters,
    filteredProducts,
    activeFiltersCount,
    setQuery,
    setSelectedCategory,
    setDistanceKm,
    setMinRating,
    setDeliveryOnly,
    setShowFavoritesOnly,
    resetFilters,
  }
}
