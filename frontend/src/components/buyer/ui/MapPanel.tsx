import { useEffect, useMemo } from 'react'
import { Circle, CircleMarker, MapContainer, Marker, Popup, TileLayer, Tooltip, ZoomControl, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import '../../../utils/leafletConfig'
import type { BuyerLocation, BuyerLocationStatus, BuyerProduct, NearbyStore } from '../types'
import { formatBs } from '../utils'
import { buildDisplayProducts, createProductIcon, type DisplayProduct } from './mapPanelHelpers'
import { GpsFallbackNotice, MapStatusOverlay } from './MapStatusOverlay'
import { StoresInRadiusCard } from './StoresInRadiusCard'
import { resolveImageUrl, getImageErrorHandler } from '../../../utils/imageUrlResolver'
import { apiBaseUrl } from '../../../services/apiClient'

interface MapPanelProps {
  stores: NearbyStore[]
  products: BuyerProduct[]
  distanceKm: number
  buyerLocation: BuyerLocation
  locationStatus: BuyerLocationStatus
}

function FitMapToProducts({
  products,
  center,
}: {
  products: DisplayProduct[]
  center: Pick<BuyerLocation, 'latitud' | 'longitud'>
}) {
  const map = useMap()
  const boundsKey = products.map((product) => `${product.displayLat.toFixed(6)},${product.displayLng.toFixed(6)}`).join('|')

  useEffect(() => {
    map.invalidateSize()
    if (products.length === 0) {
      map.setView([center.latitud, center.longitud], 13)
      return
    }

    const bounds = L.latLngBounds([
      [center.latitud, center.longitud],
      ...products.map((product) => [product.displayLat, product.displayLng] as [number, number]),
    ])
    map.fitBounds(bounds.pad(0.18), {
      animate: false,
      maxZoom: products.length === 1 ? 15 : 14,
      padding: [32, 32],
    })
  }, [boundsKey, center.latitud, center.longitud, map, products.length])

  return null
}

export function MapPanel({ stores, products, distanceKm, buyerLocation, locationStatus }: MapPanelProps) {
  const displayProducts = useMemo(() => buildDisplayProducts(products), [products])
  const nearbyStores = useMemo(() => stores.slice(0, 5), [stores])
  const storeCount = useMemo(() => new Set(products.map((product) => product.tienda.idTienda)).size, [products])

  return (
    <aside className="border-t border-[#ead2bf] bg-[#fffaf5] p-4 lg:col-span-2 2xl:col-span-1 2xl:border-t-0">
      <div className="relative h-[680px] min-h-[680px] overflow-hidden rounded-2xl border border-[#ead2bf] bg-[#edf0e5] shadow-inner shadow-[#8c3b1a]/10 2xl:sticky 2xl:top-4 2xl:h-[calc(100vh-130px)] 2xl:min-h-[760px]">
        <MapContainer
          center={[buyerLocation.latitud, buyerLocation.longitud]}
          className="h-full w-full"
          scrollWheelZoom={false}
          style={{ height: '100%', width: '100%' }}
          zoom={13}
          zoomControl={false}
        >
          <FitMapToProducts products={displayProducts} center={buyerLocation} />
          <ZoomControl position="topright" />
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <SearchRadius buyerLocation={buyerLocation} distanceKm={distanceKm} />
          <BuyerMarker buyerLocation={buyerLocation} />
          {displayProducts.map((product) => (
            <ProductMarker key={product.producto.idProducto} product={product} />
          ))}
        </MapContainer>

        <MapStatusOverlay
          storeCount={storeCount}
          productCount={displayProducts.length}
          buyerLocation={buyerLocation}
          locationStatus={locationStatus}
        />
        {buyerLocation.isFallback ? <GpsFallbackNotice locationStatus={locationStatus} /> : null}
      </div>

      <StoresInRadiusCard stores={nearbyStores} distanceKm={distanceKm} />
    </aside>
  )
}

function SearchRadius({ buyerLocation, distanceKm }: Pick<MapPanelProps, 'buyerLocation' | 'distanceKm'>) {
  return (
    <Circle
      center={[buyerLocation.latitud, buyerLocation.longitud]}
      pathOptions={{
        color: '#c7471c',
        dashArray: '8 10',
        fillColor: '#d4652f',
        fillOpacity: 0.08,
        weight: 2,
      }}
      radius={distanceKm * 1000}
    />
  )
}

function BuyerMarker({ buyerLocation }: Pick<MapPanelProps, 'buyerLocation'>) {
  return (
    <CircleMarker
      center={[buyerLocation.latitud, buyerLocation.longitud]}
      pathOptions={{
        color: '#ffffff',
        fillColor: buyerLocation.isFallback ? '#c7471c' : '#2f80ed',
        fillOpacity: 1,
        weight: 4,
      }}
      radius={buyerLocation.isFallback ? 8 : 10}
    >
      <Popup>
        <strong>{buyerLocation.isFallback ? 'Ubicacion de referencia' : 'Tu ubicacion actual'}</strong>
        <br />
        Lat. {buyerLocation.latitud.toFixed(6)}
        <br />
        Long. {buyerLocation.longitud.toFixed(6)}
        {buyerLocation.precision ? (
          <>
            <br />
            Precision: {buyerLocation.precision.toFixed(0)} m
          </>
        ) : null}
      </Popup>
    </CircleMarker>
  )
}

function ProductMarker({ product }: { product: DisplayProduct }) {
  return (
    <Marker icon={createProductIcon(product)} position={[product.displayLat, product.displayLng]}>
      <Tooltip direction="top" offset={[0, -46]} opacity={0.95}>
        <span className="font-black">{product.producto.nombreProducto}</span>
      </Tooltip>
      <Popup>
        <div className="min-w-[220px] space-y-2 text-[#2b160e]">
          <div>
            <p className="text-sm font-black">{product.producto.nombreProducto}</p>
            <p className="text-xs font-semibold text-[#725848]">{product.tienda.nombreTienda}</p>
          </div>
          <img
            className="h-28 w-full rounded-lg object-cover"
            src={resolveImageUrl(product.imagen, apiBaseUrl)}
            alt={product.producto.nombreProducto}
            onError={getImageErrorHandler()}
          />
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold text-[#725848]">{product.categoria}</span>
            <span className="font-black text-[#c7471c]">{formatBs(product.producto.precio)}</span>
          </div>
          <div className="rounded-lg bg-[#fff4e6] px-3 py-2 text-xs font-bold text-[#6b3b24]">
            A {product.distanciaKm.toFixed(1)} km de tu zona de busqueda
          </div>
        </div>
      </Popup>
    </Marker>
  )
}
