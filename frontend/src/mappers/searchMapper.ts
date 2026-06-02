import type { RespuestaBusquedaMarketplace } from '../types/marketplace'
import { mapProduct, type ProductApi } from './productMapper'

export interface SearchApiResponse {
  searchOrigin: string
  items: ProductApi[]
}

export function mapSearchResponse(apiResponse: SearchApiResponse): RespuestaBusquedaMarketplace {
  return {
    origenBusqueda: apiResponse.searchOrigin,
    productos: apiResponse.items.map(mapProduct),
  }
}
