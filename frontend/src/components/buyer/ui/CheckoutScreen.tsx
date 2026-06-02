import type { CartItem, CartTotals, DeliveryMode, PaymentOption } from '../types'
import { formatBs, groupCartByStore } from '../utils'
import { apiBaseUrl } from '../../../services/apiClient'
import { getImageErrorHandler, resolveImageUrl } from '../../../utils/imageUrlResolver'

interface CheckoutScreenProps {
  cartItems: CartItem[]
  cartTotals: CartTotals
  deliveryMode: DeliveryMode
  paymentOption: PaymentOption
  placingOrder: boolean
  onDeliveryModeChange: (mode: DeliveryMode) => void
  onPaymentOptionChange: (option: PaymentOption) => void
  onConfirmOrder: () => void
  onBackToCart: () => void
}

const paymentOptions: Array<{
  id: PaymentOption
  title: string
  description: string
}> = [
  {
    id: 'QR',
    title: 'QR local',
    description: 'Genera un QR por vendedor y un comprobante por tienda.',
  },
  {
    id: 'EFECTIVO',
    title: 'Efectivo contra entrega',
    description: 'El pago queda pendiente y se confirma al recibir o recoger.',
  },
]

export function CheckoutScreen({
  cartItems,
  cartTotals,
  deliveryMode,
  paymentOption,
  placingOrder,
  onDeliveryModeChange,
  onPaymentOptionChange,
  onConfirmOrder,
  onBackToCart,
}: CheckoutScreenProps) {
  const activeItems = cartItems.filter((item) => !item.saved)
  const groups = groupCartByStore(activeItems)

  return (
    <section className="space-y-6">
      <div className="rounded-xl border border-[#ead2bf] bg-white p-6 shadow-sm shadow-[#8c3b1a]/8">
        <button
          className="font-black text-[#8a3f21] transition hover:text-[#c7471c]"
          type="button"
          onClick={onBackToCart}
        >
          Volver al carrito
        </button>
        <h1 className="mt-4 font-serif text-4xl font-black text-[#4a2414]">Confirmar pedido</h1>
        <p className="mt-2 font-semibold text-[#725848]">
          Revisa entrega y pago. Al confirmar se creara un solo pedido con sus tiendas y comprobante.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
        <div className="space-y-5">
          <section className="rounded-xl border border-[#ead2bf] bg-white p-6">
            <h2 className="text-xl font-black text-[#2b160e]">Entrega</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {[
                ['DELIVERY', 'Delivery en Tarija', `Costo estimado ${formatBs(cartTotals.shipping)}`],
                ['RECOJO_EN_TIENDA', 'Recojo en tienda', 'Sin costo de envio'],
              ].map(([id, title, description]) => (
                <button
                  key={id}
                  className={`rounded-xl border p-4 text-left transition ${
                    deliveryMode === id
                      ? 'border-[#c7471c] bg-[#fff4e6]'
                      : 'border-[#ead2bf] bg-white hover:bg-[#fffaf2]'
                  }`}
                  type="button"
                  onClick={() => onDeliveryModeChange(id as DeliveryMode)}
                >
                  <p className="font-black text-[#2b160e]">{title}</p>
                  <p className="mt-1 text-sm font-semibold text-[#725848]">{description}</p>
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-[#ead2bf] bg-white p-6">
            <h2 className="text-xl font-black text-[#2b160e]">Pago local</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {paymentOptions.map((option) => (
                <button
                  key={option.id}
                  className={`rounded-xl border p-4 text-left transition ${
                    paymentOption === option.id
                      ? 'border-[#315a2e] bg-[#eef5e8]'
                      : 'border-[#ead2bf] bg-white hover:bg-[#fffaf2]'
                  }`}
                  type="button"
                  onClick={() => onPaymentOptionChange(option.id)}
                >
                  <p className="font-black text-[#2b160e]">{option.title}</p>
                  <p className="mt-1 text-sm font-semibold text-[#725848]">{option.description}</p>
                </button>
              ))}
            </div>
            {paymentOption === 'QR' ? (
              <div className="mt-5 grid gap-3 rounded-xl border border-[#d7ddac] bg-[#f4f7e8] p-4">
                <p className="font-black text-[#315a2e]">QR por vendedor</p>
                <p className="text-sm font-semibold leading-6 text-[#52682b]">
                  Cada tienda confirma solo su pago. Si compras en varias tiendas, recibiras un QR y comprobante por vendedor.
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {groups.map((group) => (
                    <div key={group.store.idTienda} className="rounded-lg border border-[#d7ddac] bg-white p-3">
                      <img
                        className="h-32 w-full rounded-md bg-white object-contain"
                        src={resolveImageUrl(group.store.qrPagoUrl || '/qr-pago-local.svg', apiBaseUrl)}
                        alt={`QR local de ${group.store.nombreTienda}`}
                        onError={getImageErrorHandler()}
                      />
                      <p className="mt-2 text-sm font-black text-[#315a2e]">{group.store.nombreTienda}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </section>

          <section className="rounded-xl border border-[#ead2bf] bg-white p-6">
            <h2 className="text-xl font-black text-[#2b160e]">Productos</h2>
            <div className="mt-4 divide-y divide-[#ead2bf]">
              {activeItems.map((item) => (
                <div key={item.producto.idProducto} className="flex items-center justify-between gap-4 py-3">
                  <div>
                    <p className="font-black text-[#2b160e]">{item.producto.nombreProducto}</p>
                    <p className="text-sm font-semibold text-[#725848]">
                      {item.tienda.nombreTienda} - {item.quantity} unidad(es)
                    </p>
                  </div>
                  <p className="font-black text-[#2b160e]">
                    {formatBs(item.producto.precio * item.quantity)}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="rounded-xl border border-[#ead2bf] bg-white p-6 shadow-sm shadow-[#8c3b1a]/8 xl:sticky xl:top-4 xl:self-start">
          <h2 className="text-xl font-black text-[#2b160e]">Resumen</h2>
          <div className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="font-semibold text-[#725848]">Tiendas</span>
              <span className="font-black text-[#2b160e]">{groups.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold text-[#725848]">Subtotal</span>
              <span className="font-black text-[#2b160e]">{formatBs(cartTotals.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold text-[#725848]">Envio</span>
              <span className="font-black text-[#2b160e]">{formatBs(cartTotals.shipping)}</span>
            </div>
            <div className="border-t border-dashed border-[#ead2bf] pt-4">
              <div className="flex items-end justify-between">
                <span className="text-lg font-black text-[#2b160e]">Total</span>
                <span className="text-3xl font-black text-[#c7471c]">{formatBs(cartTotals.total)}</span>
              </div>
            </div>
          </div>
          <button
            className="mt-6 flex w-full items-center justify-center rounded-xl bg-[#c7471c] px-6 py-4 font-black text-white transition hover:bg-[#9d3415] disabled:cursor-not-allowed disabled:opacity-60"
            type="button"
            disabled={placingOrder || activeItems.length === 0}
            onClick={onConfirmOrder}
          >
            {placingOrder ? 'Registrando pedido...' : 'Crear pedido y comprobante'}
          </button>
        </aside>
      </div>
    </section>
  )
}
