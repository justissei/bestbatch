import { createHash } from 'node:crypto'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Payload } from 'payload'
import { getTestPayload, resetDb } from './helpers'
import { applyPaymentNotification, createOrder, type PaymentDeps } from '@/lib/orders'

let payload: Payload
let product: { id: number; v: string }
const KEY = 'SB-Mid-server-TEST'
const snap = vi.fn(async () => ({ token: 'snap-token', redirectUrl: 'https://app.sandbox.midtrans.com/snap/x' }))

const stock = async () => (await payload.findByID({ collection: 'products', id: product.id, depth: 0 })).variants![0].stock
const order = async (id: number) => payload.findByID({ collection: 'orders', id, depth: 0, overrideAccess: true })

function notify(orderNumber: string, total: number, status: string): [Parameters<typeof applyPaymentNotification>[1], PaymentDeps] {
  const gross = `${total}.00`
  const code = status === 'settlement' ? '200' : '202'
  return [
    { order_id: orderNumber, status_code: code, gross_amount: gross, transaction_status: status, signature_key: createHash('sha512').update(orderNumber + code + gross + KEY).digest('hex') },
    { serverKey: KEY, getStatus: async () => ({ order_id: orderNumber, transaction_status: status, status_code: code, gross_amount: gross, transaction_id: 'tx-1', payment_type: 'qris' }) },
  ]
}

const input = (qty = 2) => ({
  lines: [{ productId: product.id, variantId: product.v, grind: 'espresso', qty, price: 1 } as never],
  contact: { name: 'Pembeli Uji', email: 'uji@example.com', phone: '081200000000' },
  fulfilment: 'pickup' as const,
  shippingOptionId: 'pickup:sunter',
  locale: 'id' as const,
})

beforeAll(async () => {
  payload = await getTestPayload()
  await resetDb(payload, ['orders', 'products', 'branches'])
  await payload.updateGlobal({ slug: 'site', data: { grindOptions: [{ value: 'whole-bean', label: 'Whole Bean' }, { value: 'espresso', label: 'Espresso' }] } })
  await payload.create({ collection: 'branches', locale: 'id', data: { name: 'Sunter', slug: 'sunter', address: 'Jl. Danau Sunter', whatsapp: '6280000000000', active: true } as never })
})

beforeEach(async () => {
  await resetDb(payload, ['orders', 'products'])
  const p = await payload.create({ collection: 'products', locale: 'id', data: { type: 'beans', name: 'Toraja', slug: 'toraja', active: true, variants: [{ label: '250 g', price: 158000, stock: 10, weightGrams: 300 }] } })
  product = { id: p.id, v: p.variants![0].id! }
})

describe('createOrder', () => {
  it('prices from the DB, holds stock and returns a status URL', async () => {
    const r = await createOrder(payload, input(), { snap })
    expect(r.order.total).toBe(316000)
    expect(r.order.status).toBe('pending')
    expect(r.order.stockHeld).toBe(true)
    expect(r.order.number).toMatch(/^BB-\d{6}-[0-9A-Z]{4}$/)
    expect(r.snapToken).toBe('snap-token')
    expect(r.statusUrl).toMatch(new RegExp(`^/id/orders/${r.order.number}\\?t=[0-9a-f]{32}$`))
    expect(await stock()).toBe(8)
  })

  it('gives the stock back when the payment gateway fails', async () => {
    await expect(createOrder(payload, input(), { snap: async () => { throw new Error('midtrans down') } })).rejects.toThrow()
    expect(await stock()).toBe(10)
    expect((await payload.find({ collection: 'orders', overrideAccess: true })).totalDocs).toBe(0)
  })

  it('rejects an unknown pickup branch', async () => {
    await expect(createOrder(payload, { ...input(), shippingOptionId: 'pickup:nowhere' }, { snap })).rejects.toMatchObject({ code: 'SHIPPING' })
    expect(await stock()).toBe(10)
  })
})

describe('applyPaymentNotification', () => {
  it('rejects a bad signature and leaves the order alone', async () => {
    const { order: o } = await createOrder(payload, input(), { snap })
    const [n, deps] = notify(o.number, o.total, 'settlement')
    await expect(applyPaymentNotification(payload, { ...n, signature_key: 'f'.repeat(128) }, deps)).rejects.toMatchObject({ status: 401 })
    expect((await order(o.id)).status).toBe('pending')
  })

  it('marks paid once and emails once when settlement arrives twice', async () => {
    const send = vi.spyOn(payload, 'sendEmail').mockResolvedValue(undefined as never)
    const { order: o } = await createOrder(payload, input(), { snap })
    const [n, deps] = notify(o.number, o.total, 'settlement')
    expect(await applyPaymentNotification(payload, n, deps)).toBe('updated')
    expect(await applyPaymentNotification(payload, n, deps)).toBe('ignored')
    const after = await order(o.id)
    expect(after.status).toBe('paid')
    expect(after.payment?.transactionId).toBe('tx-1')
    expect(send.mock.calls.filter(([m]) => (m as { to: string }).to === 'uji@example.com')).toHaveLength(1)
    send.mockRestore()
  })

  it('releases stock on expire, and a late settlement still marks paid for review', async () => {
    const { order: o } = await createOrder(payload, input(), { snap })
    expect(await stock()).toBe(8)
    await applyPaymentNotification(payload, ...notify(o.number, o.total, 'expire'))
    expect(await stock()).toBe(10)
    expect((await order(o.id)).stockHeld).toBe(false)

    await applyPaymentNotification(payload, ...notify(o.number, o.total, 'settlement'))
    const late = await order(o.id)
    expect(late).toMatchObject({ status: 'paid', needsReview: true, stockHeld: true })
    expect(await stock()).toBe(8)
  })

  it('ignores a notification for an unknown order', async () => {
    expect(await applyPaymentNotification(payload, ...notify('BB-000000-NONE', 1, 'settlement'))).toBe('ignored')
  })
})
