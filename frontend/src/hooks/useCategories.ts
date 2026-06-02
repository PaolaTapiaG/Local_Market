import { useEffect, useState } from 'react'
import { obtenerCategorias } from '../services/api'

export function useCategories() {
  const [categorias, setCategorias] = useState<string[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    void loadCategories()
  }, [])

  async function loadCategories() {
    try {
      const resultado = await obtenerCategorias()
      setCategorias(resultado)
    } catch (requestError) {
      setError('No se pudieron cargar las categorias. Verifica que la API este encendida.')
      console.error(requestError)
    }
  }

  return { categorias, error }
}
