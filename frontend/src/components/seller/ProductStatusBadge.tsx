export type ProductStatus = 'Activo' | 'Borrador' | 'Pausado'

type ProductStatusBadgeProps = {
  status: ProductStatus
}

const statusStyles: Record<ProductStatus, string> = {
  Activo: 'bg-[#e5ebcf] text-[#415425]',
  Borrador: 'bg-[#e8e3dc] text-[#5c554d]',
  Pausado: 'bg-[#ffe0a7] text-[#986016]',
}

export function ProductStatusBadge({ status }: ProductStatusBadgeProps) {
  return (
    <span className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-black ${statusStyles[status]}`}>
      <span className="h-2 w-2 rounded-full bg-current" />
      {status}
    </span>
  )
}
