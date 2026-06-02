import { SellerIcon } from './SellerIcon'

export type VerificationDocumentStatus = 'Opcional' | 'Pendiente' | 'Verificado'

export type VerificationDocument = {
  action: string
  name: string
  status: VerificationDocumentStatus
}

type VerificationDocumentsCardProps = {
  documents: VerificationDocument[]
}

const statusStyles: Record<VerificationDocumentStatus, string> = {
  Opcional: 'bg-[#eee7dc] text-[#6f5b49]',
  Pendiente: 'bg-[#fff0c8] text-[#94630f]',
  Verificado: 'bg-[#e7edcf] text-[#536b25]',
}

export function VerificationDocumentsCard({ documents }: VerificationDocumentsCardProps) {
  return (
    <section className="rounded-[18px] border border-[#e8dccb] bg-white/95 p-5 shadow-[0_16px_36px_rgba(75,56,38,0.10)]">
      <div className="mb-4 flex items-center gap-3">
        <SellerIcon className="h-5 w-5 text-[#7a4b21]" name="rating" />
        <h3 className="text-lg font-black text-[#2f2118]">Documentos de verificación</h3>
      </div>
      <p className="mb-4 text-sm font-semibold text-[#6f5b49]">
        Mantén tus documentos actualizados para mayor confianza.
      </p>

      <div className="divide-y divide-[#eadcc8] border-y border-[#eadcc8]">
        {documents.map((document) => (
          <div key={document.name} className="grid gap-3 py-3 text-sm sm:grid-cols-[1fr_auto_auto_34px] sm:items-center">
            <p className="font-black text-[#3f2b1f]">{document.name}</p>
            <span className={`w-fit rounded-full px-3 py-1 text-xs font-black ${statusStyles[document.status]}`}>
              {document.status}
            </span>
            <p className="font-semibold text-[#7a6653]">{document.action}</p>
            <button className="grid h-8 w-8 place-items-center rounded-lg text-[#7a6653] transition hover:bg-[#f1e5d5]" type="button" aria-label={`Gestionar ${document.name}`}>
              <SellerIcon className="h-4 w-4" name={document.status === 'Verificado' ? 'upload' : 'upload'} />
            </button>
          </div>
        ))}
      </div>

      <button className="mt-5 ml-auto flex rounded-xl border border-[#cf5a2f] bg-white px-5 py-3 font-black text-[#cf5a2f] transition hover:bg-[#fff0e8]" type="button">
        Subir otro documento
      </button>
    </section>
  )
}
