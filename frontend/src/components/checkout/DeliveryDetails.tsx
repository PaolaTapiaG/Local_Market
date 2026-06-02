import { formatMoney } from '../../utils/formatters'
import type { ModoEntrega, ProductoMarketplace } from '../../types/marketplace'
import { DetailRow } from '../ui'

type DeliveryDetailsProps = {
  producto: ProductoMarketplace
  direccion: string
  modoEntrega: ModoEntrega
  costoEntrega: number
}

export function DeliveryDetails({
  producto,
  direccion,
  modoEntrega,
  costoEntrega,
}: DeliveryDetailsProps) {
  return (
    <div className="space-y-3">
      <DetailRow label="Vendedor" value={producto.nombreArtesano} />
      <DetailRow
        label={modoEntrega === 'entrega' ? 'Direccion de entrega' : 'Punto de recojo'}
        value={modoEntrega === 'entrega' ? direccion || 'No especificada' : producto.nombreArtesano}
      />
      <DetailRow
        label="Distancia estimada"
        value={`${producto.distanciaKm.toFixed(2)} km`}
      />
      <DetailRow
        label="Costo de entrega"
        value={modoEntrega === 'entrega' ? `${formatMoney(costoEntrega)} BOB` : '0 BOB'}
      />
    </div>
  )
}
