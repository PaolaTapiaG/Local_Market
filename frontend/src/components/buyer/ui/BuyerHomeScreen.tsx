import { useEffect, useState } from 'react'
import { ProductCard } from './ProductCard'
import type { BuyerProduct, NearbyStore } from '../types'
import { apiBaseUrl } from '../../../services/apiClient'
import { getImageErrorHandler, resolveImageUrl } from '../../../utils/imageUrlResolver'

interface BuyerHomeScreenProps {
  featuredProducts: BuyerProduct[]
  nearbyStores: NearbyStore[]
  favoriteIds: Set<number>
  savingFavoriteId: number | null
  onAddToCart: (item: BuyerProduct) => void
  onOpenProduct: (productId: number) => void
  onReviewProduct: (productId: number) => void
  onToggleFavorite: (item: BuyerProduct) => void
  onGoCatalog: () => void
  onExploreCategory: (category: string) => void
}

const categoryOptions = ['Artesanias', 'Textiles', 'Ceramica', 'Joyeria', 'Alimentos', 'Decoracion']
const heroSlides = [
  {
    image: '/productos/hero-artesanal.png',
    title: 'Hecho a mano.\nHecho con corazon.',
    subtitle: 'Descubre productos artesanales y locales que celebran nuestras raices y comunidad.',
  },
  {
    image: '/productos/miel-organica.svg',
    title: 'Sabores locales.\nPago por QR.',
    subtitle: 'Compra a vendedores cercanos y espera la confirmacion real del pago.',
  },
  {
    image: '/productos/manta-andina.svg',
    title: 'Recoge o recibe.\nTu ruta clara.',
    subtitle: 'Elige delivery o recojo y sigue el trayecto simulado de cada pedido.',
  },
]
const benefits = [
  ['Productos verificados', 'Artesanos locales confirmados', 'OK'],
  ['Entrega rapida', 'En tu comunidad o recojo', '24h'],
  ['Pago seguro', 'Transacciones protegidas', 'QR'],
]

export function BuyerHomeScreen({
  featuredProducts,
  nearbyStores,
  favoriteIds,
  savingFavoriteId,
  onAddToCart,
  onOpenProduct,
  onReviewProduct,
  onToggleFavorite,
  onGoCatalog,
  onExploreCategory,
}: BuyerHomeScreenProps) {
  const [activeSlide, setActiveSlide] = useState(0)
  const slide = heroSlides[activeSlide]

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % heroSlides.length)
    }, 5000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <section className="space-y-5">
      <HeroCarousel activeSlide={activeSlide} slide={slide} onGoCatalog={onGoCatalog} onSetSlide={setActiveSlide} />
      <CategoryStrip onExploreCategory={onExploreCategory} />
      <FeaturedProducts
        favoriteIds={favoriteIds}
        products={featuredProducts}
        savingFavoriteId={savingFavoriteId}
        onAddToCart={onAddToCart}
        onGoCatalog={onGoCatalog}
        onOpenProduct={onOpenProduct}
        onReviewProduct={onReviewProduct}
        onToggleFavorite={onToggleFavorite}
      />
      <NearbyStores stores={nearbyStores} onGoCatalog={onGoCatalog} />
      <BenefitsBand />
    </section>
  )
}

