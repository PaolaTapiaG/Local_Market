import type { ProductoMarketplace } from '../types/marketplace'
import { Badge, SectionHeader, cx } from './ui'

type PanelProductosCercanosProps = {
  productos: ProductoMarketplace[]
  cargando: boolean
  idProductoSeleccionado: string | null
  onSeleccionar: (producto: ProductoMarketplace) => void
}

export function PanelProductosCercanos({
  productos,
  cargando,
  idProductoSeleccionado,
  onSeleccionar,
}: PanelProductosCercanosProps) {
  return (
    <div>
      <SectionHeader
        title="Productos cercanos"
        action={<Badge variant="light">{productos.length} disponibles</Badge>}
      />

      {cargando ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="mb-3 inline-block h-10 w-10 animate-spin rounded-full border-4 border-purple-200 border-t-purple-600"></div>
            <p className="text-gray-500">Cargando productos cercanos...</p>
          </div>
        </div>
      ) : productos.length === 0 ? (
        <div className="rounded-lg border-2 border-dashed border-purple-200 bg-purple-50 px-6 py-12 text-center">
          <p className="text-gray-600">No hay productos cercanos en este momento</p>
        </div>
      ) : (
        <div className="space-y-4">
          {productos.map((producto) => (
            <ProductCard
              key={producto.idProducto}
              producto={producto}
              isSelected={idProductoSeleccionado === producto.idProducto}
              onClick={() => onSeleccionar(producto)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function ProductCard({
  producto,
  isSelected,
  onClick,
}: {
  producto: ProductoMarketplace
  isSelected: boolean
  onClick: () => void
}) {
  return (
    <article
      className={cx(
        'group cursor-pointer overflow-hidden rounded-xl border-2 transition-all duration-200',
        isSelected
          ? 'border-purple-600 bg-purple-50 shadow-lg shadow-purple-600/20'
          : 'border-purple-200/50 bg-white hover:border-purple-300 hover:shadow-md hover:shadow-purple-600/10',
      )}
      onClick={onClick}
    >
      <div className="grid gap-4 p-4 md:grid-cols-[140px_1fr]">
        <div className="relative overflow-hidden rounded-lg bg-linear-to-br from-purple-100 to-purple-50">
          <img
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
            src={producto.imagenUrl}
            alt={producto.nombreProducto}
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/10 to-transparent"></div>
        </div>

        <div className="flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1">
              <Badge className="mb-2">{producto.categoria}</Badge>
              <h3 className="text-lg font-bold text-gray-900 line-clamp-2">
                {producto.nombreProducto}
              </h3>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-2xl font-bold text-purple-600">
                {producto.precio}
              </p>
              <p className="text-xs text-gray-500">{producto.moneda}</p>
            </div>
          </div>

          <p className="text-sm text-gray-600 line-clamp-2">
            {producto.descripcion}
          </p>

          <div className="flex flex-wrap items-center gap-2 border-t border-purple-200/50 pt-3 text-xs text-gray-600">
            <span className="font-medium text-gray-700">{producto.nombreArtesano}</span>
            <span>-</span>
            <span>{producto.distanciaKm.toFixed(1)} km</span>
            <span>-</span>
            <span>{producto.ventanaEntrega}</span>
          </div>

          {producto.etiquetas.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {producto.etiquetas.slice(0, 2).map((etiqueta) => (
                <span
                  key={etiqueta}
                  className="rounded-full bg-linear-to-r from-purple-100 to-purple-50 px-2 py-1 text-xs font-medium text-purple-700"
                >
                  {etiqueta}
                </span>
              ))}
              {producto.etiquetas.length > 2 && (
                <span className="rounded-full bg-purple-100 px-2 py-1 text-xs font-medium text-purple-700">
                  +{producto.etiquetas.length - 2}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  )
}

export const NearbyProductsPanel = PanelProductosCercanos
