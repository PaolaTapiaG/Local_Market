import type { ProductoMarketplace } from '../../types/marketplace'
import { theme } from '../ui'

type ProductSummaryProps = {
  producto: ProductoMarketplace
}

export function ProductSummary({ producto }: ProductSummaryProps) {
  return (
    <div className={cx('rounded-lg p-4', theme.gradientCard)}>
      <p className="text-xs font-semibold uppercase tracking-wide text-purple-600">
        Producto seleccionado
      </p>
      <h3 className="mt-1 text-lg font-bold text-gray-900">
        {producto.nombreProducto}
      </h3>
    </div>
  )
}

import { cx } from '../ui'
