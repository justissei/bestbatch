export const locales = ['id', 'en'] as const
export type Locale = (typeof locales)[number]
export const defaultLocale: Locale = 'id'

export const isLocale = (x: string): x is Locale => (locales as readonly string[]).includes(x)

export const localizedPath = (locale: Locale, path: string): string =>
  path === '/' || path === '' ? `/${locale}` : `/${locale}${path.startsWith('/') ? path : `/${path}`}`

const loaders = {
  id: () => import('@/dictionaries/id.json').then((m) => m.default),
  en: () => import('@/dictionaries/en.json').then((m) => m.default),
}

export type Dict = Awaited<ReturnType<(typeof loaders)['id']>>

export const getDictionary = (locale: Locale): Promise<Dict> => loaders[locale]()
