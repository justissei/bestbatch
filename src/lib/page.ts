import { notFound } from 'next/navigation'
import { getDictionary, isLocale, type Locale } from '@/lib/i18n'

/** Resolve the [locale] param and dictionary, 404 on unknown locales. */
export async function pageContext(params: Promise<{ locale: string }>) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  return { locale: locale as Locale, t: await getDictionary(locale) }
}
