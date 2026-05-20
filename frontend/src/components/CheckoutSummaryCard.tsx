import type { ModoEntrega, ProductoMarketplace, RespuestaPagoLocal } from '../types/marketplace'
import { Button, Card, SectionHeader, cx } from './ui'

type TarjetaResumenCompraProps = {
  direccion: string
  productoSeleccionado: ProductoMarketplace | null
  resultadoPago: RespuestaPagoLocal | null
  modoEntrega: ModoEntrega
  onCambiarModoEntrega: (modo: ModoEntrega) => void
  onPagar: () => void
  pagando: boolean
}

export function TarjetaResumenCompra({
  direccion,
  productoSeleccionado,
  resultadoPago,
  modoEntrega,
  onCambiarModoEntrega,
  onPagar,
  pagando,
}: TarjetaResumenCompraProps) {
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
            <div className="rounded-lg bg-linear-to-r from-purple-50 to-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-purple-600">
                Producto seleccionado
              </p>
              <h3 className="mt-1 text-lg font-bold text-gray-900">
                {productoSeleccionado.nombreProducto}
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                className={cx(
                  'rounded-xl border-2 px-4 py-3 text-left transition',
                  modoEntrega === 'entrega'
                    ? 'border-purple-600 bg-purple-50 text-purple-800'
                    : 'border-purple-100 bg-white text-gray-600',
                )}
                type="button"
                onClick={() => onCambiarModoEntrega('entrega')}
              >
                <span className="block font-semibold">Entrega</span>
                <span className="text-xs">Costo segun distancia</span>
              </button>
              <button
                className={cx(
                  'rounded-xl border-2 px-4 py-3 text-left transition',
                  modoEntrega === 'recojo'
                    ? 'border-purple-600 bg-purple-50 text-purple-800'
                    : 'border-purple-100 bg-white text-gray-600',
                )}
                type="button"
                onClick={() => onCambiarModoEntrega('recojo')}
              >
                <span className="block font-semibold">Recojo</span>
                <span className="text-xs">Sin costo de entrega</span>
              </button>
            </div>

            <div className="space-y-3">
              <DetailRow label="Vendedor" value={productoSeleccionado.nombreArtesano} />
              <DetailRow
                label={modoEntrega === 'entrega' ? 'Direccion de entrega' : 'Punto de recojo'}
                value={modoEntrega === 'entrega' ? direccion || 'No especificada' : productoSeleccionado.nombreArtesano}
              />
              <DetailRow
                label="Distancia estimada"
                value={`${productoSeleccionado.distanciaKm.toFixed(2)} km`}
              />
              <DetailRow
                label="Costo de entrega"
                value={modoEntrega === 'entrega' ? `${formatMoney(costoEntrega)} BOB` : '0 BOB'}
              />
            </div>
          </div>

          <div className="mb-6 rounded-xl border-2 border-purple-200 bg-white p-4">
            <div className="space-y-3">
              <PriceRow label="Precio del producto" value={`${formatMoney(productoSeleccionado.precio)} ${productoSeleccionado.moneda}`} />
              <PriceRow label="Entrega" value={`${formatMoney(costoEntrega)} ${productoSeleccionado.moneda}`} />
              <div className="border-t border-purple-100 pt-3">
                <div className="flex items-end justify-between gap-2">
                  <div>
                    <p className="text-sm text-gray-600">Total a pagar</p>
                    <p className="mt-1 flex items-baseline gap-1">
                      <span className="text-3xl font-bold text-purple-600">
                        {formatMoney(totalEstimado)}
                      </span>
                      <span className="text-sm text-gray-500">{productoSeleccionado.moneda}</span>
                    </p>
                  </div>
                  <p className="text-right text-xs text-gray-500">
                    {modoEntrega === 'entrega'
                      ? 'Entrega calculada por distancia'
                      : 'Recojo sin recargo'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <Button
            className="w-full"
            onClick={onPagar}
            disabled={pagando}
            variant="primary"
          >
            {pagando ? (
              <>
                <span className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
                Generando QR...
              </>
            ) : (
              <>Pagar con QR local</>
            )}
          </Button>

          <div className="mt-4 rounded-lg bg-purple-50 p-3 text-sm text-gray-600">
            <p className="font-semibold text-gray-700">Tiempo de entrega</p>
            <p className="mt-1">
              {modoEntrega === 'entrega'
                ? productoSeleccionado.ventanaEntrega
                : 'Recojo por el cliente en el punto del artesano'}
            </p>
          </div>
        </>
      ) : (
        <div className="rounded-lg border-2 border-dashed border-purple-300 bg-purple-50 py-12 text-center">
          <p className="text-lg text-gray-600">
            Selecciona un producto para ver el resumen
          </p>
        </div>
      )}

      {resultadoPago && (
        <div className="mt-6 border-t-2 border-purple-200 pt-6">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-700">
            Pago generado
          </div>

          <div className="space-y-3">
            <DetailRow
              label="Referencia de pago"
              value={resultadoPago.referenciaPago}
            />
            <DetailRow
              label="Modalidad"
              value={resultadoPago.modoEntrega === 'recojo' ? 'Recojo por cliente' : 'Entrega a domicilio'}
            />
            <DetailRow
              label="Monto producto"
              value={`${formatMoney(resultadoPago.montoProducto)} ${resultadoPago.moneda}`}
            />
            <DetailRow
              label="Monto entrega"
              value={`${formatMoney(resultadoPago.montoEntrega)} ${resultadoPago.moneda}`}
            />
            <DetailRow
              label="Monto total"
              value={`${formatMoney(resultadoPago.montoTotal)} ${resultadoPago.moneda}`}
            />
            <DetailRow
              label="Metodo de pago"
              value={resultadoPago.proveedorPago}
            />
          </div>

          {resultadoPago.qrUrl.startsWith('data:image') && (
            <div className="my-6 flex justify-center">
              <div className="rounded-xl border-2 border-purple-200 bg-white p-4">
                <img
                  className="h-48 w-48 object-cover"
                  src={resultadoPago.qrUrl}
                  alt="QR de pago local"
                />
              </div>
            </div>
          )}

          <a
            className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-purple-300 bg-linear-to-r from-purple-50 to-white px-4 py-3 font-semibold text-purple-700 transition hover:from-purple-100 hover:to-purple-50"
            href={resultadoPago.urlComprobante || resultadoPago.qrUrl}
            target="_blank"
            rel="noreferrer"
          >
            Ver comprobante
          </a>
        </div>
      )}
    </Card>
  )
}

function DetailRow({
  label,
  value,
}: {
  label: string
  value: string
}) {
  return (
    <div className="flex items-start justify-between gap-2 border-b border-purple-100 pb-3 last:border-b-0">
      <span className="text-sm text-gray-600">{label}</span>
      <span className="text-right font-semibold text-gray-900">{value}</span>
    </div>
  )
}

function PriceRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 text-sm">
      <span className="text-gray-600">{label}</span>
      <span className="font-semibold text-gray-900">{value}</span>
    </div>
  )
}

function formatMoney(value: number) {
  return value.toLocaleString('es-BO', {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })
}

export const CheckoutSummaryCard = TarjetaResumenCompra
