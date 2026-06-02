import { cx } from '../../utils/cx'
import type { RolPortal } from '../../types/portal'

type RoleSelectorProps = {
  value: RolPortal
  onChange: (role: RolPortal) => void
}

const roles: Array<{ value: RolPortal; label: string; description: string }> = [
  { value: 'CLIENTE', label: 'Comprador', description: 'Compra, mapa y pagos' },
  { value: 'VENDEDOR', label: 'Vendedor', description: 'Tienda, stock y pedidos' },
  { value: 'ADMINISTRADOR', label: 'Administrador', description: 'Usuarios y control global' },
]

export function RoleSelector({ value, onChange }: RoleSelectorProps) {
  return (
    <div className="mx-auto grid max-w-7xl gap-3 px-5 pt-6 md:grid-cols-3">
      {roles.map((role) => (
        <button
          className={cx(
            'rounded-2xl border-2 bg-white p-4 text-left transition',
            value === role.value
              ? 'border-purple-600 shadow-lg shadow-purple-600/20'
              : 'border-purple-100 hover:border-purple-300',
          )}
          key={role.value}
          onClick={() => onChange(role.value)}
          type="button"
        >
          <span className="text-lg font-black text-gray-950">{role.label}</span>
          <span className="mt-1 block text-sm text-gray-500">{role.description}</span>
        </button>
      ))}
    </div>
  )
}
