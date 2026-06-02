import type { FormEvent } from 'react'
import { Button, Field, inputClassName } from '../ui'
import type { RegisterRequest, RolPortal } from '../../types/portal'
import { roleButtonClassName } from './authViewUtils'
import { SellerRegisterFields } from './SellerRegisterFields'

type RegisterFormProps = {
  data: RegisterRequest
  submitting: boolean
  onChange: <TField extends keyof RegisterRequest>(field: TField, value: RegisterRequest[TField]) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

export function RegisterForm({ data, submitting, onChange, onSubmit }: RegisterFormProps) {
  return (
    <form className="grid gap-4" onSubmit={onSubmit}>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Nombres" htmlFor="register-names">
          <input id="register-names" className={inputClassName} value={data.nombres} onChange={(event) => onChange('nombres', event.target.value)} required />
        </Field>
        <Field label="Apellidos" htmlFor="register-lastname">
          <input id="register-lastname" className={inputClassName} value={data.apellidos} onChange={(event) => onChange('apellidos', event.target.value)} required />
        </Field>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Correo electronico" htmlFor="register-email">
          <input id="register-email" className={inputClassName} type="email" value={data.email} onChange={(event) => onChange('email', event.target.value)} required />
        </Field>
        <Field label="Telefono" htmlFor="register-phone">
          <input id="register-phone" className={inputClassName} value={data.telefono} onChange={(event) => onChange('telefono', event.target.value)} required />
        </Field>
      </div>

      <Field label="Foto de perfil" htmlFor="register-profile-photo">
        <input
          id="register-profile-photo"
          className={inputClassName}
          type="url"
          placeholder="https://... o /productos/sin-imagen.svg"
          value={data.fotoPerfilUrl}
          onChange={(event) => onChange('fotoPerfilUrl', event.target.value)}
        />
      </Field>

      <Field label="Contrasena" htmlFor="register-password">
        <input id="register-password" className={inputClassName} type="password" value={data.password} onChange={(event) => onChange('password', event.target.value)} required />
      </Field>

      <div>
        <span className="block font-semibold text-gray-800">Tipo de cuenta</span>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          {(['CLIENTE', 'VENDEDOR'] as RolPortal[]).map((role) => (
            <button key={role} type="button" className={roleButtonClassName(data.rol === role)} onClick={() => onChange('rol', role as RegisterRequest['rol'])}>
              {role === 'CLIENTE' ? 'Comprador' : 'Vendedor'}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs font-semibold text-gray-500">El rol administrador no esta disponible para registro publico.</p>
      </div>

      {data.rol === 'VENDEDOR' ? <SellerRegisterFields data={data} onChange={onChange} /> : null}

      <Button disabled={submitting} type="submit">
        Crear cuenta
      </Button>
    </form>
  )
}
