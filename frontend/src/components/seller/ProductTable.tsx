import { ProductStatusBadge, type ProductStatus } from './ProductStatusBadge'
import { SellerIcon } from './SellerIcon'
import { StockBadge, type StockAlert } from './StockBadge'
import { resolveImageUrl, getImageErrorHandler } from '../../utils/imageUrlResolver'
import { apiBaseUrl } from '../../services/apiClient'

export type ProductTableItem = {
  category: string
  image: string
  name: string
  price: string
  sales: number
  sku: string
  status: ProductStatus
  stock: number
  stockAlert?: StockAlert
  onEdit?: (sku: string) => void
}

type ProductTableProps = {
  products: ProductTableItem[]
}

export function ProductTable({ products }: ProductTableProps) {
  return (
    <section className="min-w-0 overflow-hidden rounded-[18px] border border-[#e8dccb] bg-white/95 shadow-[0_16px_36px_rgba(75,56,38,0.10)]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] border-collapse text-left text-sm">
          <thead>
            <tr className="bg-[#f7eddc] text-xs font-black uppercase text-[#5d4635]">
              <th className="px-4 py-4">
                <input aria-label="Seleccionar todos los productos" className="h-4 w-4 accent-[#cf5a2f]" type="checkbox" />
              </th>
              <th className="px-4 py-4">Producto</th>
              <th className="px-4 py-4">Categoría</th>
              <th className="px-4 py-4">Precio</th>
              <th className="px-4 py-4">Stock</th>
              <th className="px-4 py-4">Estado</th>
              <th className="px-4 py-4">Ventas</th>
              <th className="px-4 py-4">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.sku} className="border-b border-[#eadcc8] text-[#3f2b1f] last:border-b-0">
                <td className="px-4 py-4">
                  <input aria-label={`Seleccionar ${product.name}`} className="h-4 w-4 accent-[#cf5a2f]" type="checkbox" />
                </td>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-4">
                    <img
                      alt={product.name}
                      className="h-16 w-16 rounded-lg border border-[#eadcc8] bg-[#f7eddc] object-cover"
                      src={resolveImageUrl(product.image, apiBaseUrl)}
                      onError={getImageErrorHandler()}
                    />
                    <div className="min-w-0">
                      <p className="font-black text-[#2f2118]">{product.name}</p>
                      <p className="mt-1 text-xs font-semibold text-[#7a6653]">SKU: {product.sku}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4 font-bold">{product.category}</td>
                <td className="px-4 py-4 font-black">{product.price}</td>
                <td className="px-4 py-4">
                  <p className="font-black">{product.stock}</p>
                  <StockBadge alert={product.stockAlert} />
                </td>
                <td className="px-4 py-4">
                  <ProductStatusBadge status={product.status} />
                </td>
                <td className="px-4 py-4 font-black">{product.sales}</td>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-2">
                    <button
                      aria-label={`Editar ${product.name}`}
                      className="grid h-10 w-10 place-items-center rounded-lg border border-[#eadcc8] text-[#7a3d22] transition hover:bg-[#fbf1e5]"
                      onClick={() => product.onEdit?.(product.sku)}
                      type="button"
                    >
                      <SellerIcon className="h-4 w-4" name="edit" />
                    </button>
                    <button
                      aria-label={`Más opciones para ${product.name}`}
                      className="grid h-10 w-10 place-items-center rounded-lg border border-[#eadcc8] text-[#4b3425] transition hover:bg-[#fbf1e5]"
                      type="button"
                    >
                      <SellerIcon className="h-4 w-4" name="more" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 border-t border-[#eadcc8] px-5 py-4 text-sm font-bold text-[#5f4c3a] sm:flex-row sm:items-center sm:justify-between">
        <span>Mostrando 1–5 de 25 productos</span>
        <div className="flex items-center gap-2">
          {[1, 2, 3, 4, 5].map((page) => (
            <button
              key={page}
              className={[
                'grid h-9 w-9 place-items-center rounded-lg text-sm font-black transition',
                page === 1 ? 'bg-[#f2e5d3] text-[#cf5a2f]' : 'text-[#4b3425] hover:bg-[#fbf1e5]',
              ].join(' ')}
              type="button"
            >
              {page}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
