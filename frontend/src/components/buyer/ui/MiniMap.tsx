export function MiniMap() {
  return (
    <div className="relative h-44 overflow-hidden rounded-xl border border-[#ead2bf] bg-[#eef2e8]">
      <div className="absolute inset-0 opacity-70">
        <div className="absolute left-0 top-8 h-1 w-full rotate-6 bg-white" />
        <div className="absolute left-0 top-24 h-1 w-full -rotate-3 bg-white" />
        <div className="absolute left-16 top-0 h-full w-1 rotate-12 bg-white" />
        <div className="absolute right-24 top-0 h-full w-1 -rotate-6 bg-white" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_25%,rgba(49,90,46,0.18),transparent_24%),radial-gradient(circle_at_70%_70%,rgba(199,71,28,0.14),transparent_28%)]" />
      </div>
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 360 176" fill="none">
        <path
          d="M48 126 C 86 122, 95 76, 135 80 S 197 122, 240 93 S 293 62, 320 80"
          stroke="#2c9fd3"
          strokeLinecap="round"
          strokeWidth="7"
        />
        <path
          d="M48 126 C 86 122, 95 76, 135 80 S 197 122, 240 93 S 293 62, 320 80"
          stroke="white"
          strokeDasharray="8 12"
          strokeLinecap="round"
          strokeWidth="2"
        />
      </svg>
      <div className="absolute left-9 top-[108px] grid h-12 w-12 place-items-center rounded-full border-4 border-white bg-[#315a2e] text-white shadow-lg">
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10l9-6 9 6M5 10v9h14v-9" />
        </svg>
      </div>
      <div className="absolute right-7 top-14 grid h-12 w-12 place-items-center rounded-full border-4 border-white bg-[#c7471c] text-white shadow-lg">
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z" />
        </svg>
      </div>
      <div className="absolute bottom-3 left-3 rounded-lg bg-white/95 px-3 py-2 text-xs font-black text-[#4a2414] shadow">
        Distancia por calles: 4.8 km
      </div>
      <div className="absolute bottom-3 right-3 rounded-lg bg-[#fff4e6]/95 px-3 py-2 text-xs font-bold text-[#8a3f21] shadow">
        Ruta para delivery o recojo
      </div>
    </div>
  )
}
