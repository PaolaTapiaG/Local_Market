import type { ButtonHTMLAttributes, ReactNode } from 'react'

export function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ')
}

export function Card({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <section className={cx(
      'rounded-2xl border border-purple-200/40 bg-white/95 p-6 shadow-lg shadow-purple-900/5 backdrop-blur',
      className,
    )}>
      {children}
    </section>
  )
}

export function Badge({
  children,
  className,
  variant = 'default',
}: {
  children: ReactNode
  className?: string
  variant?: 'default' | 'purple' | 'light'
}) {
  const variants = {
    default: 'bg-purple-100 text-purple-700',
    purple: 'bg-purple-600 text-white',
    light: 'bg-purple-50 text-purple-600 border border-purple-200',
  }
  return (
    <span className={cx(
      'inline-flex items-center rounded-full px-3 py-1 text-sm font-medium',
      variants[variant],
      className,
    )}>
      {children}
    </span>
  )
}

export function Button({
  children,
  className,
  variant = 'primary',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'tertiary'
}) {
  const variants = {
    primary: 'bg-gradient-to-r from-purple-600 to-purple-700 text-white shadow-lg shadow-purple-600/30 hover:from-purple-700 hover:to-purple-800 disabled:from-purple-400 disabled:to-purple-400',
    secondary: 'bg-white text-purple-600 border-2 border-purple-600 hover:bg-purple-50',
    tertiary: 'bg-purple-50 text-purple-600 hover:bg-purple-100',
  }
  return (
    <button
      className={cx(
        'inline-flex items-center justify-center rounded-xl px-5 py-3 font-semibold transition disabled:cursor-wait disabled:opacity-70',
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="mb-2 text-xs font-bold uppercase tracking-[0.12em] text-purple-600">
      {children}
    </p>
  )
}

export function SectionHeader({
  eyebrow,
  title,
  action,
}: {
  eyebrow?: string
  title: string
  action?: ReactNode
}) {
  return (
    <div className="mb-5 flex items-start justify-between gap-3">
      <div>
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
      </div>
      {action}
    </div>
  )
}

export function Field({
  label,
  htmlFor,
  children,
}: {
  label: string
  htmlFor: string
  children: ReactNode
}) {
  return (
    <div>
      <label className="block font-semibold text-gray-800" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
    </div>
  )
}

export const inputClassName =
  'mt-2 w-full rounded-xl border border-purple-300 bg-white/90 px-4 py-3 text-gray-900 outline-none transition focus:border-purple-600 focus:ring-4 focus:ring-purple-100'
