import { useState, type FormEvent } from 'react'
import { Badge, Card } from '../components/ui'
import { LoginForm } from '../components/auth/LoginForm'
import { RegisterForm } from '../components/auth/RegisterForm'
import { initialRegister, tabClassName } from '../components/auth/authViewUtils'
import type { LoginRequest, RegisterRequest } from '../types/portal'

type AuthViewProps = {
  onLogin: (payload: LoginRequest) => Promise<unknown>
  onRegister: (payload: RegisterRequest) => Promise<unknown>
}

export function AuthView({ onLogin, onRegister }: AuthViewProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [loginData, setLoginData] = useState<LoginRequest>({ email: '', password: '' })
  const [registerData, setRegisterData] = useState<RegisterRequest>(initialRegister)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function submitLogin(event: FormEvent<HTMLFormElement>) {
    await submitAuth(event, () => onLogin(loginData), 'No se pudo iniciar sesion.')
  }

  async function submitRegister(event: FormEvent<HTMLFormElement>) {
    await submitAuth(event, () => onRegister(registerData), 'No se pudo crear la cuenta.')
  }

  async function submitAuth(
    event: FormEvent<HTMLFormElement>,
    action: () => Promise<unknown>,
    fallback: string,
  ) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await action()
    } catch (currentError) {
      setError(currentError instanceof Error ? currentError.message : fallback)
    } finally {
      setSubmitting(false)
    }
  }

  function setRegisterField<TField extends keyof RegisterRequest>(field: TField, value: RegisterRequest[TField]) {
    setRegisterData((current) => ({ ...current, [field]: value }))
  }

  return (
    <section className="mx-auto grid min-h-[calc(100vh-96px)] max-w-7xl items-center gap-8 px-5 py-8 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="rounded-[2rem] border border-purple-100 bg-white/70 p-8 shadow-2xl shadow-purple-950/10 backdrop-blur">
        <Badge variant="orange">Marketplace de artesanias</Badge>
        <h1 className="mt-5 text-4xl font-black tracking-tight text-gray-950 md:text-6xl">
          Compra cerca, vende local y administra con PostgreSQL.
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-8 text-gray-600">
          Tres interfaces en una sola aplicacion: comprador con geolocalizacion, vendedor con publicacion de
          productos y administrador con control general del marketplace.
        </p>
        <div className="mt-8 grid gap-3 text-sm font-semibold text-gray-700 sm:grid-cols-3">
          <span className="rounded-2xl bg-purple-50 px-4 py-3">Login por rol</span>
          <span className="rounded-2xl bg-purple-50 px-4 py-3">Productos cercanos</span>
          <span className="rounded-2xl bg-purple-50 px-4 py-3">Pago QR local</span>
        </div>
      </div>

      <Card className="p-4 sm:p-6">
        <div className="mb-5 grid grid-cols-2 rounded-2xl bg-purple-50 p-1">
          <button className={tabClassName(mode === 'login')} type="button" onClick={() => setMode('login')}>
            Iniciar sesion
          </button>
          <button className={tabClassName(mode === 'register')} type="button" onClick={() => setMode('register')}>
            Registrarse
          </button>
        </div>
        {error ? (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
            {error}
          </div>
        ) : null}
        {mode === 'login' ? (
          <LoginForm data={loginData} submitting={submitting} onChange={setLoginData} onSubmit={submitLogin} />
        ) : (
          <RegisterForm
            data={registerData}
            submitting={submitting}
            onChange={setRegisterField}
            onSubmit={submitRegister}
          />
        )}
      </Card>
    </section>
  )
}
