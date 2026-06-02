import type { BuyerMarketplaceViewProps, BuyerProduct } from '../types'
import { formatBs } from '../utils'
import { ReviewForm } from './ReviewForm'
import { resolveImageUrl, getImageErrorHandler } from '../../../utils/imageUrlResolver'
import { apiBaseUrl } from '../../../services/apiClient'

type ProductDetailPanelProps = {
  product: BuyerProduct
  activeTab: string
  reviews: BuyerMarketplaceViewProps['data']['resenas']
  isFavorite: boolean
  onTabChange: (tab: string) => void
  onGoBack: () => void
  onToggleFavorite: () => void
  onAddToCart: (quantity: number) => void
  onCreateReview: (payload: {
    idProducto?: number
    idTienda?: number
    calificacion: number
    comentario: string
  }) => Promise<void>
  canReview: boolean
}

export function ProductDetailPanel(props: ProductDetailPanelProps) {
  const { product, activeTab, onGoBack, onAddToCart, onTabChange } = props

  return (
    <section className="rounded-xl border border-[#ead2bf] bg-white p-6 shadow-sm shadow-[#8c3b1a]/8">
      <button className="font-black text-[#8a3f21]" type="button" onClick={onGoBack}>
        Volver al catalogo
      </button>
      <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <img
          className="aspect-square w-full rounded-xl border border-[#ead2bf] object-cover"
          src={resolveImageUrl(product.imagen, apiBaseUrl)}
          alt={product.producto.nombreProducto}
          onError={getImageErrorHandler()}
        />
        <div>
          <DetailHeader {...props} />
          <p className="mt-5 text-4xl font-black text-[#c7471c]">{formatBs(product.producto.precio)}</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button
              className="rounded-xl bg-[#c7471c] px-6 py-4 font-black text-white transition hover:bg-[#9d3415]"
              type="button"
              onClick={() => onAddToCart(1)}
            >
              Agregar al carrito
            </button>
            <button
              className="rounded-xl border border-[#ead2bf] bg-white px-6 py-4 font-black text-[#4a2414] transition hover:bg-[#fff4e6]"
              type="button"
              onClick={() => onTabChange('Resenas')}
            >
              Dejar resena
            </button>
          </div>
          <ProductTabs {...props} activeTab={activeTab} />
        </div>
      </div>
    </section>
  )
}

function DetailHeader({
  product,
  isFavorite,
  onToggleFavorite,
}: Pick<ProductDetailPanelProps, 'product' | 'isFavorite' | 'onToggleFavorite'>) {
  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-black text-[#c7471c]">{product.categoria}</p>
          <h1 className="mt-1 text-3xl font-black text-[#4a2414]">{product.producto.nombreProducto}</h1>
          <p className="mt-1 font-semibold text-[#725848]">{product.tienda.nombreTienda}</p>
        </div>
        <button
          className="rounded-xl border border-[#ead2bf] px-4 py-3 font-black text-[#4a2414] transition hover:bg-[#fff4e6]"
          type="button"
          onClick={onToggleFavorite}
        >
          {isFavorite ? 'Favorito' : 'Guardar'}
        </button>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm font-semibold text-[#725848]">
        <span>{product.rating > 0 ? `${product.rating.toFixed(1)} / 5` : 'Sin calificacion'}</span>
        <span>{product.reviews} resenas</span>
        <span>{product.distanciaKm.toFixed(1)} km de ti</span>
      </div>
    </>
  )
}

function ProductTabs(props: ProductDetailPanelProps) {
  const { product, activeTab, onTabChange } = props
  const tabs = ['Descripcion', 'Detalles', 'Resenas']

  return (
    <div className="mt-6 border-t border-[#ead2bf] pt-5">
      <div className="flex gap-3">
        {tabs.map((tab) => (
          <button
            key={tab}
            className={`rounded-lg px-4 py-2 font-black ${
              activeTab === tab ? 'bg-[#4a2414] text-white' : 'bg-[#fff4e6] text-[#4a2414]'
            }`}
            type="button"
            onClick={() => onTabChange(tab)}
          >
            {tab}
          </button>
        ))}
      </div>
      <div className="mt-5 text-sm font-semibold leading-6 text-[#725848]">
        {activeTab === 'Descripcion' ? product.producto.descripcion || 'Sin descripcion registrada.' : null}
        {activeTab === 'Detalles' ? <ProductFacts product={product} /> : null}
        {activeTab === 'Resenas' ? <ReviewSection {...props} /> : null}
      </div>
    </div>
  )
}

function ProductFacts({ product }: { product: BuyerProduct }) {
  return (
    <div className="space-y-2">
      <p>Unidad: {product.producto.unidadMedida || 'unidad'}</p>
      <p>Stock: {product.producto.stock}</p>
      <p>Ubicacion: {product.tienda.direccionTexto}</p>
    </div>
  )
}

function ReviewSection({ product, reviews, canReview, onCreateReview }: ProductDetailPanelProps) {
  return (
    <div className="space-y-3">
      <ReviewForm
        canReview={canReview}
        onSubmit={(calificacion, comentario) =>
          onCreateReview({
            idProducto: product.producto.idProducto,
            idTienda: product.tienda.idTienda,
            calificacion,
            comentario,
          })
        }
      />
      {reviews.length > 0 ? (
        reviews.map((review) => (
          <div key={review.idResena} className="rounded-lg border border-[#ead2bf] p-4">
            <p className="font-black text-[#2b160e]">{review.calificacion} / 5</p>
            <p className="mt-1">{review.comentario || 'Sin comentario.'}</p>
          </div>
        ))
      ) : (
        <p>Este producto todavia no tiene resenas registradas en PostgreSQL.</p>
      )}
    </div>
  )
}
