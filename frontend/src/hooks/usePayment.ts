import { useState } from 'react'
import { crearPagoLocal } from '../services/api'
import type { GeolocationPosition } from './useGeolocation'
import type { ModoEntrega, ProductoMarketplace, RespuestaPagoLocal } from '../types/marketplace'

export interface CustomerData {
  nombre: string
  email: string
}

export function usePayment(
  productoSeleccionado: ProductoMarketplace | null,
  direccion: string,
  modoEntrega: ModoEntrega,
  posicion: GeolocationPosition | null,
  datosCliente: CustomerData,
) {
  const [resultadoPago, setResultadoPago] = useState<RespuestaPagoLocal | null>(null)
  const [pagando, setPagando] = useState(false)
  const [error, setError] = useState('')

  async function pagar() {
    if (!productoSeleccionado) {
      return
    }

    try {
      setPagando(true)
      setError('')
      const resultado = await crearPagoLocal({
        idProducto: productoSeleccionado.idProducto,
        nombreCliente: datosCliente.nombre,
        emailCliente: datosCliente.email,
        direccionCliente: direccion,
        modoEntrega,
        latitud: posicion?.latitud,
        longitud: posicion?.longitud,
      })

      setResultadoPago(resultado)
    } catch (requestError) {
      setError('No se pudo generar el pago local. Verifica que el backend este encendido.')
      console.error(requestError)
    } finally {
      setPagando(false)
    }
  }

  return {
    resultadoPago,
    pagando,
    error,
    pagar,
    setResultadoPago,
    setError,
  }
}
