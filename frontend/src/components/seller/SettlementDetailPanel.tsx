import { SellerIcon } from './SellerIcon'
import { openPaymentDocument } from '../../utils/paymentDocuments'

export type SettlementSummaryRow = {
  label: string
  tone?: 'negative' | 'strong' | 'total'
  value: string
}

export type SettlementDetail = {
  account: {
    bank: string
    holder: string
    number: string
    type: string
  }
  estimatedAmount: string
  documentReference?: string
  nextDate: string
  note: string
  summary: SettlementSummaryRow[]
}

type SettlementDetailPanelProps = {
  detail: SettlementDetail
}

export function SettlementDetailPanel({ detail }: SettlementDetailPanelProps) {
  return (
    <aside className="h-fit rounded-[18px] border border-[#e8dccb] bg-white/95 p-5 shadow-[0_16px_36px_rgba(75,56,38,0.10)] xl:sticky xl:top-28">
      <h3 className="text-xl font-black text-[#53602f]">Detalle de liquidación</h3>

      <div className="mt-4 rounded-xl border border-[#eadcc8] bg-[#fffaf2] p-4">
        <p className="text-sm font-black text-[#4b3425]">Cuenta de destino</p>
        <div className="mt-3 flex gap-3">
          <SellerIcon className="h-8 w-8 shrink-0 text-[#7a4b21]" name="home" />
          <div className="text-sm font-semibold text-[#3f2b1f]">
            <p className="font-black">{detail.account.bank}</p>
            <p>{detail.account.type}: {detail.account.number}</p>
            <p>Titular: {detail.account.holder}</p>
          </div>
        </div>
      </div>

      <div className="mt-4 border-b border-[#eadcc8] pb-4">
        <p className="text-sm font-black text-[#4b3425]">Próxima liquidación</p>
        <div className="mt-3 flex gap-3">
          <SellerIcon className="h-7 w-7 shrink-0 text-[#7a4b21]" name="calendar" />
          <div>
            <p className="text-sm font-black text-[#3f2b1f]">{detail.nextDate}</p>
            <p className="mt-1 text-sm font-black text-[#536b25]">{detail.estimatedAmount} estimado</p>
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-3 border-b border-[#eadcc8] pb-4">
        <p className="text-sm font-black text-[#4b3425]">Descargas</p>
        <button
          className="inline-flex items-center justify-center gap-3 rounded-xl border border-[#7d8a43] bg-white px-4 py-3 text-sm font-black text-[#53602f] transition hover:bg-[#f4f7e5] disabled:opacity-50"
          disabled={!detail.documentReference}
          onClick={() => openPaymentDocument(detail.documentReference, 'comprobante')}
          type="button"
        >
          <SellerIcon className="h-5 w-5" name="upload" />
          Descargar comprobante
        </button>
        <button
          className="inline-flex items-center justify-center gap-3 rounded-xl border border-[#cf5a2f] bg-white px-4 py-3 text-sm font-black text-[#cf5a2f] transition hover:bg-[#fff0e8] disabled:opacity-50"
          disabled={!detail.documentReference}
          onClick={() => openPaymentDocument(detail.documentReference, 'factura')}
          type="button"
        >
          <SellerIcon className="h-5 w-5" name="upload" />
          Descargar factura
        </button>
      </div>

      <div className="mt-4">
        <p className="mb-3 text-sm font-black text-[#4b3425]">Resumen de liquidación</p>
        <div className="space-y-2 text-sm font-semibold text-[#3f2b1f]">
          {detail.summary.map((row) => (
            <div
              key={row.label}
              className={[
                'flex items-center justify-between gap-3',
                row.tone === 'strong' ? 'border-t border-[#eadcc8] pt-3 font-black' : '',
                row.tone === 'total' ? 'border-t border-dashed border-[#d7c6ae] pt-4 text-lg font-black text-[#53602f]' : '',
              ].join(' ')}
            >
              <span>{row.label}</span>
              <span className={row.tone === 'negative' ? 'font-black text-[#cf3f22]' : 'font-black'}>
                {row.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 rounded-xl bg-[#f3efd8] p-4 text-sm font-semibold leading-relaxed text-[#5f4c3a]">
        {detail.note}
      </div>
    </aside>
  )
}
