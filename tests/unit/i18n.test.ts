import { describe, expect, it } from 'vitest'
import { getDictionary, isLocale, localizedPath } from '@/lib/i18n'

const keysOf = (o: unknown, prefix = ''): string[] =>
  o && typeof o === 'object'
    ? Object.entries(o).flatMap(([k, v]) => keysOf(v, `${prefix}${k}.`))
    : [prefix]

describe('i18n', () => {
  it('recognises supported locales only', () => {
    expect(isLocale('id')).toBe(true)
    expect(isLocale('en')).toBe(true)
    expect(isLocale('fr')).toBe(false)
  })

  it('builds locale-prefixed paths', () => {
    expect(localizedPath('en', '/menu')).toBe('/en/menu')
    expect(localizedPath('id', '/')).toBe('/id')
  })

  it('keeps both dictionaries in sync', async () => {
    const [id, en] = await Promise.all([getDictionary('id'), getDictionary('en')])
    expect(keysOf(en).sort()).toEqual(keysOf(id).sort())
  })
})
