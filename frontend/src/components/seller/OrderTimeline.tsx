export type TimelineStep = {
  active?: boolean
  description: string
  done?: boolean
  title: string
}

type OrderTimelineProps = {
  steps: TimelineStep[]
}

export function OrderTimeline({ steps }: OrderTimelineProps) {
  return (
    <div className="space-y-4">
      {steps.map((step, index) => (
        <div key={step.title} className="grid grid-cols-[24px_1fr] gap-3">
          <div className="relative flex justify-center">
            {index < steps.length - 1 ? <span className="absolute top-6 h-[calc(100%+1rem)] w-px bg-[#dfd1bf]" /> : null}
            <span className={[
              'relative z-10 grid h-6 w-6 place-items-center rounded-full border-2 bg-white text-[10px] font-black',
              step.done ? 'border-[#6b7b35] text-[#6b7b35]' : step.active ? 'border-[#cf5a2f] text-[#cf5a2f]' : 'border-[#cfc3b4] text-[#9b8874]',
            ].join(' ')}>
              {step.done ? '✓' : index + 1}
            </span>
          </div>
          <div>
            <p className="font-black text-[#2f2118]">{step.title}</p>
            <p className="text-sm font-semibold text-[#7a6653]">{step.description}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
