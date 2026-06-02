import { fireEvent, render, screen } from '@testing-library/react'
import type { ProductoMarketplace } from '../types/marketplace'
import { PanelProductosCercanos } from './NearbyProductsPanel'

const productos: ProductoMarketplace[] = [
  {
    idProducto: 'producto-1',
    nombreProducto: 'Juego de tazas de ceramica',
    categoria: 'Ceramica',
    nombreArtesano: 'Ceramica Valle de la Luna',
    descripcion: 'Set de cuatro tazas pintadas a mano.',
    precio: 95,
    moneda: 'BOB',
    admiteEntregaLocal: true,
    latitud: -21.531,
    longitud: -64.731,
    distanciaKm: 2.4,
    costoEntregaEstimado: 9.45,
    ventanaEntrega: 'Entrega local el mismo dia',
    imagenUrl: '/productos/tazas-ceramica.svg',
    etiquetas: ['Ceramica', 'Pintada a mano'],
  },
]

test('renderiza productos cercanos y permite seleccionar un producto', async () => {
  const onSeleccionar = vi.fn()

  render(
    <PanelProductosCercanos
      productos={productos}
      cargando={false}
      idProductoSeleccionado={null}
      onSeleccionar={onSeleccionar}
    />,
  )

  fireEvent.click(screen.getByText('Juego de tazas de ceramica'))

  expect(screen.getByText('1 disponibles')).toBeInTheDocument()
  expect(screen.getByText('95')).toBeInTheDocument()
  expect(onSeleccionar).toHaveBeenCalledWith(productos[0])
})

test('usa imagen de respaldo si la imagen del producto falla', () => {
  render(
    <PanelProductosCercanos
      productos={productos}
      cargando={false}
      idProductoSeleccionado="producto-1"
      onSeleccionar={() => undefined}
    />,
  )

  const image = screen.getByRole('img', { name: 'Juego de tazas de ceramica' })
  fireEvent.error(image)

  expect(image).toHaveAttribute('src', '/productos/sin-imagen.svg')
})
