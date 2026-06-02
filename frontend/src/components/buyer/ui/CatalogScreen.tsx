import { ProductCard } from './ProductCard'
import { FilterBlock } from './FilterBlock'
import { MapPanel } from './MapPanel'
import type { BuyerLocation, BuyerLocationStatus, BuyerProduct, NearbyStore } from '../types'
import { CATEGORY_OPTIONS, DISTANCE_CONFIG, RATING_OPTIONS } from '../constants'

interface CatalogScreenProps {
  products: BuyerProduct[]
  nearbyStores: NearbyStore[]
  favoriteIds: Set<number>
  savingFavoriteId: number | null
  selectedCategory: string
  distanceKm: number
  minRating: number
  deliveryOnly: boolean
  isFavoritesOnly: boolean
  buyerLocation: BuyerLocation
  locationStatus: BuyerLocationStatus
  backendUnavailable: boolean
  onAddToCart: (item: BuyerProduct) => void
  onOpenProduct: (productId: number) => void
  onReviewProduct: (productId: number) => void
  onToggleFavorite: (item: BuyerProduct) => void
  onSelectCategory: (category: string) => void
  onSetDistanceKm: (value: number) => void
  onSetMinRating: (value: number) => void
  onSetDeliveryOnly: (value: boolean) => void
  onClearFavoritesOnly: () => void
}

export function CatalogScreen(props: CatalogScreenProps) {
  const visibleProducts = props.products.slice(0, 12)
  return (
    <section className="overflow-hidden rounded-2xl border border-[#ead2bf] bg-white shadow-sm shadow-[#8c3b1a]/8">
      <CatalogHeader {...props} visibleCount={visibleProducts.length} />
      <div className="grid lg:grid-cols-[260px_minmax(0,1fr)] 2xl:grid-cols-[260px_minmax(540px,1fr)_minmax(540px,0.85fr)]">
        <CatalogFilters {...props} />
        <ProductResults {...props} visibleProducts={visibleProducts} />
        <MapPanel
          buyerLocation={props.buyerLocation}
          distanceKm={props.distanceKm}
          locationStatus={props.locationStatus}
          products={props.products}
          stores={props.nearbyStores}
        />
      </div>
    </section>
  )
}

function CatalogHeader({
  backendUnavailable,
  buyerLocation,
  locationStatus,
}: CatalogScreenProps & { visibleCount: number }) {
  return (
    <div className="border-b border-[#ead2bf] px-6 py-5">
      <h1 className="font-serif text-3xl font-black text-[#4a2414] md:text-4xl">Descubre productos locales</h1>
      <p className="mt-1 font-medium text-[#725848]">Apoya a artesanos y pequenos productores de tu comunidad.</p>
      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
        <span className={[
          'inline-flex items-center gap-2 rounded-full px-3 py-1.5 font-black',
          buyerLocation.isFallback ? 'bg-[#fff4e6] text-[#9d3415]' : 'bg-[#eef5e8] text-[#315a2e]',
        ].join(' ')}>
          <span className={[
            'h-2.5 w-2.5 rounded-full',
            locationStatus.isTracking && !buyerLocation.isFallback ? 'animate-pulse bg-[#315a2e]' : 'bg-[#c7471c]',
          ].join(' ')} />
          {buyerLocation.isFallback ? 'Usando ubicacion de referencia' : 'Ubicacion del comprador activa'}
        </span>
        <span className="font-semibold text-[#725848]">
          Lat. {buyerLocation.latitud.toFixed(5)} - Long. {buyerLocation.longitud.toFixed(5)}
          {buyerLocation.precision ? ` - precision ${buyerLocation.precision.toFixed(0)} m` : ''}
          {backendUnavailable ? ' - sin conexion a PostgreSQL' : ''}
        </span>
        {buyerLocation.isFallback ? (
          <button className="rounded-full border border-[#c7471c] px-3 py-1.5 font-black text-[#c7471c] transition hover:bg-[#fff1e7]" type="button" onClick={locationStatus.onRetry}>
            Activar ubicacion
          </button>
        ) : null}
      </div>
    </div>
  )
}

