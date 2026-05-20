import { Button, Field, inputClassName, cx } from './ui'

type BarraBusquedaMarketplaceProps = {
  direccion: string
  categoria: string
  categorias: string[]
  onCambiarDireccion: (value: string) => void
  onCambiarCategoria: (value: string) => void
  onBuscar: () => void
}

export function BarraBusquedaMarketplace({
  direccion,
  categoria,
  categorias,
  onCambiarDireccion,
  onCambiarCategoria,
  onBuscar,
}: BarraBusquedaMarketplaceProps) {
  return (
    <div className="rounded-2xl border-2 border-purple-200/40 bg-white/95 p-6 shadow-lg shadow-purple-600/10 backdrop-blur">
      <div className="grid gap-5 lg:grid-cols-[2fr_1fr_auto]">
        <Field htmlFor="direccion" label="Direccion de entrega">
          <input
            id="direccion"
            className={inputClassName}
            value={direccion}
            onChange={(event) => onCambiarDireccion(event.target.value)}
            placeholder="Ej: Calle Principal 123, Tarija"
          />
        </Field>

        <Field htmlFor="categoria" label="Categoria">
          <select
            id="categoria"
            className={cx(
              inputClassName,
              'cursor-pointer appearance-none bg-right',
            )}
            value={categoria}
            onChange={(event) => onCambiarCategoria(event.target.value)}
          >
            <option value="">Todas las categorias</option>
            {categorias.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </Field>

        <Button className="lg:self-end" onClick={onBuscar} variant="primary">
          Buscar
        </Button>
      </div>
    </div>
  )
}

export const MarketplaceSearchBar = BarraBusquedaMarketplace