function HeroCarousel({
  activeSlide,
  onGoCatalog,
  onSetSlide,
  slide,
}: {
  activeSlide: number
  onGoCatalog: () => void
  onSetSlide: (index: number) => void
  slide: typeof heroSlides[number]
}) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-[#ead2bf] bg-[#fff4e6] shadow-sm shadow-[#8c3b1a]/10">
      <div
        className="absolute inset-y-0 right-0 hidden w-[66%] bg-cover bg-center md:block"
        style={{
          backgroundImage: `linear-gradient(90deg, #fff4e6 0%, rgba(255,244,230,0.92) 24%, rgba(255,244,230,0.18) 56%, rgba(255,244,230,0.02) 100%), url(${slide.image})`,
        }}
      />
      <div className="relative min-h-[310px] px-8 py-9 sm:px-12 lg:min-h-[330px]">
        <div className="max-w-[560px]">
          <h1 className="font-serif text-5xl font-black leading-tight text-[#32170d] md:text-6xl">
            {slide.title.split('\n').map((line) => <span key={line} className="block">{line}</span>)}
          </h1>
          <p className="mt-5 max-w-md text-xl font-medium leading-relaxed text-[#6f5543]">{slide.subtitle}</p>
          <button className="mt-7 rounded-lg bg-[#c7471c] px-8 py-4 font-black text-white shadow-lg shadow-[#c7471c]/25 transition hover:bg-[#9d3415]" type="button" onClick={onGoCatalog}>
            Comprar ahora
          </button>
        </div>
        <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-3">
          {heroSlides.map((item, index) => (
            <button
              key={item.title}
              aria-label={`Ver imagen ${index + 1}`}
              className={`h-3 w-3 rounded-full ${index === activeSlide ? 'bg-[#c7471c]' : 'bg-[#dfcbbb]'}`}
              type="button"
              onClick={() => onSetSlide(index)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

function CategoryStrip({ onExploreCategory }: { onExploreCategory: (category: string) => void }) {
  return (
    <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-6">
      {categoryOptions.map((category) => (
        <button
          key={category}
          className="flex items-center justify-center gap-4 rounded-full border border-[#ead2bf] bg-white px-5 py-4 font-black text-[#2b160e] shadow-sm transition hover:border-[#c7471c] hover:bg-[#fff8ef]"
          type="button"
          onClick={() => onExploreCategory(category)}
        >
          <span className="grid h-11 w-11 place-items-center rounded-full bg-[#fff4e6] text-sm text-[#c7471c]">
            {category.slice(0, 2).toUpperCase()}
          </span>
          {category}
        </button>
      ))}
    </div>
  )
}

function FeaturedProducts({
  favoriteIds,
  onAddToCart,
  onGoCatalog,
  onOpenProduct,
  onReviewProduct,
  onToggleFavorite,
  products,
  savingFavoriteId,
}: {
  favoriteIds: Set<number>
  onAddToCart: (item: BuyerProduct) => void
  onGoCatalog: () => void
  onOpenProduct: (productId: number) => void
  onReviewProduct: (productId: number) => void
  onToggleFavorite: (item: BuyerProduct) => void
  products: BuyerProduct[]
  savingFavoriteId: number | null
}) {
  return (
    <section>
      <div className="mb-3 flex items-center justify-between px-1">
        <h2 className="font-serif text-2xl font-black text-[#2f170d]">Productos destacados</h2>
        <button className="text-sm font-black text-[#6b3b24]" type="button" onClick={onGoCatalog}>Ver todos</button>
      </div>
      <div className="grid gap-5 md:grid-cols-3 xl:grid-cols-6">
        {products.map((item) => (
          <ProductCard
            key={item.producto.idProducto}
            compact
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
    </section>
  )
}

function NearbyStores({ onGoCatalog, stores }: { onGoCatalog: () => void; stores: NearbyStore[] }) {
  return (
    <section>
      <div className="mb-3 flex items-center justify-between px-1">
        <h2 className="font-serif text-2xl font-black text-[#2f170d]">Vendedores destacados cerca de ti</h2>
        <button className="text-sm font-black text-[#6b3b24]" type="button" onClick={onGoCatalog}>Ver todas en el mapa</button>
      </div>
      <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-6">
        {stores.map((store) => (
          <article key={store.idTienda} className="grid grid-cols-[92px_1fr] overflow-hidden rounded-lg border border-[#ead2bf] bg-white shadow-sm">
            <img
              className="h-full min-h-[92px] w-full object-cover"
              src={resolveImageUrl(store.imagen, apiBaseUrl)}
              alt={store.nombreTienda}
              onError={getImageErrorHandler()}
            />
            <div className="p-3">
              <h3 className="line-clamp-1 font-black text-[#2b160e]">{store.nombreTienda}</h3>
              <p className="line-clamp-1 text-sm font-semibold text-[#725848]">{store.categoria}</p>
              <div className="mt-3 flex items-center justify-between gap-2 text-xs font-black text-[#725848]">
                <span>{store.distanciaKm.toFixed(1)} km</span>
                <span>{store.rating.toFixed(1)} estrellas</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

function BenefitsBand() {
  return (
    <div className="rounded-xl border border-[#ead2bf] bg-white p-6">
      <div className="grid gap-6 md:grid-cols-3">
        {benefits.map(([title, subtitle, mark]) => (
          <div key={title} className="flex items-center gap-4">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-[#fff4e6] text-sm font-black text-[#c7471c]">{mark}</span>
            <div>
              <h3 className="font-black text-[#4a2414]">{title}</h3>
              <p className="text-sm text-[#725848]">{subtitle}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
