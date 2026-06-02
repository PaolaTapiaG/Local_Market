import type { FormEvent } from 'react'
import { Button, Field, inputClassName } from '../ui'
import type { LoginRequest } from '../../types/portal'

type LoginFormProps = {
  data: LoginRequest
  submitting: boolean
  onChange: (data: LoginRequest) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

export function LoginForm({ data, submitting, onChange, onSubmit }: LoginFormProps) {
  return (
    <form className="grid gap-4" onSubmit={onSubmit}>
      <Field label="Correo electronico" htmlFor="login-email">
        <input
          id="login-email"
          className={inputClassName}
          type="email"
          value={data.email}
          onChange={(event) => onChange({ ...data, email: event.target.value })}
          required
        />
      </Field>
      <Field label="Contrasena" htmlFor="login-password">
        <input
          id="login-password"
          className={inputClassName}
          type="password"
          value={data.password}
          onChange={(event) => onChange({ ...data, password: event.target.value })}
          required
        />
      </Field>
      <p className="rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-600">
        Administrador inicial: admin@marketplace.local con contrasena 123456.
      </p>
      <Button disabled={submitting} type="submit">
        Entrar al marketplace
      </Button>
    </form>
  )
}
