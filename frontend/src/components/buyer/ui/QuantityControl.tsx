interface QuantityControlProps {
  quantity: number
  max: number
  onChange: (value: number) => void
  min?: number
}

export function QuantityControl({ quantity, max, onChange, min = 1 }: QuantityControlProps) {
  return (
    <div className="flex items-center gap-3">
      <button
        className="grid h-10 w-10 place-items-center rounded-lg border border-[#e0c2ad] text-[#6b3b24] transition hover:bg-[#fff1e7] disabled:opacity-50"
        type="button"
        disabled={quantity <= min}
        onClick={() => onChange(quantity - 1)}
        aria-label="Disminuir cantidad"
      >
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
        </svg>
      </button>
      <span className="min-w-[3ch] text-center font-black text-[#4d392d]">{quantity}</span>
      <button
        className="grid h-10 w-10 place-items-center rounded-lg border border-[#e0c2ad] text-[#6b3b24] transition hover:bg-[#fff1e7] disabled:opacity-50"
        type="button"
        disabled={quantity >= max}
        onClick={() => onChange(quantity + 1)}
        aria-label="Aumentar cantidad"
      >
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      </button>
    </div>
  )
}
