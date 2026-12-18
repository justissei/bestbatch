import { beforeAll, describe, expect, it } from 'vitest'
import type { Payload } from 'payload'
import { getTestPayload, resetDb } from './helpers'

let payload: Payload
beforeAll(async () => {
  payload = await getTestPayload()
  await resetDb(payload, ['products'])
})

describe('one-language editing', () => {
  it('saves in English without retyping the name, and English falls back to Indonesian', async () => {
    const p = await payload.create({ collection: 'products', locale: 'id', data: { type: 'beans', name: 'Kerinci', slug: 'kerinci', active: true, variants: [{ label: '250 g', price: 100000, stock: 5, weightGrams: 300 }] } })
    const en = await payload.findByID({ collection: 'products', id: p.id, locale: 'en', fallbackLocale: false, depth: 0 })
    await payload.update({ collection: 'products', id: p.id, locale: 'en', data: { description: 'Bright and sweet.', variants: en.variants } })
    const shown = await payload.findByID({ collection: 'products', id: p.id, locale: 'en', depth: 0 })
    expect(shown.name).toBe('Kerinci')
    expect(shown.variants![0].label).toBe('250 g')
    expect(shown.description).toBe('Bright and sweet.')
  })

  it('still requires the Indonesian name', async () => {
    await expect(payload.create({ collection: 'products', locale: 'id', data: { type: 'beans', slug: 'tanpa-nama', active: true, variants: [] } as never })).rejects.toThrow()
  })
})
