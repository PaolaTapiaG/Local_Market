import { useEffect, useRef, useState, useCallback } from 'react'

export type GeolocationPosition = {
  latitud: number
  longitud: number
  precision?: number
}

type GeolocationError = {
  message: string
  code?: number
}

export function useGeolocation(
  onPositionChange?: (position: GeolocationPosition) => void,
  options?: PositionOptions,
) {
  const [position, setPosition] = useState<GeolocationPosition | null>(null)
  const [error, setError] = useState<GeolocationError | null>(null)
  const [isSupported, setIsSupported] = useState(true)
  const [isLoading, setIsLoading] = useState(true)
  const onPositionChangeRef = useRef(onPositionChange)
  const watchIdRef = useRef<number | null>(null)

  useEffect(() => {
    onPositionChangeRef.current = onPositionChange
  }, [onPositionChange])

  const startWatching = useCallback(() => {
    if (!navigator.geolocation) {
      setIsSupported(false)
      setError({ message: 'Tu navegador no soporta geolocalizacion.' })
      setIsLoading(false)
      return
    }

    // Obtener posición inicial primero
    navigator.geolocation.getCurrentPosition(
      (geoPosition) => {
        const newPosition: GeolocationPosition = {
          latitud: geoPosition.coords.latitude,
          longitud: geoPosition.coords.longitude,
          precision: geoPosition.coords.accuracy,
        }
        setPosition(newPosition)
        setError(null)
        setIsLoading(false)
        onPositionChangeRef.current?.(newPosition)
      },
      (geoError) => {
        let message = 'No se pudo obtener la ubicacion.'
        switch (geoError.code) {
          case geoError.PERMISSION_DENIED:
            message = 'Permiso de geolocalizacion denegado. Por favor, permite el acceso a tu ubicacion en la configuracion del navegador.'
            break
          case geoError.POSITION_UNAVAILABLE:
            message = 'La informacion de ubicacion no esta disponible.'
            break
          case geoError.TIMEOUT:
            message = 'Se agoto el tiempo para obtener la ubicacion.'
            break
        }
        setError({ message, code: geoError.code })
        setIsLoading(false)
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 10000,
        ...options,
      }
    )

    // Iniciar watch para actualizaciones en tiempo real
    watchIdRef.current = navigator.geolocation.watchPosition(
      (geoPosition) => {
        const newPosition: GeolocationPosition = {
          latitud: geoPosition.coords.latitude,
          longitud: geoPosition.coords.longitude,
          precision: geoPosition.coords.accuracy,
        }
        setPosition(newPosition)
        setError(null)
        onPositionChangeRef.current?.(newPosition)
      },
      (geoError) => {
        console.warn('Error en watchPosition:', geoError)
      },
      {
        enableHighAccuracy: true,
        maximumAge: 10000,
        timeout: 10000,
        ...options,
      },
    )
  }, [options])

  useEffect(() => {
    startWatching()

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current)
      }
    }
  }, [startWatching])

  const retry = useCallback(() => {
    setError(null)
    setIsLoading(true)
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current)
    }
    startWatching()
  }, [startWatching])

  return {
    position,
    error,
    isSupported,
    isLoading,
    retry,
  }
}
