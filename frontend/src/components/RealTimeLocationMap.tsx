import { useEffect, useRef, useState } from 'react'
import {
  CircleMarker,
  MapContainer,
  Popup,
  TileLayer,
  useMap,
} from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { RoutingMap } from './RoutingMap'
import { Badge, SectionHeader } from './ui'

export type UbicacionTiempoReal = {
  latitud: number
  longitud: number
  precision?: number
}

type ProductoUbicado = {
  id: string
  nombre: string
  nombreArtesano: string
  latitud: number
  longitud: number
}

type MapaUbicacionTiempoRealProps = {
  productos?: ProductoUbicado[]
  idProductoSeleccionado?: string | null
  mostrarRuta?: boolean
  onCambiarUbicacion?: (ubicacion: UbicacionTiempoReal) => void
}

const ubicacionPredeterminada: UbicacionTiempoReal = {
  latitud: -21.5355,
  longitud: -64.7296,
}

function RecentrarMapa({ ubicacion }: { ubicacion: UbicacionTiempoReal }) {
  const map = useMap()

  useEffect(() => {
    map.setView([ubicacion.latitud, ubicacion.longitud], 15)
  }, [ubicacion.latitud, ubicacion.longitud, map])

  return null
}

export function MapaUbicacionTiempoReal({
  productos = [],
  idProductoSeleccionado = null,
  mostrarRuta = false,
  onCambiarUbicacion,
}: MapaUbicacionTiempoRealProps) {
  const [ubicacionUsuario, setUbicacionUsuario] = useState<UbicacionTiempoReal>(ubicacionPredeterminada)
  const [error, setError] = useState('')
  const onCambiarUbicacionRef = useRef(onCambiarUbicacion)
  const productoSeleccionado = productos.find((producto) => producto.id === idProductoSeleccionado)

  useEffect(() => {
    onCambiarUbicacionRef.current = onCambiarUbicacion
  }, [onCambiarUbicacion])

  useEffect(() => {
    if (!navigator.geolocation) {
      setError('Tu navegador no soporta geolocalizacion.')
      return
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const ubicacionActual: UbicacionTiempoReal = {
          latitud: position.coords.latitude,
          longitud: position.coords.longitude,
          precision: position.coords.accuracy,
        }

        setUbicacionUsuario(ubicacionActual)
        onCambiarUbicacionRef.current?.(ubicacionActual)
      },
      () => {
        setError('No se pudo obtener la ubicacion. Revisa los permisos del navegador.')
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 10000,
      },
    )

    return () => {
      navigator.geolocation.clearWatch(watchId)
    }
  }, [])

  return (
    <section>
      <SectionHeader
        title="Mapa en tiempo real"
        action={<Badge variant="purple">OpenStreetMap</Badge>}
      />

      {error ? (
        <div className="mb-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-red-700">
          {error}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-2xl border-2 border-purple-200/40 shadow-lg shadow-purple-600/10">
        <MapContainer
          center={[ubicacionUsuario.latitud, ubicacionUsuario.longitud]}
          zoom={15}
          className="h-150 w-full"
        >
          <RecentrarMapa ubicacion={ubicacionUsuario} />

          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <CircleMarker
            center={[ubicacionUsuario.latitud, ubicacionUsuario.longitud]}
            pathOptions={{
              color: '#7c3aed',
              fillColor: '#a78bfa',
              fillOpacity: 0.9,
              weight: 3,
            }}
            radius={12}
          >
            <Popup className="rounded-lg">
              <div className="space-y-1 text-sm">
                <div className="font-bold text-purple-700">Tu ubicacion</div>
                <div className="text-gray-600">
                  Lat: {ubicacionUsuario.latitud.toFixed(4)}
                </div>
                <div className="text-gray-600">
                  Lon: {ubicacionUsuario.longitud.toFixed(4)}
                </div>
                {ubicacionUsuario.precision ? (
                  <div className="text-gray-500">
                    +/- {ubicacionUsuario.precision.toFixed(0)}m
                  </div>
                ) : null}
              </div>
            </Popup>
          </CircleMarker>

          {mostrarRuta && productoSeleccionado ? (
            <RoutingMap
              origen={{
                lat: ubicacionUsuario.latitud,
                lng: ubicacionUsuario.longitud,
              }}
              destino={{
                lat: productoSeleccionado.latitud,
                lng: productoSeleccionado.longitud,
              }}
            />
          ) : null}

          {productos.map((producto) => (
            <CircleMarker
              key={producto.id}
              center={[producto.latitud, producto.longitud]}
              pathOptions={{
                color: producto.id === idProductoSeleccionado ? '#4c1d95' : '#6d28d9',
                fillColor: producto.id === idProductoSeleccionado ? '#8b5cf6' : '#c4b5fd',
                fillOpacity: 0.85,
                weight: producto.id === idProductoSeleccionado ? 4 : 2,
              }}
              radius={producto.id === idProductoSeleccionado ? 12 : 10}
            >
              <Popup className="rounded-lg">
                <div className="space-y-1 text-sm">
                  <div className="font-bold text-purple-700">{producto.nombre}</div>
                  <div className="text-gray-600">{producto.nombreArtesano}</div>
                  <div className="mt-2 text-xs text-gray-500">
                    Lat: {producto.latitud.toFixed(4)}
                    <br />
                    Lon: {producto.longitud.toFixed(4)}
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>

      {productos.length > 0 && (
        <div className="mt-4 flex items-center justify-between rounded-lg bg-purple-50 px-4 py-3">
          <div className="text-sm text-gray-600">
            <span className="font-semibold text-gray-900">{productos.length}</span> productos cercanos
          </div>
          <div className="flex flex-wrap gap-3 text-xs">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-purple-400"></div>
              <span className="text-gray-600">Tu ubicacion</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-purple-300"></div>
              <span className="text-gray-600">Producto</span>
            </div>
            {mostrarRuta && productoSeleccionado ? (
              <div className="flex items-center gap-2">
                <div className="h-0.5 w-5 bg-purple-600"></div>
                <span className="text-gray-600">Ruta por calles</span>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </section>
  )
}

export const RealTimeLocationMap = MapaUbicacionTiempoReal
export type RealtimeLocation = UbicacionTiempoReal
