import { CircleMarker, MapContainer, Popup, TileLayer } from 'react-leaflet'
import { RoutingMap } from '../../RoutingMap'

type RoutePoint = {
  lat: number
  lng: number
}

type OrderRouteMapProps = {
  mode: 'DELIVERY' | 'RECOJO_EN_TIENDA'
  storeName: string
  buyerLabel?: string
  distanceKm?: number
  origin: RoutePoint
  destination: RoutePoint
}

export function OrderRouteMap({
  mode,
  storeName,
  buyerLabel = 'Tu ubicacion',
  distanceKm,
  origin,
  destination,
}: OrderRouteMapProps) {
  const isPickup = mode === 'RECOJO_EN_TIENDA'
  const startLabel = isPickup ? buyerLabel : storeName
  const endLabel = isPickup ? storeName : buyerLabel
  const centerLat = (origin.lat + destination.lat) / 2
  const centerLng = (origin.lng + destination.lng) / 2

  return (
    <div className="relative min-h-64 overflow-hidden rounded-xl border border-[#ead2bf] bg-[#eef3e5]">
      <MapContainer center={[centerLat, centerLng]} className="h-72 w-full" zoom={13} scrollWheelZoom={false}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <RoutingMap origen={origin} destino={destination} />
        <RouteMarker label={startLabel} point={origin} tone="start" />
        <RouteMarker label={endLabel} point={destination} tone="end" />
      </MapContainer>
      <div className="absolute left-4 top-4 rounded-lg bg-white/95 px-3 py-2 text-xs font-black text-[#4a2414] shadow">
        Sale: {startLabel}
      </div>
      <div className="absolute right-4 top-4 rounded-lg bg-[#fff4e6]/95 px-3 py-2 text-xs font-black text-[#8a3f21] shadow">
        Destino: {endLabel}
      </div>
      <div className="absolute bottom-4 left-4 rounded-lg bg-white/95 px-3 py-2 text-xs font-bold text-[#315a2e] shadow">
        {isPickup ? 'Ruta para recoger' : 'Conductor en camino'}
        {distanceKm ? ` - ${distanceKm.toFixed(1)} km` : ''}
      </div>
    </div>
  )
}

function RouteMarker({ label, point, tone }: { label: string; point: RoutePoint; tone: 'start' | 'end' }) {
  const pathOptions = tone === 'start'
    ? { color: '#315a2e', fillColor: '#2f855a', fillOpacity: 0.8, weight: 3 }
    : { color: '#c7471c', fillColor: '#f87171', fillOpacity: 0.8, weight: 3 }

  return (
    <CircleMarker center={[point.lat, point.lng]} pathOptions={pathOptions} radius={10}>
      <Popup>{label}</Popup>
    </CircleMarker>
  )
}
