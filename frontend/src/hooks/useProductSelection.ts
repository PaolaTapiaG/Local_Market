import { useState } from 'react'
import type { ModoEntrega, ProductoMarketplace } from '../types/marketplace'

export function useProductSelection(productos: ProductoMarketplace[]) {
  const [productoSeleccionado, setProductoSeleccionado] = useState<ProductoMarketplace | null>(
    productos[0] ?? null,
  )
  const [modoEntrega, setModoEntrega] = useState<ModoEntrega>('entrega')

  function seleccionarProducto(producto: ProductoMarketplace) {
    setProductoSeleccionado(producto)
  }

  function cambiarModoEntrega(modo: ModoEntrega) {
    setModoEntrega(modo)
  }

  return {
    productoSeleccionado,
    modoEntrega,
    seleccionarProducto,
    setProductoSeleccionado,
    cambiarModoEntrega,
    setModoEntrega,
  }
}
