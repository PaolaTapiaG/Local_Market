import type { CartGroup } from '../types'
import { formatBs } from '../utils'
import { apiBaseUrl } from '../../../services/apiClient'
import { getImageErrorHandler, resolveImageUrl } from '../../../utils/imageUrlResolver'

interface IncludedStoresCardProps {
  groups: CartGroup[]
}

export function IncludedStoresCard({ groups }: IncludedStoresCardProps) {
  const total = groups.reduce(
    (sum, group) =>
      sum + group.items.reduce((storeSum, item) => storeSum + item.producto.precio * item.quantity, 0),
    0,
  )

  return (
    <section className="rounded-xl border border-[#ead2bf] bg-white p-5 shadow-sm shadow-[#8c3b1a]/8">
      <h3 className="font-black text-[#2b160e]">Tiendas incluidas en tu compra</h3>
      <div className="mt-4 divide-y divide-[#ead2bf]">
        {groups.map((group) => {
          const image = group.items[0]?.imagen ?? '/productos/sin-imagen.svg'
          const subtotal = group.items.reduce(
            (sum, item) => sum + item.producto.precio * item.quantity,
            0,
          )

          return (
            <div key={group.store.idTienda} className="flex items-center justify-between gap-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <img
                  className="h-11 w-11 rounded-lg border border-[#ead2bf] object-cover"
                  src={resolveImageUrl(image, apiBaseUrl)}
                  alt={group.store.nombreTienda}
                  onError={getImageErrorHandler()}
                />
                <div className="min-w-0">
                  <p className="truncate font-black text-[#2b160e]">{group.store.nombreTienda}</p>
                  <p className="truncate text-xs font-semibold text-[#725848]">{group.store.direccionTexto}</p>
                </div>
              </div>
              <span className="shrink-0 font-black text-[#2b160e]">
                {formatBs(subtotal)}
              </span>
            </div>
          )
        })}
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-[#ead2bf] pt-4">
        <span className="font-black text-[#2b160e]">Total ({groups.length} tiendas)</span>
        <span className="text-xl font-black text-[#c7471c]">{formatBs(total)}</span>
      </div>
    </section>
  )
}
