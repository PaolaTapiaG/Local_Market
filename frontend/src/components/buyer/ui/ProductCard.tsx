import { formatBs } from '../utils'
import type { BuyerProduct } from '../types'
import { resolveImageUrl, getImageErrorHandler } from '../../../utils/imageUrlResolver'
import { apiBaseUrl } from '../../../services/apiClient'

interface ProductCardProps {
  item: BuyerProduct
  isFavorite: boolean
  savingFavorite: boolean
  compact?: boolean
  onAdd: () => void
  onDetails: () => void
  onReview: () => void
  onToggleFavorite: () => void
}

export function ProductCard({
  item,
  isFavorite,
  savingFavorite,
  compact = false,
  onAdd,
  onDetails,
  onReview,
  onToggleFavorite,
}: ProductCardProps) {
  const isOutOfStock = item.producto.stock <= 0

  return (
    <article
      className={[
        'overflow-hidden rounded-xl border border-[#ead2bf] bg-white shadow-sm transition hover:-translate-y-0.5',
        compact ? '' : 'hover:shadow-md',
        isOutOfStock ? 'opacity-60' : '',
      ].join(' ')}
    >
      <button
        className="relative block w-full overflow-hidden"
        type="button"
        onClick={onDetails}
      >
        <img
          className={['w-full object-cover', compact ? 'h-36' : 'h-48'].join(' ')}
          src={resolveImageUrl(item.imagen, apiBaseUrl)}
          alt={item.producto.nombreProducto}
          onError={getImageErrorHandler()}
        />
        <span className="absolute left-3 top-3 rounded-lg bg-white/90 px-3 py-1 text-xs font-black text-[#6b3b24] shadow">
          {item.categoria}
        </span>
      </button>
      <div className={['p-4', compact ? 'p-3' : 'p-4'].join(' ')}>
        <div className="mb-2 flex items-start justify-between gap-2">
          <button className="text-left" type="button" onClick={onDetails}>
            <h3
              className={[
                'font-black text-[#2b160e] line-clamp-1',
                compact ? 'text-sm' : 'text-base',
              ].join(' ')}
            >
              {item.producto.nombreProducto}
            </h3>
            <p className="mt-1 text-sm font-semibold text-[#725848]">{item.tienda.nombreTienda}</p>
          </button>
          <button
            className={[
              'grid place-items-center rounded-full transition',
              isFavorite
                ? 'text-[#c7471c]'
                : 'text-[#d0ad98] hover:text-[#c7471c]',
              compact ? 'h-8 w-8' : 'h-10 w-10',
            ].join(' ')}
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              onToggleFavorite()
            }}
            disabled={savingFavorite}
            aria-label={isFavorite ? 'Quitar de favoritos' : 'Agregar a favoritos'}
          >
            <svg
              className={compact ? 'h-5 w-5' : 'h-6 w-6'}
              fill={isFavorite ? 'currentColor' : 'none'}
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
          </button>
        </div>
        <p className={['font-black text-[#2b160e]', compact ? 'text-lg' : 'text-xl'].join(' ')}>
          {formatBs(item.producto.precio)}
        </p>
        <div className="mt-2 flex items-center justify-between gap-2 text-sm font-bold text-[#725848]">
          <span className="flex items-center gap-1">
            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            {item.rating.toFixed(1)} ({item.reviews})
          </span>
          <span className="flex items-center gap-1">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            {item.distanciaKm.toFixed(1)} km
          </span>
        </div>
        <div className="mt-4 grid gap-3">
          <button
            className={[
              'flex w-full items-center justify-center gap-2 rounded-lg font-black text-white shadow-md transition',
              isOutOfStock
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-[#c7471c] shadow-[#c7471c]/20 hover:bg-[#9d3415]',
              compact ? 'px-3 py-2.5 text-sm' : 'px-4 py-3',
            ].join(' ')}
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              if (!isOutOfStock) onAdd()
            }}
            disabled={isOutOfStock}
          >
            {isOutOfStock ? (
              <>
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M13.477 14.89A6 6 0 015.11 2.697m8.878 11.85l2.599 2.599a1 1 0 01-1.414 1.414l-2.599-2.599m-2.83-2.83a4 4 0 10-5.657-5.657m5.657 5.657l-2.83-2.83" clipRule="evenodd" />
                </svg>
                Agotado
              </>
            ) : (
              <>
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
                Agregar al carrito
              </>
            )}
          </button>
          <button
            className={[
              'flex w-full items-center justify-center rounded-lg border border-[#ead2bf] bg-white px-4 py-3 font-black text-[#4a2414] transition hover:bg-[#fff4e6]',
              compact ? 'text-sm' : 'text-base',
            ].join(' ')}
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              onReview()
            }}
          >
            Dejar reseña
          </button>
        </div>
      </div>
    </article>
  )
}
