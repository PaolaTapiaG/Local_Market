import { useRef, useState } from 'react'
import { apiBaseUrl } from '../../services/apiClient'
import { validateImageFile } from '../../utils/imageFileValidation'
import { getImageErrorHandler, resolveImageUrl } from '../../utils/imageUrlResolver'
import { SellerIcon } from './SellerIcon'

type SellerQrPaymentCardProps = {
  qrUrl?: string
  saving?: boolean
  message?: string
  onUpload: (file: File) => Promise<void>
}

export function SellerQrPaymentCard({
  qrUrl,
  saving = false,
  message,
  onUpload,
}: SellerQrPaymentCardProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState('')

  async function handleFile(file?: File) {
    if (!file) {
      return
    }

    setError('')
    const validationError = validateImageFile(file)
    if (validationError) {
      setError(validationError)
      return
    }

    try {
      await onUpload(file)
    } catch (currentError) {
      setError(currentError instanceof Error ? currentError.message : 'No se pudo guardar el QR.')
    } finally {
      if (inputRef.current) {
        inputRef.current.value = ''
      }
    }
  }

  return (
    <section className="rounded-[18px] border border-[#e8dccb] bg-white/95 p-5 shadow-[0_16px_36px_rgba(75,56,38,0.10)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-black text-[#2f2118]">QR de pago</h3>
          <p className="mt-1 text-sm font-semibold text-[#7a6653]">
            Este QR se mostrara cuando el comprador tenga productos de tu tienda.
          </p>
        </div>
        <SellerIcon className="h-6 w-6 text-[#536b25]" name="wallet" />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-[150px_1fr]">
        <div className="grid h-40 place-items-center rounded-xl border border-[#d7ddac] bg-[#f4f7e8] p-2">
          {qrUrl ? (
            <img
              className="h-full w-full object-contain"
              src={resolveImageUrl(qrUrl, apiBaseUrl)}
              alt="QR de pago del vendedor"
              onError={getImageErrorHandler()}
            />
          ) : (
            <div className="text-center text-sm font-black text-[#52682b]">
              <SellerIcon className="mx-auto mb-2 h-7 w-7" name="image" />
              Sin QR
            </div>
          )}
        </div>

        <div className="flex flex-col justify-center gap-3">
          <input
            ref={inputRef}
            className="hidden"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            onChange={(event) => void handleFile(event.target.files?.[0])}
          />
          <button
            className="inline-flex w-fit items-center gap-3 rounded-xl bg-[#536b25] px-5 py-3 font-black text-white shadow-lg shadow-[#536b25]/20 transition hover:bg-[#40531c] disabled:opacity-60"
            type="button"
            disabled={saving}
            onClick={() => inputRef.current?.click()}
          >
            <SellerIcon className="h-5 w-5" name="upload" />
            {saving ? 'Guardando...' : 'Subir QR'}
          </button>
          {message ? <p className="text-sm font-black text-[#52682b]">{message}</p> : null}
          {error ? <p className="text-sm font-black text-red-600">{error}</p> : null}
        </div>
      </div>
    </section>
  )
}
