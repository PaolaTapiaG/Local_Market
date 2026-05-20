import { useEffect } from 'react'
import L from 'leaflet'
import { useMap } from 'react-leaflet'
import 'leaflet-routing-machine'
import 'leaflet-routing-machine/dist/leaflet-routing-machine.css'

type PuntoRuta = {
  lat: number
  lng: number
}

type RoutingMapProps = {
  origen: PuntoRuta
  destino: PuntoRuta
}

export function RoutingMap({ origen, destino }: RoutingMapProps) {
  const map = useMap()

  useEffect(() => {
    const routingControl = L.Routing.control({
      waypoints: [
        L.latLng(origen.lat, origen.lng),
        L.latLng(destino.lat, destino.lng),
      ],
      routeWhileDragging: false,
      addWaypoints: false,
      draggableWaypoints: false,
      fitSelectedRoutes: true,
      show: false,
      createMarker: () => null,
      router: L.Routing.osrmv1({
        serviceUrl: 'https://router.project-osrm.org/route/v1',
        profile: 'driving',
      }),
      lineOptions: {
        styles: [
          {
            color: '#7c3aed',
            weight: 5,
            opacity: 0.85,
          },
        ],
        extendToWaypoints: true,
        missingRouteTolerance: 10,
      },
    }).addTo(map)

    return () => {
      map.removeControl(routingControl)
    }
  }, [destino.lat, destino.lng, map, origen.lat, origen.lng])

  return null
}