function CatalogFilters({
  deliveryOnly,
  distanceKm,
  minRating,
  onClearFavoritesOnly,
  onSelectCategory,
  onSetDeliveryOnly,
  onSetDistanceKm,
  onSetMinRating,
  selectedCategory,
}: CatalogScreenProps) {
  return (
    <aside className="border-b border-[#ead2bf] bg-[#fffaf5] p-5 lg:border-b-0 lg:border-r 2xl:sticky 2xl:top-4 2xl:self-start">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-black">Filtros</h2>
        <button className="text-sm font-black text-[#c7471c]" type="button" onClick={() => {
          onSelectCategory('Todas')
          onSetDistanceKm(DISTANCE_CONFIG.DEFAULT)
          onSetMinRating(0)
          onSetDeliveryOnly(false)
          onClearFavoritesOnly()
        }}>
          Limpiar todo
        </button>
      </div>
      <FilterBlock title="Categoria">
        {CATEGORY_OPTIONS.map((category) => (
          <CheckRow key={category} checked={selectedCategory === category} label={category} onChange={() => onSelectCategory(category)} />
        ))}
      </FilterBlock>
      <FilterBlock title="Distancia">
        <input className="w-full accent-[#c7471c]" max={DISTANCE_CONFIG.MAX} min={DISTANCE_CONFIG.MIN} type="range" value={distanceKm} onChange={(event) => onSetDistanceKm(Number(event.target.value))} />
        <div className="mt-2 flex justify-between text-xs font-semibold text-[#725848]">
          <span>{DISTANCE_CONFIG.MIN} km</span>
          <span>{DISTANCE_CONFIG.MAX} km</span>
        </div>
        <p className="mt-2 text-center text-sm font-black text-[#c7471c]">Hasta {distanceKm} km</p>
      </FilterBlock>
      <FilterBlock title="Calificacion">
        {RATING_OPTIONS.map((rating) => (
          <CheckRow
            key={rating}
            checked={minRating === rating}
            label={`${rating.toFixed(1)} y mas`}
            marker={stars(Math.round(rating))}
            onChange={() => onSetMinRating(minRating === rating ? 0 : rating)}
          />
        ))}
      </FilterBlock>
      <FilterBlock title="Disponibilidad">
        <CheckRow checked={deliveryOnly} label="Entrega disponible" onChange={(checked) => onSetDeliveryOnly(checked)} />
      </FilterBlock>
      <div className="mt-5 rounded-xl border border-[#f1dbc8] bg-[#fff4e6] p-4">
        <p className="font-serif text-lg font-black text-[#4a2414]">Cada compra cuenta</p>
        <p className="mt-1 text-sm font-medium text-[#725848]">Tu apoyo impulsa el talento local.</p>
      </div>
    </aside>
  )
}

function ProductResults({
  backendUnavailable,
  favoriteIds,
  isFavoritesOnly,
  onAddToCart,
  onClearFavoritesOnly,
  onOpenProduct,
  onReviewProduct,
  onToggleFavorite,
  products,
  savingFavoriteId,
  visibleProducts,
}: CatalogScreenProps & { visibleProducts: BuyerProduct[] }) {
  return (
    <div className="border-b border-[#ead2bf] p-5 2xl:border-b-0 2xl:border-r">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-[#725848]">
          {isFavoritesOnly ? 'Mostrando favoritos' : `Mostrando 1 - ${visibleProducts.length} de ${products.length} productos`}
          {backendUnavailable ? ' - sin conexion a PostgreSQL' : ''}
        </p>
        {isFavoritesOnly ? (
          <button className="rounded-lg border border-[#e0c2ad] px-3 py-2 text-sm font-black text-[#9d3415]" type="button" onClick={onClearFavoritesOnly}>
            Ver todos
          </button>
        ) : null}
      </div>
      {products.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {visibleProducts.map((item) => (
            <ProductCard
              key={item.producto.idProducto}
              isFavorite={favoriteIds.has(item.producto.idProducto)}
              item={item}
              savingFavorite={savingFavoriteId === item.producto.idProducto}
              onAdd={() => onAddToCart(item)}
              onDetails={() => onOpenProduct(item.producto.idProducto)}
              onReview={() => onReviewProduct(item.producto.idProducto)}
              onToggleFavorite={() => onToggleFavorite(item)}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-[#ead2bf] bg-[#fffaf5] p-6 font-semibold text-[#725848]">
          No se encontraron productos con los filtros actuales.
        </div>
      )}
    </div>
  )
}

function CheckRow({
  checked,
  label,
  marker,
  onChange,
}: {
  checked: boolean
  label: string
  marker?: string
  onChange: (checked: boolean) => void
}) {
  return (
    <label className="flex items-center gap-3 py-1.5 text-sm font-semibold text-[#4d392d]">
      <input checked={checked} className="h-4 w-4 accent-[#c7471c]" type="checkbox" onChange={(event) => onChange(event.target.checked)} />
      {marker ? <span className="text-[#c7471c]">{marker}</span> : null}
      {label}
    </label>
  )
}

function stars(count: number) {
  return '★★★★★'.slice(0, count)
}
