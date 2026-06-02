import { SellerIcon } from './SellerIcon'

export type LowInventoryItem = {
  image: string
  name: string
  units: number
}

type InventoryLowCardProps = {
  items: LowInventoryItem[]
}

export function InventoryLowCard({ items }: InventoryLowCardProps) {
  return (
    <section className="min-w-0 rounded-[18px] border border-[#e8dccb] bg-white/95 p-5 shadow-[0_16px_36px_rgba(75,56,38,0.10)]">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 text-lg font-black text-[#2f2118]">
          <SellerIcon className="h-5 w-5 fill-[#cf5a2f] text-[#cf5a2f]" name="warning" />
          Inventario bajo
        </h3>
        <button className="text-sm font-black text-[#cf5a2f]" type="button">Ver todos</button>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <article key={item.name} className="grid grid-cols-[42px_1fr_auto] items-center gap-3">
            <img alt="" className="h-10 w-10 rounded-lg border border-[#eadcc8] bg-[#f7eddc] object-cover" src={item.image} />
            <p className="font-bold text-[#2f2118]">{item.name}</p>
            <p className="font-black text-[#cf5a2f]">{item.units} unidades</p>
          </article>
        ))}
      </div>

      <button className="mt-5 w-full border-t border-[#eadcc8] pt-4 text-sm font-black text-[#cf5a2f]" type="button">
        Gestionar inventario
      </button>
    </section>
  )
}
