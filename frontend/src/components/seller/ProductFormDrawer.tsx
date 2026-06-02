import { useEffect, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import { validateImageFile } from '../../utils/imageFileValidation'
import { resolveImageUrl, getImageErrorHandler } from '../../utils/imageUrlResolver'
import { apiBaseUrl } from '../../services/apiClient'
import { MiniMap } from './MiniMap'
import { SellerIcon } from './SellerIcon'

export type ProductFormValues = {
  categoria: string
  descripcion: string
  nombreProducto: string
  precio: number
  stock: number
  unidadMedida: string
  urlImagen: string
}

type ProductFormDrawerProps = {
  categories: string[]
  defaultImage?: string
  defaultValues?: Partial<ProductFormValues>
  locationLines: string[]
  onClose: () => void
  onSubmit: (values: ProductFormValues) => Promise<void>
  onUploadImage?: (file: File) => Promise<string>
  open: boolean
  saving?: boolean
  title?: string
}

const initialForm = {
  categoria: '',
  descripcion: '',
  nombreProducto: '',
  precio: '',
  stock: '',
  unidadMedida: 'unidad',
  urlImagen: '',
}

export function ProductFormDrawer({
  categories,
  defaultImage = '/productos/sin-imagen.svg',
  defaultValues,
  locationLines,
  onClose,
  onSubmit,
  onUploadImage,
  open,
  saving = false,
  title,
}: ProductFormDrawerProps) {
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [uploadingImage, setUploadingImage] = useState(false)

  useEffect(() => {
    if (open) {
      if (defaultValues) {
        setForm((current) => ({
          categoria: defaultValues.categoria || current.categoria || categories[0] || 'Artesanias',
          descripcion: defaultValues.descripcion || current.descripcion || '',
          nombreProducto: defaultValues.nombreProducto || current.nombreProducto || '',
          precio: defaultValues.precio?.toString() || current.precio || '',
          stock: defaultValues.stock?.toString() || current.stock || '',
          unidadMedida: defaultValues.unidadMedida || current.unidadMedida || 'unidad',
          urlImagen: defaultValues.urlImagen || current.urlImagen || defaultImage,
        }))
      } else {
        setForm((current) => ({
          ...current,
          categoria: current.categoria || categories[0] || 'Artesanias',
          urlImagen: current.urlImagen || defaultImage,
        }))
      }
      setError('')
    }
  }, [categories, defaultImage, defaultValues, open])

  if (!open) {
    return null
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    const price = Number(form.precio)
    const stock = Number(form.stock)
    if (!form.nombreProducto.trim() || !form.categoria || price <= 0 || stock < 0) {
      setError('Completa nombre, categoria, precio y stock valido.')
      return
    }

    try {
      await onSubmit({
        categoria: form.categoria,
        descripcion: form.descripcion,
        nombreProducto: form.nombreProducto,
        precio: price,
        stock: Math.floor(stock),
        unidadMedida: form.unidadMedida || 'unidad',
        urlImagen: form.urlImagen || defaultImage,
      })
      setForm(initialForm)
    } catch (currentError) {
      setError(currentError instanceof Error ? currentError.message : 'No se pudo guardar el producto.')
    }
  }

  function updateField(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function handleImageFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }

    const validationError = validateImageFile(file)
    if (validationError) {
      setError(validationError)
      return
    }

    if (!onUploadImage) {
      setError('No se configuro la subida de imagenes.')
      return
    }

    setUploadingImage(true)
    setError('')
    try {
      updateField('urlImagen', await onUploadImage(file))
    } catch (currentError) {
      setError(currentError instanceof Error ? currentError.message : 'No se pudo subir la imagen.')
    } finally {
      setUploadingImage(false)
    }
  }

  return (
    <aside className="min-w-0 rounded-[18px] border border-[#e8dccb] bg-white/95 p-5 shadow-[0_16px_36px_rgba(75,56,38,0.10)] xl:sticky xl:top-28 xl:max-h-[calc(100vh-8rem)] xl:overflow-y-auto">
      <div className="mb-5 flex items-center justify-between border-b border-[#eadcc8] pb-4">
        <h2 className="text-2xl font-black text-[#2f2118]">
          {title || (defaultValues ? 'Editar producto' : 'Nuevo producto')}
        </h2>
        <button aria-label="Cerrar formulario" className="grid h-9 w-9 place-items-center rounded-lg text-[#4b3425] transition hover:bg-[#fbf1e5]" onClick={onClose} type="button">
          <SellerIcon className="h-5 w-5" name="x" />
        </button>
      </div>

      <form className="grid gap-4" onSubmit={handleSubmit}>
        {error ? <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-black text-red-700">{error}</div> : null}
        <Field label="Nombre del producto" required>
          <input className={inputClassName} value={form.nombreProducto} onChange={(event) => updateField('nombreProducto', event.target.value)} placeholder="Ej. Cuenco de ceramica tradicional" />
        </Field>

        <Field label="Categoria" required>
          <select className={inputClassName} value={form.categoria} onChange={(event) => updateField('categoria', event.target.value)}>
            {categories.map((category) => <option key={category} value={category}>{category}</option>)}
          </select>
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Precio (Bs)" required>
            <input className={inputClassName} min="0" step="0.01" value={form.precio} onChange={(event) => updateField('precio', event.target.value)} placeholder="0.00" type="number" />
          </Field>
          <Field label="Stock" required>
            <input className={inputClassName} min="0" step="1" value={form.stock} onChange={(event) => updateField('stock', event.target.value)} placeholder="0" type="number" />
          </Field>
        </div>

        <Field label="Descripcion">
          <textarea className={`${inputClassName} min-h-24 resize-none`} value={form.descripcion} onChange={(event) => updateField('descripcion', event.target.value)} placeholder="Materiales, medidas, cuidados o historia del producto" />
        </Field>

        <Field label="Imagen del producto" required>
          <div className="grid gap-3">
            <input className={inputClassName} value={form.urlImagen} onChange={(event) => updateField('urlImagen', event.target.value)} placeholder="/productos/miel-organica.svg o https://..." />
            <input accept="image/png,image/jpeg,image/webp,image/svg+xml" className={inputClassName} disabled={uploadingImage} onChange={handleImageFile} type="file" />
            {uploadingImage ? <p className="text-xs font-black text-[#52682b]">Subiendo imagen...</p> : null}
            <img alt="" className="h-28 w-full rounded-xl border border-[#eadcc8] bg-[#f7eddc] object-cover" src={resolveImageUrl(form.urlImagen, apiBaseUrl)} onError={getImageErrorHandler()} />
          </div>
        </Field>

        <Field label="Unidad de medida">
          <input className={inputClassName} value={form.unidadMedida} onChange={(event) => updateField('unidadMedida', event.target.value)} placeholder="unidad, kilo, caja" />
        </Field>

        <div>
          <p className="mb-2 text-sm font-black text-[#4b3425]">Ubicacion de tu tienda</p>
          <MiniMap actionLabel="Editar ubicacion" addressLines={locationLines} markerLabel="Tienda" title="Punto de venta" />
        </div>

        <div className="grid gap-3 pt-2 sm:grid-cols-2">
          <button className="rounded-xl border border-[#d8c4ae] bg-white px-5 py-3 font-black text-[#4b3425] transition hover:bg-[#fbf1e5]" onClick={onClose} type="button">
            Cancelar
          </button>
          <button className="rounded-xl bg-[#cf5a2f] px-5 py-3 font-black text-white shadow-lg shadow-[#cf5a2f]/25 transition hover:bg-[#b84b27] disabled:opacity-60" disabled={saving || uploadingImage} type="submit">
            {uploadingImage ? 'Subiendo imagen...' : saving ? 'Guardando...' : 'Guardar producto'}
          </button>
        </div>
      </form>
    </aside>
  )
}

function Field({ children, label, required }: { children: ReactNode; label: string; required?: boolean }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-black text-[#4b3425]">
        {label} {required ? <span className="text-[#cf5a2f]">*</span> : null}
      </span>
      {children}
    </label>
  )
}

const inputClassName = 'w-full rounded-xl border border-[#e2cdb4] bg-white px-4 py-3 text-sm font-semibold text-[#3f2b1f] outline-none transition placeholder:text-[#a08c77] focus:border-[#cf6a36] focus:ring-4 focus:ring-[#cf6a36]/15'
