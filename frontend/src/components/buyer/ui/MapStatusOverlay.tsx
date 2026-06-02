import type { BuyerLocation, BuyerLocationStatus } from '../types'

type MapStatusOverlayProps = {
  storeCount: number
  productCount: number
  buyerLocation: BuyerLocation
  locationStatus: BuyerLocationStatus
}

export function MapStatusOverlay({ storeCount, productCount, buyerLocation, locationStatus }: MapStatusOverlayProps) {
  return (
    <div className="pointer-events-none absolute left-4 right-4 top-4 z-[401] flex items-start justify-between gap-3">
      <div className="rounded-xl bg-white/95 px-5 py-3 shadow-lg shadow-[#4a2414]/15 backdrop-blur">
        <p className="text-base font-black text-[#2b160e]">Vendedores cercanos</p>
        <p className="mt-1 text-xs font-semibold text-[#725848]">
          {storeCount} tiendas y {productCount} productos reales
        </p>
        <p
          className={[
            'mt-2 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-black',
            buyerLocation.isFallback ? 'bg-[#fff4e6] text-[#9d3415]' : 'bg-[#eef5e8] text-[#315a2e]',
          ].join(' ')}
        >
          <span
            className={[
              'h-2 w-2 rounded-full',
              locationStatus.isTracking && !buyerLocation.isFallback ? 'animate-pulse bg-[#315a2e]' : 'bg-[#c7471c]',
            ].join(' ')}
          />
          {buyerLocation.isFallback ? 'GPS pendiente' : 'GPS activo'}
        </p>
      </div>
      <div className="rounded-full bg-[#c7471c] px-4 py-2 text-xs font-black text-white shadow-lg shadow-[#c7471c]/20">
        OpenStreetMap
      </div>
    </div>
  )
}

export function GpsFallbackNotice({
  locationStatus,
}: {
  locationStatus: BuyerLocationStatus
}) {
  return (
    <div className="absolute left-4 top-32 z-[402] max-w-[330px] rounded-2xl border border-[#f1dbc8] bg-white/95 p-4 shadow-xl shadow-[#4a2414]/15 backdrop-blur">
      <p className="text-sm font-black text-[#4a2414]">Activa tu ubicacion</p>
      <p className="mt-1 text-xs font-semibold leading-5 text-[#725848]">
        Para ordenar por cercania real, permite el acceso GPS del navegador. Mientras tanto se usa una ubicacion de referencia.
      </p>
      {locationStatus.errorMessage ? (
        <p className="mt-2 rounded-lg bg-[#fff4e6] px-3 py-2 text-xs font-bold text-[#9d3415]">
          {locationStatus.errorMessage}
        </p>
      ) : null}
      <button
        className="mt-3 rounded-lg bg-[#c7471c] px-4 py-2 text-xs font-black text-white shadow-md shadow-[#c7471c]/20 transition hover:bg-[#9d3415]"
        type="button"
        onClick={locationStatus.onRetry}
      >
        Usar mi ubicacion
      </button>
    </div>
  )
}
