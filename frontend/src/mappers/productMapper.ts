import type { ProductoMarketplace } from '../types/marketplace'

export interface ProductApi {
  productId: string
  productName: string
  category: string
  vendorName: string
  description: string
  price: number
  currency: string
  supportsLocalDelivery: boolean
  latitude: number
  longitude: number
  distanceKm: number
  estimatedDeliveryFee: number
  deliveryWindow: string
  imageUrl: string
  tags: string[]
}

export function mapProduct(apiProduct: ProductApi): ProductoMarketplace {
  return {
    idProducto: apiProduct.productId,
    nombreProducto: apiProduct.productName,
    categoria: apiProduct.category,
    nombreArtesano: apiProduct.vendorName,
    descripcion: apiProduct.description,
    precio: apiProduct.price,
    moneda: apiProduct.currency,
    admiteEntregaLocal: apiProduct.supportsLocalDelivery,
    latitud: apiProduct.latitude,
    longitud: apiProduct.longitude,
    distanciaKm: apiProduct.distanceKm,
    costoEntregaEstimado: apiProduct.estimatedDeliveryFee,
    ventanaEntrega: apiProduct.deliveryWindow,
    imagenUrl: apiProduct.imageUrl,
    etiquetas: apiProduct.tags,
  }
}
