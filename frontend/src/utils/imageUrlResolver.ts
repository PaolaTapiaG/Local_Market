import type { SyntheticEvent } from 'react'

export function resolveImageUrl(imageUrl: string | undefined, apiBaseUrl: string): string {
  const url = imageUrl?.trim()

  if (!url) {
    return '/productos/sin-imagen.svg'
  }

  if (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('data:image/') ||
    url.startsWith('blob:') ||
    url.startsWith('//')
  ) {
    return url
  }

  if (shouldLoadFromApi(url)) {
    return `${getApiOrigin(apiBaseUrl)}${url}`
  }

  return url
}

function shouldLoadFromApi(url: string): boolean {
  return (
    url.startsWith('/uploads/') ||
    url.startsWith('/productos/productos/') ||
    url.startsWith('/productos/qr/')
  )
}

function getApiOrigin(apiBaseUrl: string): string {
  const apiUrl = new URL(apiBaseUrl)
  return `${apiUrl.protocol}//${apiUrl.host}`
}

export function getImageErrorHandler(onError?: (event: SyntheticEvent<HTMLImageElement>) => void) {
  return (event: SyntheticEvent<HTMLImageElement>) => {
    const img = event.currentTarget
    img.src = '/productos/sin-imagen.svg'
    onError?.(event)
  }
}
