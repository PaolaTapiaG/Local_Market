import { useRef } from 'react'
import type { GeolocationPosition } from './useGeolocation'

const MIN_LOCATION_CHANGE = 0.0003

export function useLocationThrottling() {
  const lastQueryLocationRef = useRef<GeolocationPosition | null>(null)

  function shouldUpdateProducts(newLocation: GeolocationPosition): boolean {
    const lastLocation = lastQueryLocationRef.current

    if (!lastLocation) {
      return true
    }

    const latDiff = Math.abs(newLocation.latitud - lastLocation.latitud)
    const lngDiff = Math.abs(newLocation.longitud - lastLocation.longitud)

    return latDiff > MIN_LOCATION_CHANGE || lngDiff > MIN_LOCATION_CHANGE
  }

  function updateLastQueryLocation(location: GeolocationPosition) {
    lastQueryLocationRef.current = location
  }

  return { shouldUpdateProducts, updateLastQueryLocation }
}
