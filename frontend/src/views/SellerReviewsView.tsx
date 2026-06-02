import { SellerIcon, SellerPanelShell, type SellerPanelView } from '../components/seller'
import { useSellerData } from '../hooks/useSellerData'
import type { AuthUser } from '../types/portal'

type SellerReviewsViewProps = {
  user: AuthUser
  onLogout: () => void
  onNavigate: (view: SellerPanelView) => void
}

export function SellerReviewsView({ user, onLogout, onNavigate }: SellerReviewsViewProps) {
  const { reviews, loading, error } = useSellerData(user)

  if (loading) {
    return (
      <SellerPanelShell activeView="resenas" onLogout={onLogout} onNavigate={onNavigate}>
        <div className="flex items-center justify-center py-12">
          <p className="text-[#5f4c3a]">Cargando reseñas...</p>
        </div>
      </SellerPanelShell>
    )
  }

  if (error) {
    return (
      <SellerPanelShell activeView="resenas" onLogout={onLogout} onNavigate={onNavigate}>
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-red-800">Error: {error}</p>
        </div>
      </SellerPanelShell>
    )
  }

  const getStarRating = (rating: number) => {
    return Array.from({ length: 5 }).map((_, i) => (
      <span key={i} className={i < rating ? 'text-[#f59e0b]' : 'text-[#d1ccc4]'}>
        ★
      </span>
    ))
  }

  return (
    <SellerPanelShell activeView="resenas" onLogout={onLogout} onNavigate={onNavigate}>
      <main className="px-5 py-6 xl:px-8">
        <div className="mb-6">
          <h1 className="text-4xl font-black tracking-tight text-[#2f2118]">Reseñas</h1>
          <p className="mt-2 text-base font-medium text-[#5f4c3a]">
            Consulta la valoración que dan tus clientes sobre tu tienda y productos.
          </p>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-[18px] border border-[#e8dccb] bg-white/95 p-6">
            <p className="text-sm font-medium text-[#5f4c3a]">Calificación promedio</p>
            <p className="mt-2 flex items-center gap-2 text-3xl font-black text-[#2f2118]">
              {reviews && reviews.length > 0
                ? (reviews.reduce((sum, r) => sum + (r.calificacion || 0), 0) / reviews.length).toFixed(1)
                : '0'}
              <span className="text-lg text-[#f59e0b]">★</span>
            </p>
          </div>

          <div className="rounded-[18px] border border-[#e8dccb] bg-white/95 p-6">
            <p className="text-sm font-medium text-[#5f4c3a]">Total de reseñas</p>
            <p className="mt-2 text-3xl font-black text-[#2f2118]">{reviews?.length || 0}</p>
          </div>

          <div className="rounded-[18px] border border-[#e8dccb] bg-white/95 p-6">
            <p className="text-sm font-medium text-[#5f4c3a]">Clientes satisfechos</p>
            <p className="mt-2 text-3xl font-black text-[#315a2e]">
              {reviews ? Math.round(((reviews.filter((r) => (r.calificacion || 0) >= 4).length / reviews.length) * 100) || 0) : 0}%
            </p>
          </div>
        </div>

        <section className="space-y-4">
          {reviews && reviews.length > 0 ? (
            reviews.map((review, idx) => (
              <div key={idx} className="rounded-[18px] border border-[#e8dccb] bg-white/95 p-6 shadow-sm">
                <div className="mb-4 flex items-start justify-between">
                  <div>
                    <p className="font-black text-[#2f2118]">{review.comentario?.substring(0, 100)}...</p>
                    <div className="mt-2 flex gap-1">{getStarRating(review.calificacion || 0)}</div>
                  </div>
                  <span className="rounded-full bg-[#f5e8d8] px-3 py-1 text-xs font-black text-[#4b3425]">
                    {review.fechaResena ? new Date(review.fechaResena).toLocaleDateString() : 'Reciente'}
                  </span>
                </div>
                <p className="text-sm text-[#5f4c3a]">{review.comentario}</p>
              </div>
            ))
          ) : (
            <div className="rounded-[18px] border border-[#e8dccb] bg-white/95 p-8 text-center">
              <SellerIcon name="star" className="mx-auto mb-4 h-12 w-12 text-[#d1ccc4]" />
              <p className="font-semibold text-[#5f4c3a]">No hay reseñas todavía</p>
              <p className="mt-2 text-sm text-[#8a7966]">Las reseñas de tus clientes aparecerán aquí</p>
            </div>
          )}
        </section>
      </main>
    </SellerPanelShell>
  )
}
