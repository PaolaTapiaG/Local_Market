import * as L from 'leaflet'

declare module 'leaflet' {
  namespace Routing {
    interface RoutingControlOptions {
      waypoints?: L.LatLng[]
      router?: Router
      plan?: Plan
      geocoder?: Geocoder
      addWaypoints?: boolean
      routeWhileDragging?: boolean
      draggableWaypoints?: boolean
      fitSelectedRoutes?: boolean | string
      showAlternatives?: boolean
      altLineOptions?: LineOptions
      lineOptions?: LineOptions
      createMarker?: (i: number, waypoint: Waypoint, n: number) => L.Marker | undefined | null
      show?: boolean
      collapsible?: boolean
      position?: 'topleft' | 'topright' | 'bottomleft' | 'bottomright'
      autoRoute?: boolean
      routeLine?: (route: IRoute, options: LineOptions) => L.LayerGroup
      containerClassName?: string
      alternativeClassName?: string
      addWaypointsClassName?: string
      stepClassName?: string
      language?: string
      units?: 'metric' | 'imperial'
      maxGeocoderTolerance?: number
      serviceUrl?: string
      useZoomParameter?: boolean
      showError?: boolean
      waypointMode?: 'connect' | 'snap'
    }

    interface LineOptions {
      styles?: L.PathOptions[]
      missingRouteStyles?: L.PathOptions[]
      addWaypoints?: boolean
      extendToWaypoints?: boolean
    }

    interface Waypoint {
      latLng: L.LatLng
      name?: string
      options?: L.MarkerOptions
    }

    interface IRoute {
      name?: string
      coordinates?: L.LatLng[]
      waypoints?: L.LatLng[]
      inputWaypoints?: Waypoint[]
      instructions?: IInstruction[]
      summary?: IRouteSummary
      properties?: { [key: string]: any }
    }

    interface IInstruction {
      text: string
      distance: number
      time: number
      direction?: string
      type?: string
      road?: string
      index?: number
      exit?: number
    }

    interface IRouteSummary {
      totalDistance: number
      totalTime: number
    }

    interface Router {
      route(waypoints: Waypoint[], callback: (err?: Error, routes?: IRoute[]) => void, context?: any): void
    }

    interface Plan {
      setWaypoints(waypoints: L.LatLng[]): Plan
      spliceWaypoints(index: number, waypointsToRemove: number, ...waypoints: L.LatLng[]): Waypoint[]
    }

    interface Geocoder {
      geocode(query: string, cb: (results: GeocoderResult[]) => void, context?: any): void
      reverse?(location: L.LatLngLiteral, scale: number, cb: (results: GeocoderResult[]) => void, context?: any): void
    }

    interface GeocoderResult {
      name: string
      bbox: L.LatLngBounds
      center: L.LatLng
    }

    interface OSRMOptions {
      serviceUrl?: string
      timeout?: number
      profile?: string
      language?: string
      polylinePrecision?: number
      useHints?: boolean
      routingOptions?: { [key: string]: any }
      suppressDemoServerWarning?: boolean
    }

    function control(options?: RoutingControlOptions): L.Control & {
      getRouter(): Router
      getPlan(): Plan
      setWaypoints(waypoints: L.LatLng[]): Control
      spliceWaypoints(index: number, waypointsToRemove: number, ...waypoints: L.LatLng[]): Waypoint[]
      getWaypoints(): Waypoint[]
      route(): void
      hide(): void
      show(): void
    }

    function osrmv1(options?: OSRMOptions): Router
    function plan(waypoints: L.LatLng[], options?: any): Plan
    function line(route: IRoute, options?: LineOptions): L.LayerGroup

    type Control = ReturnType<typeof control>
  }
}

declare module 'leaflet-routing-machine' {
  import * as L from 'leaflet'
  export = L.Routing
}
