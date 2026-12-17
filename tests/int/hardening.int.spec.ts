import { createHash } from 'node:crypto'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Payload } from 'payload'
import { getTestPayload, makeUser, resetDb } from './helpers'
import { applyPaymentNotification, createOrder, sweepStaleOrders, type PaymentDeps } from '@/lib/orders'

let payload: Payload
let product: { id: number; v: string }
const KEY = 'SB-Mid-server-TEST'
const snap = async () => ({ token: 'snap-token', redirectUrl: 'https://x' })
const stock = async () => (await payload.findByID({ collection: 'products', id: product.id, depth: 0 })).variants![0].stock
const order = async (id: number) => payload.findByID({ collection: 'orders', id, depth: 0, overrideAccess: true })
const input = { lines: [{ productId: 0, variantId: '', qty: 2 }], contact: { name: 'Uji', email: 'uji@example.com', phone: '081200000000' }, fulfilment: 'pickup' as const, shippingOptionId: 'pickup:sunter', locale: 'id' as const }
const place = () => createOrder(payload, { ...input, lines: [{ productId: product.id, variantId: product.v, grind: 'whole-bean', qty: 2 }] }, { snap })

function notify(number: string, total: number, status: string): [Parameters<typeof applyPaymentNotification>[1], PaymentDeps] {
  const gross = `${total}.00`, code = status === 'settlement' ? '200' : '202'
  return [
    { order_id: number, status_code: code, gross_amount: gross, signature_key: createHash('sha512').update(number + code + gross + KEY).digest('hex') },
    { serverKey: KEY, getStatus: async () => ({ order_id: number, transaction_status: status, status_code: code, gross_amount: gross }) },
  ]
}

beforeAll(async () => {
  payload = await getTestPayload()
  await resetDb(payload, ['orders', 'products', 'branches'])
  await payload.updateGlobal({ slug: 'site', data: { grindOptions: [{ value: 'whole-bean', label: 'Whole Bean' }] } })
  await payload.create({ collection: 'branches', locale: 'id', data: { name: 'Sunter', slug: 'sunter', address: 'Jl. Danau Sunter', whatsapp: '6280000000000', active: true } as never })
})

beforeEach(async () => {
  await resetDb(payload, ['orders', 'products'])
  const p = await payload.create({ collection: 'products', locale: 'id', data: { type: 'beans', name: 'Toraja', slug: 'toraja', active: true, variants: [{ label: '250 g', price: 100000, stock: 10, weightGrams: 300 }] } })
  product = { id: p.id, v: p.variants![0].id! }
})

describe('review fixes', () => {
  it('applies two simultaneous settlements once (one email)', async () => {
    const send = vi.spyOn(payload, 'sendEmail').mockResolvedValue(undefined as never)
    const { order: o } = await place()
    const [n, d] = notify(o.number, o.total, 'settlement')
    const r = await Promise.all([applyPaymentNotification(payload, n, d), applyPaymentNotification(payload, n, d)])
    expect(r.sort()).toEqual(['ignored', 'updated'])
    expect(send.mock.calls.filter(([m]) => (m as { to: string }).to === 'uji@example.com')).toHaveLength(1)
    send.mockRestore()
  })

  it('two simultaneous late settlements take stock back only once', async () => {
    const { order: o } = await place()
    await applyPaymentNotification(payload, ...notify(o.number, o.total, 'expire'))
    expect(await stock()).toBe(10)
    const [n, d] = notify(o.number, o.total, 'settlement')
    await Promise.all([applyPaymentNotification(payload, n, d), applyPaymentNotification(payload, n, d)])
    expect(await stock()).toBe(8)
  })

  it('sweeps stale unpaid orders and gives the stock back', async () => {
    const { order: o } = await place()
    expect(await stock()).toBe(8)
    const later = new Date(Date.now() + 2 * 3600_000)
    const n = await sweepStaleOrders(payload, later, { getStatus: async () => { throw new Error('404 transaction not found') } })
    expect(n).toBe(1)
    expect(await order(o.id)).toMatchObject({ status: 'expired', stockHeld: false })
    expect(await stock()).toBe(10)
  })

  it('leaves fresh pending orders alone', async () => {
    await place()
    expect(await sweepStaleOrders(payload, new Date(), { getStatus: async () => { throw new Error('x') } })).toBe(0)
  })

  it('admin save keeps live stock and applies a stock adjustment', async () => {
    const admin = await makeUser(payload, 'admin')
    await place() // DB stock now 8, admin form still shows 10
    const doc = await payload.findByID({ collection: 'products', id: product.id, depth: 0 })
    await payload.update({ collection: 'products', id: product.id, user: admin, overrideAccess: false, data: { variants: [{ ...doc.variants![0], stock: 10 }] } })
    expect(await stock()).toBe(8)
    await payload.update({ collection: 'products', id: product.id, user: admin, overrideAccess: false, data: { variants: [{ ...doc.variants![0], stockAdjust: 5 }] } as never })
    expect(await stock()).toBe(13)
  })

  it('staff cancelling a pending order releases its stock; staff cannot mark paid', async () => {
    const staff = await makeUser(payload, 'staff')
    const { order: o } = await place()
    await expect(payload.update({ collection: 'orders', id: o.id, user: staff, overrideAccess: false, data: { status: 'paid' } })).rejects.toThrow()
    await payload.update({ collection: 'orders', id: o.id, user: staff, overrideAccess: false, data: { status: 'cancelled' } })
    expect(await order(o.id)).toMatchObject({ status: 'cancelled', stockHeld: false })
    expect(await stock()).toBe(10)
  })
})
