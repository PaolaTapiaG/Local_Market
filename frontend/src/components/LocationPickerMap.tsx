import { useEffect } from 'react'
import { CircleMarker, MapContainer, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import '../utils/leafletConfig'

type LocationPickerMapProps = {
  latitud: number
  longitud: number
  onChange: (location: { latitud: number; longitud: number }) => void
}

function MapClickHandler({ onChange }: Pick<LocationPickerMapProps, 'onChange'>) {
  useMapEvents({
    click(event) {
      onChange({
        latitud: event.latlng.lat,
        longitud: event.latlng.lng,
      })
    },
  })

  return null
}

function Recenter({ latitud, longitud }: Omit<LocationPickerMapProps, 'onChange'>) {
  const map = useMap()

  useEffect(() => {
    map.setView([latitud, longitud], map.getZoom())
  }, [latitud, longitud, map])

  return null
}

export function LocationPickerMap({ latitud, longitud, onChange }: LocationPickerMapProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-purple-200">
      <MapContainer center={[latitud, longitud]} className="h-72 w-full" zoom={15}>
        <Recenter latitud={latitud} longitud={longitud} />
        <MapClickHandler onChange={onChange} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <CircleMarker
          center={[latitud, longitud]}
          pathOptions={{
            color: '#6d28d9',
            fillColor: '#a78bfa',
            fillOpacity: 0.9,
            weight: 3,
          }}
          radius={12}
        >
          <Popup>
            <strong>Ubicacion de venta</strong>
            <br />
            Lat: {latitud.toFixed(5)}
            <br />
            Lon: {longitud.toFixed(5)}
          </Popup>
        </CircleMarker>
      </MapContainer>
      <div className="bg-purple-50 px-4 py-3 text-sm font-semibold text-purple-700">
        Haz clic en el mapa para marcar la ubicacion exacta de tu tienda o punto de entrega.
      </div>
    </div>
  )
}
