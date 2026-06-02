const timeline = [
  { label: 'Pendiente', date: '20 May', completed: true },
  { label: 'Pagado', date: '20 May', completed: true },
  { label: 'En camino', date: '22 May', completed: true, active: true },
  { label: 'Entregado', date: '', completed: false },
]

export function TrackingTimeline() {
  return (
    <div className="rounded-xl border border-[#ead2bf] bg-[#fffdf9] p-5">
      <div className="grid gap-4 md:grid-cols-4">
        {timeline.map((step, index) => (
          <div key={step.label} className="relative">
            {index < timeline.length - 1 ? (
              <span
                className={[
                  'absolute left-8 top-4 hidden h-0.5 w-[calc(100%-2rem)] md:block',
                  step.completed ? 'bg-[#2c6aa8]' : 'border-t border-dashed border-[#d8c1ae]',
                ].join(' ')}
              />
            ) : null}
            <div className="relative z-10 flex items-start gap-3 md:block">
              <span
                className={[
                  'grid h-8 w-8 place-items-center rounded-full border bg-white',
                  step.active
                    ? 'border-[#2c6aa8] bg-[#2c6aa8] text-white'
                    : step.completed
                      ? 'border-[#2c6aa8] text-[#2c6aa8]'
                      : 'border-[#d8c1ae] text-[#725848]',
                ].join(' ')}
              >
                {step.completed ? (
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                ) : null}
              </span>
              <div className="md:mt-3">
                <p className={step.active ? 'font-black text-[#2c6aa8]' : 'font-black text-[#2b160e]'}>
                  {step.label}
                </p>
                {step.date ? <p className="text-sm font-semibold text-[#725848]">{step.date}</p> : null}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
