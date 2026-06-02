import type { ReactNode, SVGProps } from 'react'

export type SellerIconName =
  | 'bell'
  | 'box'
  | 'calendar'
  | 'cart'
  | 'chart'
  | 'chevron-right'
  | 'coins'
  | 'edit'
  | 'eye'
  | 'filter'
  | 'help'
  | 'home'
  | 'image'
  | 'printer'
  | 'log-out'
  | 'map-pin'
  | 'message'
  | 'more'
  | 'orders'
  | 'plus'
  | 'promotion'
  | 'rating'
  | 'search'
  | 'settings'
  | 'shopping-bag'
  | 'spark'
  | 'star'
  | 'stock'
  | 'store'
  | 'tag'
  | 'upload'
  | 'user'
  | 'wallet'
  | 'warning'
  | 'x'

type SellerIconProps = SVGProps<SVGSVGElement> & {
  name: SellerIconName
}

export function SellerIcon({ name, className, ...props }: SellerIconProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.9"
      viewBox="0 0 24 24"
      {...props}
    >
      {iconPaths[name] ?? iconPaths.box}
    </svg>
  )
}

const iconPaths: Record<SellerIconName, ReactNode> = {
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 6-3 8h18c0-2-3-1-3-8" /><path d="M10 20a2 2 0 0 0 4 0" /></>,
  box: <><path d="m21 8-9-5-9 5 9 5 9-5Z" /><path d="M3 8v8l9 5 9-5V8" /><path d="M12 13v8" /></>,
  calendar: <><path d="M8 2v4" /><path d="M16 2v4" /><rect height="16" rx="2" width="18" x="3" y="4" /><path d="M3 10h18" /></>,
  cart: <><path d="M4 5h2l2.2 9.2a2 2 0 0 0 2 1.5h6.6a2 2 0 0 0 2-1.4L20 8H7" /><circle cx="10" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" /></>,
  chart: <><path d="M4 19V5" /><path d="M4 19h16" /><path d="m7 15 4-5 3 3 5-7" /></>,
  'chevron-right': <path d="m9 18 6-6-6-6" />,
  coins: <><ellipse cx="12" cy="6" rx="6" ry="3" /><path d="M6 6v5c0 1.7 2.7 3 6 3s6-1.3 6-3V6" /><path d="M6 11v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" /></>,
  edit: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4 11.5-11.5Z" /></>,
  eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="2.5" /></>,
  filter: <><path d="M4 6h16" /><path d="M7 12h10" /><path d="M10 18h4" /></>,
  help: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.6 2.6 0 1 1 4 2.2c-.8.5-1.3 1-1.3 2" /><path d="M12 17h.01" /></>,
  home: <><path d="m3 11 9-8 9 8" /><path d="M5 10v10h14V10" /></>,
  image: <><rect height="16" rx="2" width="18" x="3" y="4" /><path d="m3 16 4-4 4 4 3-3 7 7" /><circle cx="8" cy="9" r="1.5" /></>,
  printer: <><path d="M7 8V3h10v5" /><rect height="8" rx="2" width="18" x="3" y="8" /><path d="M7 14h10v7H7z" /></>,
  'log-out': <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="M16 17l5-5-5-5" /><path d="M21 12H9" /></>,
  'map-pin': <><path d="M12 21s7-4.5 7-11a7 7 0 1 0-14 0c0 6.5 7 11 7 11Z" /><circle cx="12" cy="10" r="2.5" /></>,
  message: <><path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z" /></>,
  more: <><circle cx="5" cy="12" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="19" cy="12" r="1.5" /></>,
  orders: <><path d="M7 3h10l2 4v14H5V7l2-4Z" /><path d="M7 7h10" /><path d="M9 12h6" /><path d="M9 16h6" /></>,
  plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
  promotion: <><path d="M4 14V9l12-5v15L4 14Z" /><path d="M18 10h3" /></>,
  rating: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.2 6.4 20.2 7.5 14 3 9.6l6.2-.9L12 3Z" />,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3" /><path d="M12 19v3" /><path d="M2 12h3" /><path d="M19 12h3" /></>,
  'shopping-bag': <><path d="M6 8h12l-1 13H7L6 8Z" /><path d="M9 8a3 3 0 0 1 6 0" /></>,
  spark: <><path d="M12 2l1.7 6.3L20 10l-6.3 1.7L12 18l-1.7-6.3L4 10l6.3-1.7L12 2Z" /></>,
  star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.2 6.4 20.2 7.5 14 3 9.6l6.2-.9L12 3Z" />,
  stock: <><path d="M4 20V8" /><path d="M10 20V4" /><path d="M16 20v-9" /><path d="M22 20H2" /></>,
  store: <><path d="M4 10h16l-1-6H5l-1 6Z" /><path d="M5 10v10h14V10" /><path d="M9 20v-6h6v6" /></>,
  tag: <><path d="M20 13 11 22 2 13V4h9l9 9Z" /><circle cx="7" cy="9" r="1.5" /></>,
  upload: <><path d="M12 3v12" /><path d="m7 8 5-5 5 5" /><path d="M5 21h14" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  wallet: <><path d="M4 7h16v12H4z" /><path d="M16 12h4" /><path d="M4 7l12-4v4" /></>,
  warning: <><path d="M12 3 2 21h20L12 3Z" /><path d="M12 9v5" /><path d="M12 18h.01" /></>,
  x: <><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>,
}
