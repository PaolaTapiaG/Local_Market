import { apiBaseUrl } from '../services/apiClient'

export type PaymentDocumentKind = 'comprobante' | 'factura'

export function getPaymentDocumentUrl(reference: string, kind: PaymentDocumentKind) {
  return `${apiBaseUrl}/pagos/qr-local/${kind}?referencia=${encodeURIComponent(reference)}`
}

export function openPaymentDocument(reference: string | undefined, kind: PaymentDocumentKind) {
  if (!reference) {
    return
  }

  window.open(getPaymentDocumentUrl(reference, kind), '_blank', 'noopener,noreferrer')
}
