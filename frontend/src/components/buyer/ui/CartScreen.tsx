import { CartStoreGroup } from './CartStoreGroup'
import { IncludedStoresCard } from './IncludedStoresCard'
import { OrderSummary } from './OrderSummary'
import type { BuyerDeliveryMethod } from './DeliveryMethodSelector'
import type { CartItem, CartTotals, DeliveryMode } from '../types'
import { groupCartByStore } from '../utils'

interface CartScreenProps {
  cartItems: CartItem[]
  cartTotals: CartTotals
  deliveryMode: DeliveryMode
  onDeliveryModeChange: (mode: DeliveryMode) => void
  onQuantityChange: (productId: number, quantity: number) => void
  onRemoveItem: (productId: number) => void
  onToggleSavedItem: (productId: number) => void
  onContinueShopping: () => void
  onCheckout: () => void
}

export function CartScreen({
  cartItems,
  cartTotals,
  deliveryMode,
  onDeliveryModeChange,
  onQuantityChange,
  onRemoveItem,
  onToggleSavedItem,
  onContinueShopping,
  onCheckout,
}: CartScreenProps) {
  const activeItems = cartItems.filter((item) => !item.saved)
  const savedItems = cartItems.filter((item) => item.saved)
  const groups = groupCartByStore(activeItems)
  const selectedDeliveryMethod: BuyerDeliveryMethod =
    deliveryMode === 'DELIVERY' ? 'delivery' : 'pickup'

  function handleDeliveryMethodChange(method: BuyerDeliveryMethod) {
    onDeliveryModeChange(method === 'delivery' ? 'DELIVERY' : 'RECOJO_EN_TIENDA')
  }

  if (activeItems.length === 0) {
    return (
      <section className="rounded-xl border border-[#ead2bf] bg-white p-8 text-center shadow-sm shadow-[#8c3b1a]/8">
        <h1 className="font-serif text-4xl font-black text-[#4a2414]">Tu carrito</h1>
        <p className="mx-auto mt-3 max-w-xl font-semibold text-[#725848]">
          Todavia no tienes productos listos para pagar. Agrega productos locales de Tarija para crear un pedido en PostgreSQL.
        </p>
        <button
          className="mt-6 inline-flex items-center gap-3 rounded-xl bg-[#c7471c] px-8 py-3 font-black text-white transition hover:bg-[#9d3415]"
          type="button"
          onClick={onContinueShopping}
        >
          Seguir comprando
        </button>
      </section>
    )
  }

  return (
    <section className="space-y-6">
      <div className="rounded-xl border border-[#ead2bf] bg-white/90 p-7 shadow-sm shadow-[#8c3b1a]/8">
        <h1 className="font-serif text-4xl font-black text-[#4a2414]">Tu carrito</h1>
        <p className="mt-2 flex flex-wrap items-center gap-2 font-semibold text-[#725848]">
          Apoyas a productores y artesanos locales.
          <span className="font-black text-[#315a2e]">El pedido se registrara en PostgreSQL.</span>
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
        <div className="space-y-4">
          {groups.map((group) => (
            <CartStoreGroup
              key={group.store.idTienda}
              group={group}
              onQuantityChange={onQuantityChange}
              onRemoveItem={onRemoveItem}
              onToggleSaved={onToggleSavedItem}
            />
          ))}

          {savedItems.length > 0 ? (
            <div className="rounded-xl border border-[#ead2bf] bg-white p-5">
              <h2 className="font-black text-[#2b160e]">Guardados para despues</h2>
              <div className="mt-3 space-y-2">
                {savedItems.map((item) => (
                  <button
                    key={item.producto.idProducto}
                    className="block w-full rounded-lg border border-[#ead2bf] px-4 py-3 text-left font-semibold text-[#725848] transition hover:bg-[#fffaf2]"
                    type="button"
                    onClick={() => onToggleSavedItem(item.producto.idProducto)}
                  >
                    {item.producto.nombreProducto} - mover al carrito
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <button
            className="inline-flex items-center gap-3 rounded-xl border border-[#c7471c] bg-white px-8 py-3 font-black text-[#4a2414] transition hover:bg-[#fff1e7]"
            type="button"
            onClick={onContinueShopping}
          >
            Seguir comprando
          </button>
        </div>

        <aside className="space-y-5 xl:sticky xl:top-4 xl:self-start">
          <OrderSummary
            deliveryMethod={selectedDeliveryMethod}
            discount={cartTotals.discount}
            shipping={cartTotals.shipping}
            storeCount={groups.length}
            subtotal={cartTotals.subtotal}
            total={cartTotals.total}
            onCheckout={onCheckout}
            onDeliveryMethodChange={handleDeliveryMethodChange}
          />
          <IncludedStoresCard groups={groups} />
        </aside>
      </div>
    </section>
  )
}
