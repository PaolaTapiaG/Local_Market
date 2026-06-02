import { CartItem } from './CartItem'
import type { CartGroup } from '../types'
import { formatBs } from '../utils'
import { apiBaseUrl } from '../../../services/apiClient'
import { getImageErrorHandler, resolveImageUrl } from '../../../utils/imageUrlResolver'

interface CartStoreGroupProps {
  group: CartGroup
  onQuantityChange: (productId: number, quantity: number) => void
  onRemoveItem?: (productId: number) => void
  onToggleSaved?: (productId: number) => void
}

export function CartStoreGroup({ group, onQuantityChange, onRemoveItem, onToggleSaved }: CartStoreGroupProps) {
  const { store, items } = group
  const subtotal = items.reduce(
    (sum, item) => sum + item.producto.precio * item.quantity,
    0,
  )
  const image = items[0]?.imagen ?? '/productos/sin-imagen.svg'

  return (
    <section className="overflow-hidden rounded-xl border border-[#ead2bf] bg-white shadow-sm shadow-[#8c3b1a]/8">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#fffaf5] px-5 py-4">
        <div className="flex items-center gap-4">
          <img
            className="h-12 w-12 rounded-xl border border-[#ead2bf] object-cover"
            src={resolveImageUrl(image, apiBaseUrl)}
            alt={store.nombreTienda}
            onError={getImageErrorHandler()}
          />
          <div>
            <h2 className="font-black text-[#2b160e]">{store.nombreTienda}</h2>
            <p className="mt-1 flex items-center gap-1 text-sm font-semibold text-[#725848]">
              <svg className="h-4 w-4 text-[#c7471c]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              {store.direccionTexto}
            </p>
          </div>
        </div>

        {items.some((item) => item.distanciaKm <= 8) ? (
          <span className="inline-flex items-center gap-2 rounded-lg bg-[#eef5e8] px-4 py-2 text-xs font-black text-[#315a2e]">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 17a2 2 0 11-4 0 2 2 0 014 0zm10 0a2 2 0 11-4 0 2 2 0 014 0zM13 16V6a1 1 0 00-1-1H4v11h1m8 0h2m-2 0h-1m4-9h2l3 4v5h-2"
              />
            </svg>
            Envio disponible
          </span>
        ) : null}
      </div>

      <div className="hidden bg-[#f8efe7] px-4 py-3 text-xs font-black uppercase text-[#4a2414] md:grid md:grid-cols-[minmax(260px,1fr)_150px_150px_130px_70px]">
        <span>Producto</span>
        <span className="text-center">Precio unitario</span>
        <span className="text-center">Cantidad</span>
        <span className="text-center">Subtotal</span>
        <span />
      </div>

      {items.map((item) => (
        <CartItem
          key={item.producto.idProducto}
          item={item}
          onQuantityChange={(quantity) => onQuantityChange(item.producto.idProducto, quantity)}
          onRemove={() => onRemoveItem?.(item.producto.idProducto)}
          onToggleSaved={() => onToggleSaved?.(item.producto.idProducto)}
        />
      ))}

      <div className="flex items-center justify-between border-t border-[#ead2bf] bg-[#fffdf9] px-5 py-4">
        <span className="font-semibold text-[#4a2414]">Subtotal {store.nombreTienda}</span>
        <span className="text-lg font-black text-[#2b160e]">{formatBs(subtotal)}</span>
      </div>
    </section>
  )
}
