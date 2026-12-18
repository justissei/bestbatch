import type { Locale } from '@/lib/i18n'

const hasText = (v: unknown) =>
  typeof v === 'string' ? v.trim() !== '' : v != null && typeof v === 'object' && /"text":"\s*\S/.test(JSON.stringify(v))

/**
 * Turns a CMS doc with `x` (Indonesian) and `xEn` (English) fields into one with just `x`
 * in the visitor's language. Empty English falls back to Indonesian.
 */
export function pickLocale<T>(value: T, locale: Locale): T {
  if (Array.isArray(value)) return value.map((v) => pickLocale(v, locale)) as T
  if (!value || typeof value !== 'object') return value
  const o = value as Record<string, unknown>
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(o)) {
    if (k.endsWith('En') && k.slice(0, -2) in o) continue
    const en = o[`${k}En`]
    out[k] = pickLocale(locale === 'en' && hasText(en) ? en : v, locale)
  }
  return out as T
}
