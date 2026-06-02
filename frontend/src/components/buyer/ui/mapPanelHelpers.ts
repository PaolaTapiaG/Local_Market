import L from 'leaflet'
import { DEFAULT_LOCATION } from '../constants'
import type { BuyerProduct } from '../types'
import { normalize } from '../utils'

export type DisplayProduct = BuyerProduct & {
  displayLat: number
  displayLng: number
  markerNumber: number
}

const CATEGORY_STYLES = [
  { match: 'ceramica', border: '#b84a1b', background: '#fff1e7', text: '#8f3516' },
  { match: 'textiles', border: '#315a2e', background: '#eef5e8', text: '#315a2e' },
  { match: 'alimentos', border: '#c98712', background: '#fff7df', text: '#805411' },
  { match: 'miel', border: '#c98712', background: '#fff7df', text: '#805411' },
  { match: 'joyeria', border: '#7b5c2e', background: '#f8efe0', text: '#5b421f' },
  { match: 'decoracion', border: '#8a4f2f', background: '#fff4ec', text: '#70371d' },
]

export function buildDisplayProducts(products: BuyerProduct[]): DisplayProduct[] {
  const groups = new Map<string, BuyerProduct[]>()
  products.forEach((product) => {
    const lat = product.tienda.latitud ?? DEFAULT_LOCATION.latitud
    const lng = product.tienda.longitud ?? DEFAULT_LOCATION.longitud
    const key = `${lat.toFixed(5)}:${lng.toFixed(5)}`
    groups.set(key, [...(groups.get(key) ?? []), product])
  })

  const displayProducts: DisplayProduct[] = []
  groups.forEach((group) => {
    group.forEach((product, index) => {
      const lat = product.tienda.latitud ?? DEFAULT_LOCATION.latitud
      const lng = product.tienda.longitud ?? DEFAULT_LOCATION.longitud
      const angle = (Math.PI * 2 * index) / Math.max(group.length, 1)
      const offset = group.length === 1 ? 0 : 0.00022 + Math.floor(index / 8) * 0.00008
      displayProducts.push({
        ...product,
        displayLat: lat + Math.cos(angle) * offset,
        displayLng: lng + Math.sin(angle) * offset,
        markerNumber: displayProducts.length + 1,
      })
    })
  })

  return displayProducts.sort((first, second) => first.distanciaKm - second.distanciaKm)
}

export function createProductIcon(product: DisplayProduct) {
  const style = getCategoryStyle(product.categoria)
  const imageUrl = getSafeImageUrl(product.imagen)
  const categoryInitial = product.categoria.trim().charAt(0).toUpperCase() || 'M'
  const imageStyle = imageUrl
    ? `background-image: linear-gradient(rgba(0,0,0,0.05), rgba(0,0,0,0.18)), url('${imageUrl}'); background-size: cover; background-position: center;`
    : `background: ${style.background};`

  return L.divIcon({
    className: 'mercado-local-product-marker',
    html: `
      <div style="position: relative; width: 56px; height: 66px;">
        <div style="position:absolute;inset:0 4px 12px 4px;border:3px solid ${style.border};border-radius:18px;${imageStyle}box-shadow:0 14px 28px rgba(74,36,20,.20);display:grid;place-items:center;overflow:hidden;">
          ${imageUrl ? '' : `<span style="font-weight:900;color:${style.text};font-size:18px;">${categoryInitial}</span>`}
          <span style="position:absolute;right:4px;top:4px;min-width:20px;height:20px;border-radius:999px;background:white;color:${style.text};display:grid;place-items:center;font-size:11px;font-weight:900;box-shadow:0 4px 10px rgba(74,36,20,.16);">${product.markerNumber}</span>
        </div>
        <div style="position:absolute;left:22px;bottom:7px;width:12px;height:12px;background:${style.border};transform:rotate(45deg);box-shadow:2px 2px 8px rgba(74,36,20,.16);"></div>
      </div>
    `,
    iconSize: [56, 66],
    iconAnchor: [28, 62],
    popupAnchor: [0, -58],
  })
}

function getCategoryStyle(category: string) {
  const normalized = normalize(category)
  return CATEGORY_STYLES.find((style) => normalized.includes(style.match)) ?? { border: '#c7471c', background: '#fff4e6', text: '#8f3516' }
}

function getSafeImageUrl(url: string | undefined) {
  const value = url?.trim()
  if (!value || (!value.startsWith('/') && !value.startsWith('http://') && !value.startsWith('https://'))) {
    return ''
  }

  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}
