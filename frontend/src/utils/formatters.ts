export function formatMoney(value: number, locale = 'es-BO'): string {
  return value.toLocaleString(locale, {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })
}
