// Color palette from Mercado Local design
export const colors = {
  // Primary colors
  primary: '#D4652F',      // Naranja/Marrón principal
  primaryDark: '#B85C2F',  // Naranja oscuro
  primaryLight: '#E8907D', // Naranja claro
  
  // Secondary colors
  secondary: '#2F5F3F',    // Verde oscuro
  secondaryLight: '#4A8C5C', // Verde medio
  
  // Neutral colors
  cream: '#F9F5F0',        // Crema/Beige
  white: '#FFFFFF',
  gray: '#6B6B6B',
  grayLight: '#9B9B9B',
  grayDark: '#3D3D3D',
  
  // Accent colors
  success: '#2F5F3F',
  warning: '#D4652F',
  error: '#C41E3A',
  info: '#4A8C5C',
} as const

// Reusable selection states to avoid CSS duplication across components
export const selectableVariants = {
  selected: 'border-orange-600 bg-orange-50 text-orange-800 shadow-lg shadow-orange-600/20',
  unselected: 'border-orange-200 bg-white text-gray-600 hover:border-orange-300',
} as const

export type SelectableVariant = keyof typeof selectableVariants

export const inputClassName =
  'mt-2 w-full rounded-xl border border-orange-300 bg-white/90 px-4 py-3 text-gray-900 outline-none transition focus:border-orange-600 focus:ring-4 focus:ring-orange-100'

// Centralized theme values to avoid duplication
export const theme = {
  // Backgrounds
  gradientBackground: 'bg-linear-to-br from-orange-50 via-white to-amber-50',
  gradientCard: 'bg-linear-to-r from-orange-50 to-white',
  gradientBadge: 'bg-linear-to-r from-orange-100 to-orange-50',
  gradientImage: 'bg-linear-to-br from-orange-100 to-orange-50',

  // Shadows
  shadowCard: 'shadow-lg shadow-orange-600/10',
  shadowSelected: 'shadow-lg shadow-orange-600/20',
  shadowButton: 'shadow-lg shadow-orange-600/30',

  // Borders
  borderCard: 'border-orange-200/40',
  borderLight: 'border-orange-200/50',
  borderDashed: 'border-orange-300',

  // Hover states
  hoverCard: 'hover:border-orange-300 hover:shadow-md hover:shadow-orange-600/10',
} as const
