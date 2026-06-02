import { useEffect, useState } from 'react'
import { Polyline, useMap } from 'react-leaflet'
import '../utils/leafletConfig'

type PuntoRuta = {
  lat: number
  lng: number
}

type RoutingMapProps = {
  origen: PuntoRuta
  destino: PuntoRuta
}

type RouteResponse = {
  routes?: Array<{
    geometry?: {
      coordinates?: Array<[number, number]>
    }
  }>
}

export function RoutingMap({ origen, destino }: RoutingMapProps) {
  const map = useMap()
  const [positions, setPositions] = useState<Array<[number, number]>>([
    [origen.lat, origen.lng],
    [destino.lat, destino.lng],
  ])

  useEffect(() => {
    const controller = new AbortController()
    const serviceUrl = `https://router.project-osrm.org/route/v1/driving/${origen.lng},${origen.lat};${destino.lng},${destino.lat}?overview=full&geometries=geojson`

    async function loadRoute() {
      try {
        const response = await fetch(serviceUrl, { signal: controller.signal })
        const data = await response.json() as RouteResponse
        const coordinates = data.routes?.[0]?.geometry?.coordinates
        const routePositions = coordinates?.map(([lng, lat]) => [lat, lng] as [number, number])

        if (routePositions && routePositions.length > 1) {
          setPositions(routePositions)
          map.fitBounds(routePositions, { padding: [30, 30] })
          return
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          console.warn('No se pudo calcular la ruta OSRM, se dibuja una linea de referencia.', error)
        }
      }

      const fallbackPositions: Array<[number, number]> = [
        [origen.lat, origen.lng],
        [destino.lat, destino.lng],
      ]
      setPositions(fallbackPositions)
      map.fitBounds(fallbackPositions, { padding: [30, 30] })
    }

    void loadRoute()

    return () => {
      controller.abort()
    }
  }, [destino.lat, destino.lng, map, origen.lat, origen.lng])

  return (
    <Polyline
      pathOptions={{
        color: '#7c3aed',
        opacity: 0.85,
        weight: 5,
      }}
      positions={positions}
    />
  )
}
