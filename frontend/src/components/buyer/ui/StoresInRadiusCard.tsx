import type { NearbyStore } from '../types'
import { resolveImageUrl, getImageErrorHandler } from '../../../utils/imageUrlResolver'
import { apiBaseUrl } from '../../../services/apiClient'

type StoresInRadiusCardProps = {
  stores: NearbyStore[]
  distanceKm: number
}

export function StoresInRadiusCard({ stores, distanceKm }: StoresInRadiusCardProps) {
  return (
    <div className="mt-4 rounded-2xl border border-[#ead2bf] bg-white p-4 shadow-lg shadow-[#4a2414]/12">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <p className="text-sm font-black text-[#2b160e]">Tiendas en tu radio</p>
          <p className="text-xs font-semibold text-[#725848]">Hasta {distanceKm} km desde tu ubicacion</p>
        </div>
        <span className="rounded-full bg-[#eef5e8] px-3 py-1 text-xs font-black text-[#315a2e]">
          {stores.length} cerca
        </span>
      </div>
      <div className="space-y-3">
        {stores.map((store) => (
          <div key={store.idTienda} className="flex items-center justify-between gap-3 text-sm">
            <div className="flex min-w-0 items-center gap-3">
              <img
                className="h-9 w-9 rounded-full border border-[#ead2bf] object-cover"
                src={resolveImageUrl(store.imagen, apiBaseUrl)}
                alt={store.nombreTienda}
                onError={getImageErrorHandler()}
              />
              <div className="min-w-0">
                <p className="truncate font-black text-[#2b160e]">{store.nombreTienda}</p>
                <p className="truncate text-xs font-semibold text-[#725848]">{store.categoria}</p>
              </div>
            </div>
            <span className="shrink-0 font-bold text-[#725848]">{store.distanciaKm.toFixed(1)} km</span>
          </div>
        ))}
      </div>
      <button className="mt-4 flex w-full items-center justify-between border-t border-[#ead2bf] pt-4 text-sm font-black text-[#4a2414]" type="button">
        Ver todos los vendedores
        <span aria-hidden="true">›</span>
      </button>
    </div>
  )
}
