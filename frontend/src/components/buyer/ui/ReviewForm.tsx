import { useState } from 'react'

type ReviewFormProps = {
  canReview: boolean
  onSubmit: (calificacion: number, comentario: string) => Promise<void>
}

export function ReviewForm({ canReview, onSubmit }: ReviewFormProps) {
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [sending, setSending] = useState(false)

  async function submitReview() {
    if (!canReview || sending) {
      return
    }

    setSending(true)
    try {
      await onSubmit(rating, comment)
      setComment('')
      setRating(5)
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="rounded-xl border border-[#ead2bf] bg-[#fffaf2] p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-black text-[#2b160e]">Calificar producto y vendedor</p>
        <select
          className="rounded-lg border border-[#e0c2ad] bg-white px-3 py-2 font-black text-[#4a2414]"
          value={rating}
          onChange={(event) => setRating(Number(event.target.value))}
          disabled={!canReview}
        >
          {[5, 4, 3, 2, 1].map((value) => (
            <option key={value} value={value}>
              {value} / 5
            </option>
          ))}
        </select>
      </div>
      <textarea
        className="mt-3 w-full rounded-xl border border-[#e0c2ad] bg-white px-4 py-3 font-semibold text-[#2b160e] outline-none focus:border-[#c7471c]"
        placeholder={canReview ? 'Escribe tu resena...' : 'Inicia sesion para escribir una resena.'}
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        rows={3}
        disabled={!canReview}
      />
      <button
        className="mt-3 rounded-xl bg-[#315a2e] px-5 py-3 font-black text-white transition hover:bg-[#274923] disabled:opacity-60"
        type="button"
        disabled={!canReview || sending || !comment.trim()}
        onClick={submitReview}
      >
        {sending ? 'Guardando...' : 'Publicar resena'}
      </button>
    </section>
  )
}
