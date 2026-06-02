const benefits = [
  ['Compra local', 'Fortalecemos nuestra economia y comunidades.'],
  ['Apoya a artesanos', 'Tu compra impulsa el trabajo y talento local.'],
  ['Productos unicos', 'Piezas autenticas hechas con dedicacion y tradicion.'],
  ['Comunidad y tradicion', 'Conectamos historias, cultura y generaciones.'],
]

export function BuyerBenefitsStrip() {
  return (
    <section className="rounded-xl border border-[#ead2bf] bg-[#fff4e6] p-5 shadow-sm shadow-[#8c3b1a]/8">
      <div className="grid gap-5 md:grid-cols-4">
        {benefits.map(([title, description]) => (
          <div key={title} className="flex items-center gap-4 border-[#ead2bf] md:border-r md:last:border-r-0">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-white text-[#c7471c]">
              <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.8}
                  d="M12 3v18m0 0c-4-2-7-5-7-9 0-2 2-4 4-4 1 0 2 .4 3 1.2 1-.8 2-1.2 3-1.2 2 0 4 2 4 4 0 4-3 7-7 9z"
                />
              </svg>
            </span>
            <div>
              <p className="font-serif text-lg font-black text-[#4a2414]">{title}</p>
              <p className="mt-1 text-sm font-semibold text-[#725848]">{description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
