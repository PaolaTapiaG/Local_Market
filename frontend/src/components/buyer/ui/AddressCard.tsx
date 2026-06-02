export function AddressCard() {
  return (
    <section className="rounded-xl border border-[#ead2bf] bg-white p-5 shadow-sm shadow-[#8c3b1a]/8">
      <div className="mb-4 flex items-center gap-3">
        <svg className="h-6 w-6 text-[#c7471c]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z"
          />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        <h2 className="text-xl font-black text-[#2b160e]">Direccion de entrega</h2>
      </div>

      <div className="rounded-xl border border-[#c7471c] bg-[#fffdf9] p-4">
        <div className="flex items-start gap-4">
          <span className="mt-1 grid h-5 w-5 place-items-center rounded-full border border-[#c7471c]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#c7471c]" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-black text-[#2b160e]">Casa - Zona Sopocachi</p>
              <span className="rounded-full bg-[#fff4e6] px-2 py-1 text-[11px] font-black text-[#8a3f21]">
                Predeterminada
              </span>
            </div>
            <p className="mt-2 text-sm font-semibold leading-6 text-[#725848]">
              Av. Arce N° 2631, entre calles 25 y 26 de Marzo
              <br />
              La Paz, Bolivia
            </p>
          </div>
          <button className="text-sm font-black text-[#8a3f21]" type="button">
            Editar
          </button>
        </div>
      </div>

      <button
        className="mt-4 flex w-full items-center gap-3 rounded-xl border border-dashed border-[#d8c1ae] px-4 py-4 text-left font-black text-[#725848] transition hover:border-[#c7471c] hover:bg-[#fffaf5]"
        type="button"
      >
        <span className="grid h-5 w-5 place-items-center rounded-full border border-[#d8c1ae]" />
        <span className="text-xl leading-none">+</span>
        Agregar nueva direccion
      </button>
    </section>
  )
}
