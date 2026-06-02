import { startTransition, useDeferredValue, useEffect, useState } from 'react'
import {
  buscarProductosCercanos,
  buscarProductosCercanosPorUbicacion,
} from '../services/api'
import type { ProductoMarketplace } from '../types/marketplace'
import type { GeolocationPosition } from './useGeolocation'
import { useCategories } from './useCategories'
import { useLocationThrottling } from './useLocationThrottling'

const DEFAULT_ADDRESS = 'Plaza Luis de Fuentes, Tarija, Bolivia'
const CURRENT_LOCATION_LABEL = 'Ubicacion actual en tiempo real'

export function useProductSearch() {
  const [direccion, setDireccion] = useState(DEFAULT_ADDRESS)
  const [categoria, setCategoria] = useState('')
  const [productos, setProductos] = useState<ProductoMarketplace[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [posicion, setPosicion] = useState<GeolocationPosition | null>(null)

  const { categorias, error: categoriesError } = useCategories()
  const { shouldUpdateProducts, updateLastQueryLocation } = useLocationThrottling()
  const categoriaDiferida = useDeferredValue(categoria)

  // Combine errors from categories and search
  useEffect(() => {
    if (categoriesError) {
      setError(categoriesError)
    }
  }, [categoriesError])

  // Initial load
  useEffect(() => {
    void searchProducts(DEFAULT_ADDRESS, '')
  }, [])

  async function searchProducts(
    address: string,
    category: string,
    location: GeolocationPosition | null = posicion,
  ) {
    try {
      setError('')
      setCargando(true)

      const resultado = location
        ? await buscarProductosCercanosPorUbicacion({
            direccion: address,
            categoria: category,
            latitud: location.latitud,
            longitud: location.longitud,
          })
        : await buscarProductosCercanos({
            direccion: address,
            categoria: category,
          })

      startTransition(() => {
        setProductos(resultado.productos)
      })
    } catch (requestError) {
      setError('No se pudo conectar con el backend. Abre tambien la API en http://localhost:5169.')
      console.error(requestError)
    } finally {
      setCargando(false)
    }
  }

  async function buscar() {
    await searchProducts(direccion, categoriaDiferida)
  }

  function actualizarUbicacion(ubicacion: GeolocationPosition) {
    setPosicion(ubicacion)
    setDireccion(CURRENT_LOCATION_LABEL)

    if (!shouldUpdateProducts(ubicacion)) {
      return
    }

    updateLastQueryLocation(ubicacion)
    void searchProducts(CURRENT_LOCATION_LABEL, categoriaDiferida, ubicacion)
  }

  return {
    direccion,
    categoria,
    categorias,
    productos,
    cargando,
    error,
    posicion,
    setDireccion,
    setCategoria,
    buscar,
    actualizarUbicacion,
    setError,
  }
}
