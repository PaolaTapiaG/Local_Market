import { useEffect, useState, useRef } from 'react'
import { obtenerResumenPortal } from '../services/api'
import type { PortalResumen } from '../types/portal'

export function usePortalData(pollingInterval: number = 45000) {
  const [data, setData] = useState<PortalResumen | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [backendUnavailable, setBackendUnavailable] = useState(false)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  async function reload() {
    setLoading(true)
    setError(null)
    setBackendUnavailable(false)
    try {
      const response = await obtenerResumenPortal()
      setData(response)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al cargar datos'
      console.error(err)
      setError(errorMessage)
      // No usar fallback local: si PostgreSQL no responde, la pantalla queda vacia y muestra el error.
      setData(null)
      setBackendUnavailable(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // Cargar datos al montar el componente
    void reload()

    // Establecer polling automático para actualizar productos
    intervalRef.current = setInterval(() => {
      void reload()
    }, pollingInterval)

    // Limpiar intervalo al desmontar
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [pollingInterval])

  return { data, loading, error, reload, backendUnavailable }
}
