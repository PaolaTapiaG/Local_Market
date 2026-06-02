import { useEffect, useRef, useState, useCallback } from 'react'

export type LocationCoordinates = {
  latitud: number
  longitud: number
  precision?: number
  altitud?: number | null
  velocidad?: number | null
  direccion?: number | null
  timestamp: number
}

export type LocationHistoryPoint = LocationCoordinates & {
  id: string
}

type GeolocationError = {
  message: string
  code?: number
}

export interface UseRealtimeLocationOptions {
  /** Distancia mínima en metros para actualizar posición */
  minDistance?: number
  /** Intervalo mínimo en ms entre actualizaciones */
  minInterval?: number
  /** Máximo número de puntos en el historial */
  maxHistory?: number
  /** Habilitar seguimiento automático de la posición */
  followUser?: boolean
  /** Opciones del navegador geolocation */
  positionOptions?: PositionOptions
}

const DEFAULT_POSITION_OPTIONS: PositionOptions = {
  enableHighAccuracy: true,
  maximumAge: 5000,
  timeout: 10000,
}

export function useRealtimeLocation(
  onPositionChange?: (position: LocationCoordinates) => void,
  options: UseRealtimeLocationOptions = {}
) {
  const {
    minDistance = 5,
    minInterval = 1000,
    maxHistory = 100,
    followUser = true,
    positionOptions = DEFAULT_POSITION_OPTIONS,
  } = options

  const [position, setPosition] = useState<LocationCoordinates | null>(null)
  const [error, setError] = useState<GeolocationError | null>(null)
  const [isSupported, setIsSupported] = useState(true)
  const [isLoading, setIsLoading] = useState(true)
  const [isTracking, setIsTracking] = useState(false)
  const [history, setHistory] = useState<LocationHistoryPoint[]>([])
  const [totalDistance, setTotalDistance] = useState(0)

  const watchIdRef = useRef<number | null>(null)
  const lastUpdateRef = useRef<number>(0)
  const lastPositionRef = useRef<LocationCoordinates | null>(null)
  const onPositionChangeRef = useRef(onPositionChange)

  useEffect(() => {
    onPositionChangeRef.current = onPositionChange
  }, [onPositionChange])

  const calculateDistance = useCallback((lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371e3 // Radio de la Tierra en metros
    const φ1 = (lat1 * Math.PI) / 180
    const φ2 = (lat2 * Math.PI) / 180
    const Δφ = ((lat2 - lat1) * Math.PI) / 180
    const Δλ = ((lon2 - lon1) * Math.PI) / 180

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

    return R * c
  }, [])

  const shouldUpdate = useCallback((newPosition: LocationCoordinates): boolean => {
    const now = Date.now()
    const timeSinceLastUpdate = now - lastUpdateRef.current

    if (timeSinceLastUpdate < minInterval) {
      return false
    }

    if (!lastPositionRef.current) {
      return true
    }

    const distance = calculateDistance(
      lastPositionRef.current.latitud,
      lastPositionRef.current.longitud,
      newPosition.latitud,
      newPosition.longitud
    )

    return distance >= minDistance
  }, [minDistance, minInterval, calculateDistance])

  const addToHistory = useCallback((coords: LocationCoordinates) => {
    const newPoint: LocationHistoryPoint = {
      ...coords,
      id: `${coords.timestamp}-${Math.random().toString(36).substr(2, 9)}`,
    }

    setHistory(prev => {
      const newHistory = [...prev, newPoint]
      if (newHistory.length > maxHistory) {
        return newHistory.slice(-maxHistory)
      }
      return newHistory
    })

    if (lastPositionRef.current) {
      const distance = calculateDistance(
        lastPositionRef.current.latitud,
        lastPositionRef.current.longitud,
        coords.latitud,
        coords.longitud
      )
      setTotalDistance(prev => prev + distance)
    }

    lastPositionRef.current = coords
    lastUpdateRef.current = Date.now()
  }, [maxHistory, calculateDistance])

  const processPosition = useCallback((geoPosition: GeolocationPosition) => {
    const newPosition: LocationCoordinates = {
      latitud: geoPosition.coords.latitude,
      longitud: geoPosition.coords.longitude,
      precision: geoPosition.coords.accuracy,
      altitud: geoPosition.coords.altitude,
      velocidad: geoPosition.coords.speed,
      direccion: geoPosition.coords.heading,
      timestamp: geoPosition.timestamp,
    }

    if (shouldUpdate(newPosition)) {
      setPosition(newPosition)
      setError(null)
      addToHistory(newPosition)
      onPositionChangeRef.current?.(newPosition)
    }
  }, [shouldUpdate, addToHistory])

  const startTracking = useCallback(() => {
    if (!navigator.geolocation) {
      setIsSupported(false)
      setError({ message: 'Tu navegador no soporta geolocalización.' })
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setIsTracking(true)

    // Obtener posición inicial
    navigator.geolocation.getCurrentPosition(
      (geoPosition) => {
        processPosition(geoPosition)
        setIsLoading(false)
      },
      (geoError) => {
        let message = 'No se pudo obtener la ubicación.'
        switch (geoError.code) {
          case geoError.PERMISSION_DENIED:
            message = 'Permiso de geolocalización denegado. Por favor, permite el acceso a tu ubicación.'
            break
          case geoError.POSITION_UNAVAILABLE:
            message = 'La información de ubicación no está disponible.'
            break
          case geoError.TIMEOUT:
            message = 'Se agotó el tiempo para obtener la ubicación.'
            break
        }
        setError({ message, code: geoError.code })
        setIsLoading(false)
        setIsTracking(false)
      },
      positionOptions
    )

    // Iniciar seguimiento en tiempo real
    watchIdRef.current = navigator.geolocation.watchPosition(
      processPosition,
      (geoError) => {
        console.warn('Error en watchPosition:', geoError)
      },
      positionOptions
    )
  }, [positionOptions, processPosition])

  const stopTracking = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current)
      watchIdRef.current = null
    }
    setIsTracking(false)
  }, [])

  const clearHistory = useCallback(() => {
    setHistory([])
    setTotalDistance(0)
    lastPositionRef.current = null
  }, [])

  const retry = useCallback(() => {
    setError(null)
    setIsLoading(true)
    stopTracking()
    startTracking()
  }, [startTracking, stopTracking])

  useEffect(() => {
    if (followUser) {
      startTracking()
    }

    return () => {
      stopTracking()
    }
  }, [followUser, startTracking, stopTracking])

  return {
    position,
    error,
    isSupported,
    isLoading,
    isTracking,
    history,
    totalDistance,
    startTracking,
    stopTracking,
    retry,
    clearHistory,
  }
}
