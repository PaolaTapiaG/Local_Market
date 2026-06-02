const maxImageBytes = 5 * 1024 * 1024
const allowedImageTypes = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'])
const allowedImageExtensions = ['.png', '.jpg', '.jpeg', '.webp', '.svg']

export function validateImageFile(file: File) {
  if (file.size <= 0) {
    return 'Selecciona una imagen valida.'
  }

  if (file.size > maxImageBytes) {
    return 'La imagen no debe superar 5 MB.'
  }

  const extensionStart = file.name.lastIndexOf('.')
  const extension = extensionStart >= 0 ? file.name.slice(extensionStart).toLowerCase() : ''
  if (allowedImageTypes.has(file.type) || allowedImageExtensions.includes(extension)) {
    return ''
  }

  return 'Usa una imagen PNG, JPG, WEBP o SVG.'
}
