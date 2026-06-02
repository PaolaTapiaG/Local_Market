export const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5169/api'

export const jsonHeaders = {
  'Content-Type': 'application/json',
}

export async function getApiError(response: Response, fallback: string) {
  const text = await response.text()
  return text || fallback
}

export async function ensureOk(response: Response, fallback: string) {
  if (!response.ok) {
    throw new Error(await getApiError(response, fallback))
  }
}
