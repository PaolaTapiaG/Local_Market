import { SellerIcon } from './SellerIcon'

export type DeliveryPolicy = {
  label: string
  value: string
}

type DeliveryPoliciesCardProps = {
  policies: DeliveryPolicy[]
}

export function DeliveryPoliciesCard({ policies }: DeliveryPoliciesCardProps) {
  return (
    <section className="rounded-[18px] border border-[#e8dccb] bg-white/95 p-5 shadow-[0_16px_36px_rgba(75,56,38,0.10)]">
      <div className="mb-4 flex items-center gap-3">
        <SellerIcon className="h-5 w-5 text-[#7a4b21]" name="cart" />
        <h3 className="text-lg font-black text-[#2f2118]">Políticas de entrega</h3>
      </div>

      <div className="divide-y divide-[#eadcc8]">
        {policies.map((policy) => (
          <div key={policy.label} className="grid gap-3 py-4 text-sm sm:grid-cols-[160px_1fr_28px] sm:items-center">
            <p className="font-black text-[#4b3425]">{policy.label}</p>
            <p className="font-semibold text-[#3f2b1f] sm:text-right">{policy.value}</p>
            <button className="grid h-8 w-8 place-items-center rounded-lg text-[#7a6653] transition hover:bg-[#f1e5d5]" type="button" aria-label={`Editar ${policy.label}`}>
              <SellerIcon className="h-4 w-4" name="edit" />
            </button>
          </div>
        ))}
      </div>
    </section>
  )
}
