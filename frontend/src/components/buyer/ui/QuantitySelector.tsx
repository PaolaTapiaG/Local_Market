interface QuantitySelectorProps {
  value: number
  onChange: (value: number) => void
}

export function QuantitySelector({ value, onChange }: QuantitySelectorProps) {
  return (
    <div className="inline-flex overflow-hidden rounded-lg border border-[#ead2bf] bg-white">
      <button
        className="grid h-10 w-10 place-items-center text-lg font-black text-[#4a2414] transition hover:bg-[#fff1e7]"
        type="button"
        onClick={() => onChange(Math.max(1, value - 1))}
        aria-label="Reducir cantidad"
      >
        -
      </button>
      <span className="grid h-10 w-11 place-items-center border-x border-[#ead2bf] text-sm font-black text-[#2b160e]">
        {value}
      </span>
      <button
        className="grid h-10 w-10 place-items-center text-lg font-black text-[#4a2414] transition hover:bg-[#fff1e7]"
        type="button"
        onClick={() => onChange(value + 1)}
        aria-label="Aumentar cantidad"
      >
        +
      </button>
    </div>
  )
}
