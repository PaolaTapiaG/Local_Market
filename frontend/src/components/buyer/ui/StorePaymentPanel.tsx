import type { MetodoPago, Pago } from '../../../types/portal'
import { formatBs } from '../utils'
import { getImageErrorHandler, resolveImageUrl } from '../../../utils/imageUrlResolver'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5169/api'

type StorePaymentPanelProps = {
  method?: MetodoPago
  payment?: Pago
}

export function StorePaymentPanel({ method, payment }: StorePaymentPanelProps) {
  if (!payment) {
    return (
      <div className="mt-4 rounded-lg border border-[#ead2bf] bg-[#fffaf2] p-3 text-sm font-bold text-[#725848]">
        Pago pendiente de registro para esta tienda.
      </div>
    )
  }

  const isPendingQr = method?.nombreMetodo.toLowerCase().includes('qr') && payment.estadoPago === 'PENDIENTE'

  return (
    <div className="mt-4 rounded-lg border border-[#d7ddac] bg-[#f8fbf1] p-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-black text-[#315a2e]">
            {method?.nombreMetodo ?? 'Metodo no registrado'} - {payment.estadoPago}
          </p>
          <p className="mt-1 text-sm font-semibold text-[#52682b]">
            {payment.referenciaPago ?? 'Sin referencia'} · {formatBs(payment.monto)}
          </p>
          {isPendingQr ? (
            <p className="mt-1 text-xs font-bold text-[#7a6653]">
              Esta tienda marcara el pago como aprobado cuando confirme el QR.
            </p>
          ) : null}
        </div>
        {payment.referenciaPago ? (
          <a
            className="rounded-lg border border-[#315a2e] px-3 py-2 text-sm font-black text-[#315a2e] transition hover:bg-[#eef5e8]"
            href={`${apiBaseUrl}/pagos/qr-local/comprobante?referencia=${encodeURIComponent(payment.referenciaPago)}`}
            target="_blank"
            rel="noreferrer"
          >
            Comprobante
          </a>
        ) : null}
      </div>

      {payment.codigoQr ? (
        <img
          className="mt-3 h-36 w-36 rounded-lg border border-[#d7ddac] bg-white object-contain p-2"
          src={resolveImageUrl(payment.codigoQr, apiBaseUrl)}
          alt="QR local de la tienda"
          onError={getImageErrorHandler()}
        />
      ) : null}
    </div>
  )
}
