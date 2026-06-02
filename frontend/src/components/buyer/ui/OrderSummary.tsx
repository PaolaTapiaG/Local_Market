import { DeliveryMethodSelector, type BuyerDeliveryMethod } from './DeliveryMethodSelector'
import { formatBs } from '../utils'

interface OrderSummaryProps {
  storeCount: number
  subtotal: number
  shipping: number
  discount: number
  total: number
  deliveryMethod: BuyerDeliveryMethod
  onDeliveryMethodChange: (method: BuyerDeliveryMethod) => void
  onCheckout: () => void
}

const cartDeliveryOptions = [
  {
    id: 'delivery' as const,
    title: 'Delivery',
    description: 'Recibe tus productos en la direccion que elijas.',
    cost: 15,
    icon: (
      <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.8}
          d="M9 17a2 2 0 11-4 0 2 2 0 014 0zm10 0a2 2 0 11-4 0 2 2 0 014 0zM13 16V6a1 1 0 00-1-1H4v11h1m8 0h2m-2 0h-1m4-9h2l3 4v5h-2"
        />
      </svg>
    ),
  },
  {
    id: 'pickup' as const,
    title: 'Recojo en tienda',
    description: 'Retira en la tienda del vendedor cuando este listo tu pedido.',
    cost: 0,
    icon: (
      <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.8}
          d="M3 10l1.5-5h15L21 10M5 10v9h14v-9M9 19v-5h6v5"
        />
      </svg>
    ),
  },
]

export function OrderSummary({
  storeCount,
  subtotal,
  shipping,
  discount,
  total,
  deliveryMethod,
  onDeliveryMethodChange,
  onCheckout,
}: OrderSummaryProps) {
  return (
    <section className="rounded-xl border border-[#ead2bf] bg-white shadow-sm shadow-[#8c3b1a]/8">
      <div className="p-6">
        <h2 className="text-xl font-black text-[#2b160e]">Resumen del pedido</h2>
        <div className="mt-6 space-y-4 text-sm">
          <div className="flex justify-between">
            <span className="font-semibold text-[#725848]">Subtotal ({storeCount} tiendas)</span>
            <span className="font-black text-[#2b160e]">{formatBs(subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-semibold text-[#725848]">Envio estimado</span>
            <span className="font-black text-[#2b160e]">{formatBs(shipping)}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-semibold text-[#725848]">Descuento</span>
            <span className="font-black text-[#315a2e]">- {formatBs(discount)}</span>
          </div>
          <div className="border-t border-dashed border-[#ead2bf] pt-5">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-lg font-black text-[#2b160e]">Total</p>
                <p className="text-xs font-semibold text-[#725848]">Impuestos incluidos</p>
              </div>
              <span className="text-3xl font-black text-[#c7471c]">{formatBs(total)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-[#ead2bf] p-6">
        <h3 className="mb-4 font-black text-[#2b160e]">Metodo de entrega</h3>
        <DeliveryMethodSelector
          compact
          options={cartDeliveryOptions}
          selected={deliveryMethod}
          onSelect={onDeliveryMethodChange}
        />
      </div>

      <div className="mx-6 mb-6 rounded-xl border border-[#f1dbc8] bg-[#fff4e6] p-4">
        <div className="flex items-center gap-3">
          <svg className="h-9 w-9 text-[#315a2e]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.8}
              d="M12 3v18m0 0c-4-2-7-5-7-9 0-2 2-4 4-4 1 0 2 .4 3 1.2 1-.8 2-1.2 3-1.2 2 0 4 2 4 4 0 4-3 7-7 9z"
            />
          </svg>
          <p className="text-sm font-semibold leading-5 text-[#725848]">
            Tus compras impulsan la economia local y fortalecen nuestras comunidades.
          </p>
        </div>
      </div>

      <div className="p-6 pt-0">
        <button
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#c7471c] px-6 py-4 text-base font-black text-white shadow-lg shadow-[#c7471c]/20 transition hover:bg-[#9d3415]"
          type="button"
          onClick={onCheckout}
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4"
            />
          </svg>
          Continuar al pago
        </button>
        <p className="mt-3 flex items-center justify-center gap-2 text-sm font-semibold text-[#725848]">
          <svg className="h-4 w-4 text-[#8a3f21]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
            />
          </svg>
          Pago seguro y protegido
        </p>
      </div>
    </section>
  )
}
