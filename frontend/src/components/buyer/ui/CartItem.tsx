import { QuantitySelector } from './QuantitySelector'
import type { CartItem as BuyerCartItem } from '../types'
import { formatBs } from '../utils'
import { resolveImageUrl, getImageErrorHandler } from '../../../utils/imageUrlResolver'
import { apiBaseUrl } from '../../../services/apiClient'

interface CartItemProps {
  item: BuyerCartItem
  onQuantityChange: (quantity: number) => void
  onRemove?: () => void
  onToggleSaved?: () => void
}

export function CartItem({ item, onQuantityChange, onRemove, onToggleSaved }: CartItemProps) {
  const product = item.producto

  return (
    <div className="grid items-center gap-4 border-t border-[#ead2bf] px-4 py-4 md:grid-cols-[minmax(260px,1fr)_150px_150px_130px_70px]">
      <div className="flex min-w-0 items-center gap-4">
        <img
          className="h-20 w-24 rounded-lg border border-[#ead2bf] object-cover"
          src={resolveImageUrl(item.imagen, apiBaseUrl)}
          alt={product.nombreProducto}
          onError={getImageErrorHandler()}
        />
        <div className="min-w-0">
          <p className="font-black text-[#2b160e]">{product.nombreProducto}</p>
          <p className="mt-1 text-sm font-semibold text-[#725848]">
            {product.descripcion || item.tienda.nombreTienda}
          </p>
          <button
            className="mt-2 inline-flex items-center gap-1 text-sm font-black text-[#c7471c]"
            type="button"
            onClick={onToggleSaved}
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 5v16l7-4 7 4V5a2 2 0 00-2-2H7a2 2 0 00-2 2z"
              />
            </svg>
            {item.saved ? 'Mover al carrito' : 'Guardar para despues'}
          </button>
        </div>
      </div>

      <p className="font-black text-[#2b160e] md:text-center">{formatBs(product.precio)}</p>
      <div className="md:text-center">
        <QuantitySelector value={item.quantity} onChange={onQuantityChange} />
      </div>
      <p className="font-black text-[#2b160e] md:text-center">
        {formatBs(product.precio * item.quantity)}
      </p>
      <button
        className="grid h-10 w-10 place-items-center rounded-lg text-[#7d5a48] transition hover:bg-[#fff1e7] hover:text-[#c7471c]"
        type="button"
        aria-label="Eliminar producto"
        onClick={onRemove}
      >
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7V4a1 1 0 011-1h4a1 1 0 011 1v3m-8 0h10"
          />
        </svg>
      </button>
    </div>
  )
}
