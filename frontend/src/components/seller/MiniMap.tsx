import { SellerIcon } from './SellerIcon'

type MiniMapProps = {
  actionLabel?: string
  addressLines?: string[]
  className?: string
  markerLabel?: string
  title?: string
}

export function MiniMap({
  actionLabel = 'Ver en Google Maps',
  addressLines = ['Zona Sopocachi', 'La Paz, Bolivia'],
  className,
  markerLabel = 'Destino',
  title = 'La Paz, Bolivia',
}: MiniMapProps) {
  return (
    <div className={[
      'relative overflow-hidden rounded-xl border border-[#eadcc8] bg-[#f5eadc]',
      className ?? 'h-36',
    ].join(' ')}>
      <div className="absolute inset-0 opacity-80">
        <span className="absolute left-[-12%] top-[18%] h-4 w-[135%] rotate-[-18deg] bg-white/70" />
        <span className="absolute left-[-10%] top-[58%] h-5 w-[130%] rotate-[14deg] bg-white/70" />
        <span className="absolute left-[30%] top-[-20%] h-[150%] w-4 rotate-[24deg] bg-white/70" />
        <span className="absolute left-[70%] top-[-20%] h-[150%] w-3 rotate-[-8deg] bg-white/70" />
        <span className="absolute left-[42%] top-[10%] h-[110%] w-1 border-l-2 border-dashed border-[#cf5a2f]" />
      </div>
      <div className="absolute left-5 top-1/2 max-w-[58%] -translate-y-1/2 rounded-xl border border-[#eadcc8] bg-white/95 p-3 shadow-lg">
        <p className="font-black text-[#2f2118]">{title}</p>
        {addressLines.map((line) => (
          <p key={line} className="text-xs font-semibold text-[#7a6653]">{line}</p>
        ))}
        <button className="mt-2 text-xs font-black text-[#cf5a2f]" type="button">{actionLabel}</button>
      </div>
      <span className="absolute left-[72%] top-[42%] grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-[#cf5a2f] text-white shadow-lg" title={markerLabel}>
        <SellerIcon className="h-6 w-6 fill-current" name="map-pin" />
      </span>
    </div>
  )
}
