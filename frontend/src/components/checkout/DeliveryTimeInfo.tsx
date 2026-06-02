import type { ModoEntrega, ProductoMarketplace } from '../../types/marketplace'
import { theme } from '../ui'
import { cx } from '../ui'

type DeliveryTimeInfoProps = {
  producto: ProductoMarketplace
  modoEntrega: ModoEntrega
}

export function DeliveryTimeInfo({ producto, modoEntrega }: DeliveryTimeInfoProps) {
  return (
    <div className={cx('mt-4 rounded-lg p-3 text-sm text-gray-600', theme.gradientBadge)}>
      <p className="font-semibold text-gray-700">Tiempo de entrega</p>
      <p className="mt-1">
        {modoEntrega === 'entrega'
          ? producto.ventanaEntrega
          : 'Recojo por el cliente en el punto del artesano'}
      </p>
    </div>
  )
}
