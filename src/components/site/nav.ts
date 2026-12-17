import type { Dict } from '@/lib/i18n'

export type NavKey = keyof Dict['nav']
export const mainNav: { key: NavKey; path: string }[] = [
  { key: 'menu', path: '/menu' },
  { key: 'locations', path: '/locations' },
  { key: 'roastery', path: '/roastery' },
  { key: 'pastry', path: '/pastry' },
  { key: 'shop', path: '/shop' },
  { key: 'business', path: '/business' },
  { key: 'about', path: '/about' },
]
export const secondaryNav: { key: NavKey; path: string }[] = [
  { key: 'journal', path: '/journal' },
  { key: 'contact', path: '/contact' },
]
