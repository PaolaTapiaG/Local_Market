import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ModoEntrega, ProductoMarketplace, RespuestaPagoLocal } from '../types/marketplace'
import { CheckoutSummaryCard } from './CheckoutSummaryCard'

const productoFixture: ProductoMarketplace = {
  idProducto: 'producto-1',
  nombreProducto: 'Manta andina tejida a mano',
  categoria: 'Textiles',
  nombreArtesano: 'Tejidos Illimani',
  descripcion: 'Manta artesanal de alpaca.',
  precio: 180,
  moneda: 'BOB',
  admiteEntregaLocal: true,
  latitud: -21.5355,
  longitud: -64.7296,
  distanciaKm: 3,
  costoEntregaEstimado: 10.5,
  ventanaEntrega: 'Entrega local el mismo dia',
  imagenUrl: '/productos/manta-andina.svg',
  etiquetas: ['Textiles', 'Alpaca'],
}

function renderResumenConModoInicial(modoInicial: ModoEntrega = 'entrega') {
  function Wrapper() {
    const [modoEntrega, setModoEntrega] = useState<ModoEntrega>(modoInicial)

    return (
      <CheckoutSummaryCard
        direccion="Ubicacion actual en tiempo real"
        productoSeleccionado={productoFixture}
        resultadoPago={null}
        modoEntrega={modoEntrega}
        onCambiarModoEntrega={setModoEntrega}
        onPagar={() => undefined}
        pagando={false}
      />
    )
  }

  return render(<Wrapper />)
}

test('calcula el total con entrega segun distancia', () => {
  renderResumenConModoInicial('entrega')

  expect(screen.getByText('Manta andina tejida a mano')).toBeInTheDocument()
  expect(screen.getAllByText('10,50 BOB').length).toBeGreaterThan(0)
  expect(screen.getByText('190,50')).toBeInTheDocument()
  expect(screen.getByText('Entrega calculada por distancia')).toBeInTheDocument()
})

test('cambia a recojo y no cobra costo de entrega', async () => {
  renderResumenConModoInicial('entrega')

  await userEvent.click(screen.getByRole('button', { name: /Recojo/i }))

  expect(screen.getAllByText('0 BOB').length).toBeGreaterThan(0)
  expect(screen.getByText('180')).toBeInTheDocument()
  expect(screen.getByText('Recojo sin recargo')).toBeInTheDocument()
})

test('muestra comprobante y QR cuando el pago fue generado', () => {
  const pago: RespuestaPagoLocal = {
    nombreProducto: productoFixture.nombreProducto,
    nombreArtesano: productoFixture.nombreArtesano,
    montoProducto: 180,
    montoEntrega: 0,
    montoTotal: 180,
    moneda: 'BOB',
    distanciaKm: 3,
    ventanaEntrega: 'Recojo por el cliente en el punto del artesano',
    modoEntrega: 'recojo',
    referenciaPago: 'QR-LOCAL-TEST',
    proveedorPago: 'QR local Tarija',
    urlComprobante: 'http://localhost/comprobante',
    qrUrl: 'data:image/png;base64,TEST',
    expiraEn: '2026-05-26T22:00:00Z',
  }

  render(
    <CheckoutSummaryCard
      direccion="Ubicacion actual"
      productoSeleccionado={productoFixture}
      resultadoPago={pago}
      modoEntrega="recojo"
      onCambiarModoEntrega={() => undefined}
      onPagar={() => undefined}
      pagando={false}
    />,
  )

  expect(screen.getByText('Pago generado correctamente')).toBeInTheDocument()
  expect(screen.getByText('QR-LOCAL-TEST')).toBeInTheDocument()
  expect(screen.getByRole('img', { name: 'QR de pago local' })).toHaveAttribute('src', pago.qrUrl)
  expect(screen.getByRole('link', { name: /Ver en portal/i })).toHaveAttribute('href', pago.urlComprobante)
})
