import { formatMoney } from '../../utils/formatters'
import type { ProductoMarketplace } from '../../types/marketplace'
import { PriceRow } from '../ui'

type PriceSummaryProps = {
  producto: ProductoMarketplace
  costoEntrega: number
  totalEstimado: number
  modoEntrega: 'entrega' | 'recojo'
}

export function PriceSummary({
  producto,
  costoEntrega,
  totalEstimado,
  modoEntrega,
}: PriceSummaryProps) {
  return (
    <div className="space-y-3">
      <PriceRow label="Precio del producto" value={`${formatMoney(producto.precio)} ${producto.moneda}`} />
      <PriceRow label="Entrega" value={`${formatMoney(costoEntrega)} ${producto.moneda}`} />
      <div className="border-t border-purple-100 pt-3">
        <div className="flex items-end justify-between gap-2">
          <div>
            <p className="text-sm text-gray-600">Total a pagar</p>
            <p className="mt-1 flex items-baseline gap-1">
              <span className="text-3xl font-bold text-purple-600">
                {formatMoney(totalEstimado)}
              </span>
              <span className="text-sm text-gray-500">{producto.moneda}</span>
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
  )
}
