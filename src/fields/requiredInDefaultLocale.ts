import type { Validate } from 'payload'

/**
 * For localized fields: required in Bahasa Indonesia only. English may stay empty and the site falls back to the
 * Indonesian text (localization.fallback), so editors fill one language unless they want a translation.
 */
export const requiredInDefaultLocale: Validate = (value, { req }) => {
  const locale = req?.locale ?? 'id'
  if (locale !== 'id' && locale !== 'all') return true
  const v = value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>).id : value
  return typeof v === 'string' && v.trim() ? true : 'Wajib diisi dalam Bahasa Indonesia.'
}
