import { SellerIcon } from './SellerIcon'

export type BestProduct = {
  amount: string
  image: string
  name: string
  units: string
}

type BestProductsCardProps = {
  products: BestProduct[]
}

export function BestProductsCard({ products }: BestProductsCardProps) {
  return (
    <section className="min-w-0 rounded-[18px] border border-[#e8dccb] bg-white/95 p-5 shadow-[0_16px_36px_rgba(75,56,38,0.10)]">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="text-lg font-black text-[#2f2118]">Productos más vendidos</h3>
        <button className="text-sm font-black text-[#cf5a2f]" type="button">Ver todos</button>
      </div>

      <div className="space-y-3">
        {products.map((product) => (
          <article key={product.name} className="grid grid-cols-[64px_1fr_auto] items-center gap-3 border-b border-[#eadcc8] pb-3 last:border-b-0 last:pb-0">
            <img
              alt={product.name}
              className="h-16 w-16 rounded-lg border border-[#eadcc8] bg-[#f7eddc] object-cover"
              src={product.image}
            />
            <div className="min-w-0">
              <h4 className="truncate text-sm font-black text-[#2f2118]">{product.name}</h4>
              <p className="mt-1 text-xs font-semibold text-[#6f5b49]">{product.units}</p>
            </div>
            <p className="whitespace-nowrap text-sm font-black text-[#2f2118]">{product.amount}</p>
          </article>
        ))}
      </div>

      <button className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-black text-[#cf5a2f] transition hover:bg-[#fbf1e5]" type="button">
        Ver todos los productos
        <SellerIcon className="h-4 w-4" name="chevron-right" />
      </button>
    </section>
  )
}
