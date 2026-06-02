export function SellerCard({
  image,
  name,
  category,
  distance,
  rating,
  products,
  onClick,
}: {
  image?: string
  name: string
  category?: string
  distance?: string
  rating?: number
  products?: number
  onClick?: () => void
}) {
  return (
    <button
      onClick={onClick}
      className="group w-full cursor-pointer overflow-hidden rounded-2xl border border-orange-200/40 bg-white text-left transition hover:shadow-lg hover:shadow-orange-600/15 hover:border-orange-300"
    >
      {/* Avatar */}
      <div className="aspect-square bg-linear-to-br from-orange-100 to-orange-50 overflow-hidden">
        {image ? (
          <img
            src={image}
            alt={name}
            className="h-full w-full object-cover transition group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <span className="text-4xl">🏪</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="space-y-2 p-4">
        <h3 className="text-sm font-bold text-gray-900">{name}</h3>

        {category && (
          <p className="text-xs text-orange-600 font-semibold">
            {category}
          </p>
        )}

        {distance && (
          <p className="text-xs text-gray-600">
            📍 {distance}
          </p>
        )}

        <div className="flex items-center justify-between pt-2 text-xs text-gray-600">
          {rating !== undefined && (
            <span>⭐ {rating.toFixed(1)}</span>
          )}
          {products !== undefined && (
            <span>{products} productos</span>
          )}
        </div>
      </div>
    </button>
  )
}
