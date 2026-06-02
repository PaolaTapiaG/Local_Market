import type { ModoEntrega, ProductoMarketplace, RespuestaPagoLocal } from '../types/marketplace'
import { Card, SectionHeader, theme } from './ui'
import { cx } from './ui'
import { ProductSummary } from './checkout/ProductSummary'
import { DeliveryModeSelector } from './checkout/DeliveryModeSelector'
import { DeliveryDetails } from './checkout/DeliveryDetails'
import { PriceSummary } from './checkout/PriceSummary'
import { PaymentButton } from './checkout/PaymentButton'
import { DeliveryTimeInfo } from './checkout/DeliveryTimeInfo'
import { PaymentResult } from './checkout/PaymentResult'
import { EmptyState } from './checkout/EmptyState'

export interface CheckoutSummaryCardProps {
  direccion: string
  productoSeleccionado: ProductoMarketplace | null
  resultadoPago: RespuestaPagoLocal | null
  modoEntrega: ModoEntrega
  onCambiarModoEntrega: (modo: ModoEntrega) => void
  onPagar: () => void
  pagando: boolean
}

export function CheckoutSummaryCard({
  direccion,
  productoSeleccionado,
  resultadoPago,
  modoEntrega,
  onCambiarModoEntrega,
  onPagar,
  pagando,
}: CheckoutSummaryCardProps) {
  const costoEntrega = productoSeleccionado && modoEntrega === 'entrega'
    ? productoSeleccionado.costoEntregaEstimado
    : 0
  const totalEstimado = productoSeleccionado
    ? productoSeleccionado.precio + costoEntrega
    : 0

  return (
    <Card className="lg:sticky lg:top-6">
      <SectionHeader title="Resumen del pedido" />

      {productoSeleccionado ? (
        <>
          <div className="mb-6 space-y-4">
            <ProductSummary producto={productoSeleccionado} />

            <DeliveryModeSelector
              modoEntrega={modoEntrega}
              onCambiarModo={onCambiarModoEntrega}
            />

            <DeliveryDetails
              producto={productoSeleccionado}
              direccion={direccion}
              modoEntrega={modoEntrega}
              costoEntrega={costoEntrega}
            />
          </div>

          <div className={cx('mb-6 rounded-xl border-2 border-purple-200 p-4', theme.gradientCard)}>
            <PriceSummary
              producto={productoSeleccionado}
              costoEntrega={costoEntrega}
              totalEstimado={totalEstimado}
              modoEntrega={modoEntrega}
            />
          </div>

          <PaymentButton pagando={pagando} onPagar={onPagar} />

          <DeliveryTimeInfo producto={productoSeleccionado} modoEntrega={modoEntrega} />
        </>
      ) : (
        <EmptyState />
      )}

      {resultadoPago && <PaymentResult resultado={resultadoPago} />}
    </Card>
  )
}
