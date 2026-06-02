import { useEffect } from 'react'
import { useProductSearch } from './useProductSearch'
import { useProductSelection } from './useProductSelection'
import { usePayment, type CustomerData } from './usePayment'
import type { GeolocationPosition } from './useGeolocation'

export interface MarketplaceOptions {
  customerData: CustomerData
}

export function useMarketplace(options: MarketplaceOptions) {
  const {
    direccion,
    categoria,
    categorias,
    productos,
    cargando,
    error: errorBusqueda,
    posicion,
    setDireccion,
    setCategoria,
    buscar,
    actualizarUbicacion,
  } = useProductSearch()

  const {
    productoSeleccionado,
    modoEntrega,
    seleccionarProducto,
    setProductoSeleccionado,
    cambiarModoEntrega,
  } = useProductSelection(productos)

  const {
    resultadoPago,
    pagando,
    error: errorPago,
    pagar,
  } = usePayment(productoSeleccionado, direccion, modoEntrega, posicion, options.customerData)

  // Sincronizar el primer producto cuando cambia la lista
  useEffect(() => {
    if (productos.length > 0 && !productoSeleccionado) {
      setProductoSeleccionado(productos[0])
    }
  }, [productos, productoSeleccionado, setProductoSeleccionado])

  // Combinar errores
  const error = errorBusqueda || errorPago

  function registrarUbicacionTiempoReal(ubicacion: GeolocationPosition) {
    actualizarUbicacion(ubicacion)
  }

  async function pagarProductoSeleccionado() {
    await pagar()
  }

  return {
    direccion,
    categoria,
    categorias,
    productos,
    productoSeleccionado,
    resultadoPago,
    modoEntrega,
    cargando,
    pagando,
    error,
    setDireccion,
    setCategoria,
    setProductoSeleccionado: seleccionarProducto,
    setModoEntrega: cambiarModoEntrega,
    buscar,
    registrarUbicacionTiempoReal,
    pagarProductoSeleccionado,
  }
}
