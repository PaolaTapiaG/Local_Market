import { useState } from 'react'
import { formatMoney } from '../../utils/formatters'
import { downloadReceiptPDF, downloadReceiptHTML } from '../../utils/receiptGenerator'
import type { RespuestaPagoLocal } from '../../types/marketplace'
import { DetailRow, cx } from '../ui'
import { subirComprobantePagoLocal } from '../../services/portalBuyerApi'

type PaymentResultProps = {
  resultado: RespuestaPagoLocal
}

export function PaymentResult({ resultado }: PaymentResultProps) {
  const [isDownloading, setIsDownloading] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadedUrl, setUploadedUrl] = useState<string | undefined>(resultado.urlComprobante)

  const handleDownloadReceipt = async (format: 'pdf' | 'html') => {
    setIsDownloading(true)
    try {
      const receiptData = {
        orderId: resultado.referenciaPago,
        paymentMethod: resultado.proveedorPago.toLowerCase().includes('qr')
          ? 'Codigo QR local'
          : 'Efectivo contra entrega',
        amount: resultado.montoTotal,
        timestamp: new Date(),
        customerName: 'Cliente Mercado Local',
        customerEmail: 'comprador@mercadolocal.tarija.bo',
        items: [
          {
            name: 'Productos del pedido',
            quantity: 1,
            unitPrice: resultado.montoProducto,
            subtotal: resultado.montoProducto,
          },
        ],
        subtotal: resultado.montoProducto,
        shipping: resultado.montoEntrega,
        total: resultado.montoTotal,
        reference: resultado.referenciaPago,
      }

      if (format === 'pdf') {
        downloadReceiptPDF(receiptData)
      } else {
        downloadReceiptHTML(receiptData)
      }
    } catch (error) {
      console.error('Error descargando comprobante:', error)
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <div className="mt-6 border-t-2 border-[#d4a574] pt-6">
      <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#eef5e8] px-3 py-1 text-sm font-semibold text-[#315a2e]">
        Pago generado correctamente
      </div>

      <div className="space-y-3">
        <DetailRow label="Referencia de pago" value={resultado.referenciaPago} />
        <DetailRow
          label="Modalidad"
          value={resultado.modoEntrega === 'recojo' ? 'Recojo por cliente' : 'Entrega a domicilio'}
        />
        <DetailRow
          label="Monto producto"
          value={`${formatMoney(resultado.montoProducto)} ${resultado.moneda}`}
        />
        <DetailRow
          label="Monto entrega"
          value={`${formatMoney(resultado.montoEntrega)} ${resultado.moneda}`}
        />
        <DetailRow
          label="Monto total"
          value={`${formatMoney(resultado.montoTotal)} ${resultado.moneda}`}
        />
        <DetailRow label="Metodo de pago" value={resultado.proveedorPago} />
      </div>

      {resultado.qrUrl.startsWith('data:image') && (
        <div className="my-6 flex justify-center">
          <div className="rounded-xl border-2 border-[#d4a574] bg-white p-4">
            <img
              className="h-48 w-48 object-cover"
              src={resultado.qrUrl}
              alt="QR de pago local"
            />
          </div>
        </div>
      )}

      <div className="space-y-2">
        <button
          onClick={() => handleDownloadReceipt('html')}
          disabled={isDownloading}
          className={cx(
            'flex w-full items-center justify-center gap-2 rounded-xl border-2 px-4 py-3 font-semibold transition',
            'border-[#a0704d] text-[#a0704d]',
            'hover:bg-[#fffaf1]',
            'disabled:opacity-50',
          )}
        >
          {isDownloading ? 'Descargando...' : 'Descargar comprobante'}
        </button>
        {resultado.urlComprobante && (
          <a
            className={cx(
              'flex w-full items-center justify-center gap-2 rounded-xl border-2 border-[#d4a574] px-4 py-3 font-semibold text-[#a0704d] transition',
              'hover:bg-[#fffaf1]',
            )}
            href={uploadedUrl ?? resultado.urlComprobante}
            target="_blank"
            rel="noreferrer"
          >
            Ver en portal
          </a>
        )}
        {!uploadedUrl && resultado.qrUrl.startsWith('data:image') && (
          <div className="mt-3 space-y-2">
            <label className="block text-sm font-semibold text-[#725848]">Subir comprobante</label>
            <div className="flex gap-2">
              <input
                type="file"
                accept="image/*,application/pdf"
                onChange={async (e) => {
                  const file = e.target.files?.[0]
                  if (!file) return
                  setIsUploading(true)
                  try {
                    const res = await subirComprobantePagoLocal(resultado.referenciaPago, file)
                    if (res?.urlComprobante) setUploadedUrl(res.urlComprobante)
                  } catch (err) {
                    console.error('Error subiendo comprobante', err)
                    alert('No se pudo subir el comprobante.')
                  } finally {
                    setIsUploading(false)
                  }
                }}
              />
              <button
                type="button"
                disabled={isUploading}
                className={cx(
                  'rounded-lg border px-4 py-2 font-semibold transition',
                  'border-[#a0704d] text-[#a0704d] hover:bg-[#fffaf1]',
                )}
                onClick={() => document.querySelector<HTMLInputElement>('input[type=file]')?.click()}
              >
                {isUploading ? 'Subiendo...' : 'Seleccionar archivo'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
