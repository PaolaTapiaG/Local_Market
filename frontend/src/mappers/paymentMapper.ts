import type { RespuestaPagoLocal } from '../types/marketplace'

export interface PaymentApiResponse {
  productName: string
  vendorName: string
  productAmount: number
  deliveryAmount: number
  totalAmount: number
  currency: string
  distanceKm: number
  deliveryWindow: string
  deliveryMode: 'entrega' | 'recojo'
  paymentReference: string
  providerName: string
  paymentUrl: string
  qrUrl: string
  expiresAt: string
}

export function mapPayment(apiPayment: PaymentApiResponse): RespuestaPagoLocal {
  return {
    nombreProducto: apiPayment.productName,
    nombreArtesano: apiPayment.vendorName,
    montoProducto: apiPayment.productAmount,
    montoEntrega: apiPayment.deliveryAmount,
    montoTotal: apiPayment.totalAmount,
    moneda: apiPayment.currency,
    distanciaKm: apiPayment.distanceKm,
    ventanaEntrega: apiPayment.deliveryWindow,
    modoEntrega: apiPayment.deliveryMode,
    referenciaPago: apiPayment.paymentReference,
    proveedorPago: apiPayment.providerName,
    urlComprobante: apiPayment.paymentUrl,
    qrUrl: apiPayment.qrUrl,
    expiraEn: apiPayment.expiresAt,
  }
}
