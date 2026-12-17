import { describe, expect, it, vi } from 'vitest'
import { getShippingOptions } from '@/lib/shipping'

const branches = [
  { slug: 'aloha-pik-2', name: 'Aloha PIK 2' },
  { slug: 'golf-island-pik-2', name: 'Golf Island PIK 2' },
  { slug: 'sunter', name: 'Sunter' },
]
const base = { weightGrams: 600, itemsValue: 316000, locale: 'id' as const }
const deps = (fetchImpl: typeof fetch) => ({ fetch: fetchImpl, branches, couriers: ['jne', 'sicepat'], apiKey: 'k', origin: '14350' })

const sample = {
  success: true,
  pricing: [
    { courier_code: 'jne', courier_name: 'JNE', courier_service_code: 'reg', courier_service_name: 'Reguler', duration: '1 - 2 days', price: 12000 },
    { courier_code: 'sicepat', courier_name: 'SiCepat', courier_service_code: 'best', courier_service_name: 'Besok Sampai Tujuan', duration: '1 days', price: 18000 },
  ],
}

describe('getShippingOptions', () => {
  it('maps courier rates and always offers branch pickup', async () => {
    const f = vi.fn(async () => new Response(JSON.stringify(sample), { status: 200 }))
    const r = await getShippingOptions({ ...base, destinationPostalCode: '40115' }, deps(f as never))
    expect(r.courierError).toBeUndefined()
    const courier = r.options.filter((o) => o.kind === 'courier')
    expect(courier.map((o) => [o.id, o.price])).toEqual([['courier:jne:reg', 12000], ['courier:sicepat:best', 18000]])
    expect(r.options.filter((o) => o.kind === 'pickup').map((o) => [o.id, o.price])).toEqual([
      ['pickup:aloha-pik-2', 0], ['pickup:golf-island-pik-2', 0], ['pickup:sunter', 0],
    ])
    const body = JSON.parse((f.mock.calls[0] as unknown as [string, RequestInit])[1].body as string)
    expect(body).toMatchObject({ origin_postal_code: 14350, destination_postal_code: 40115, couriers: 'jne,sicepat' })
    expect(body.items[0].weight).toBe(600)
  })

  it('skips the courier call for an invalid postal code', async () => {
    const f = vi.fn()
    const r = await getShippingOptions({ ...base, destinationPostalCode: '12' }, deps(f as never))
    expect(f).not.toHaveBeenCalled()
    expect(r.courierError).toBe('INVALID_POSTAL_CODE')
    expect(r.options).toHaveLength(3)
  })

  it('still offers pickup when Biteship is down', async () => {
    const f = vi.fn(async () => { throw new Error('ECONNRESET') })
    const r = await getShippingOptions({ ...base, destinationPostalCode: '40115' }, deps(f as never))
    expect(r.courierError).toBe('UNAVAILABLE')
    expect(r.options.every((o) => o.kind === 'pickup')).toBe(true)
  })

  it('treats a non-success body as unavailable', async () => {
    const f = vi.fn(async () => new Response(JSON.stringify({ success: false, error: 'x' }), { status: 400 }))
    const r = await getShippingOptions({ ...base, destinationPostalCode: '40115' }, deps(f as never))
    expect(r.courierError).toBe('UNAVAILABLE')
  })
})
