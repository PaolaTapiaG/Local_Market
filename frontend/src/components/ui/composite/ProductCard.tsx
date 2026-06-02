import type { ReactNode } from 'react'
import { cx } from '../../../utils/cx'

export function ProductCard({
  image,
  title,
  category,
  price,
  originalPrice,
  seller,
  distance,
  rating,
  badge,
  onClick,
  className,
}: {
  image: string
  title: string
  category?: string
  price: string
  originalPrice?: string
  seller?: string
  distance?: string
  rating?: number
  badge?: ReactNode
  onClick?: () => void
  className?: string
}) {
  return (
    <div
      onClick={onClick}
      className={cx(
        'group cursor-pointer overflow-hidden rounded-2xl border border-orange-200/40 bg-white transition hover:shadow-lg hover:shadow-orange-600/15 hover:border-orange-300',
        className,
      )}
    >
      {/* Image Container */}
      <div className="relative aspect-square overflow-hidden bg-orange-50">
        <img
          src={image}
          alt={title}
          className="h-full w-full object-cover transition group-hover:scale-105"
        />
        {badge && (
          <div className="absolute bottom-2 left-2">
            {badge}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="space-y-2 p-4">
        {category && (
          <p className="text-xs font-semibold text-orange-600 uppercase tracking-wider">
            {category}
          </p>
        )}
        <h3 className="line-clamp-2 text-sm font-bold text-gray-900">
          {title}
        </h3>

        {seller && (
          <p className="text-xs text-gray-600">
            {seller}
          </p>
        )}

        {distance && (
          <p className="text-xs text-gray-500">
            📍 {distance}
          </p>
        )}

        {/* Price */}
        <div className="flex items-baseline gap-2 pt-2">
          <span className="text-lg font-bold text-orange-600">
            {price}
          </span>
          {originalPrice && (
            <span className="text-xs text-gray-500 line-through">
              {originalPrice}
            </span>
          )}
        </div>

        {rating !== undefined && (
          <div className="flex items-center gap-1 text-xs text-gray-600">
            {'⭐'.repeat(Math.floor(rating))} {rating.toFixed(1)}
          </div>
        )}
      </div>
    </div>
  )
}
