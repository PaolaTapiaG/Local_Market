const steps = ['Carrito', 'Entrega', 'Pago', 'Confirmacion']

export function CheckoutStepper() {
  return (
    <div className="rounded-2xl border border-[#ead2bf] bg-white/90 px-8 py-6 shadow-sm shadow-[#8c3b1a]/8">
      <div className="grid gap-4 md:grid-cols-4">
        {steps.map((step, index) => {
          const completed = index < 2
          const active = step === 'Pago'

          return (
            <div key={step} className="flex items-center gap-3">
              <span
                className={[
                  'grid h-11 w-11 place-items-center rounded-full border text-sm font-black',
                  active
                    ? 'border-[#c7471c] bg-[#c7471c] text-white shadow-lg shadow-[#c7471c]/20'
                    : completed
                      ? 'border-[#ead2bf] bg-[#efe3d6] text-[#8a3f21]'
                      : 'border-[#d8c1ae] bg-white text-[#725848]',
                ].join(' ')}
              >
                {completed ? (
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  index + 1
                )}
              </span>
              <span className={active ? 'font-black text-[#2b160e]' : 'font-bold text-[#4a2414]'}>
                {step}
              </span>
              {index < steps.length - 1 ? (
                <span
                  className={[
                    'hidden h-px flex-1 md:block',
                    completed || active ? 'bg-[#c7471c]' : 'bg-[#ead2bf]',
                  ].join(' ')}
                />
              ) : null}
            </div>
          )
        })}
      </div>
    </div>
  )
}
