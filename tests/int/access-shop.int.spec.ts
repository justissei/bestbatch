import { beforeAll, describe, expect, it } from 'vitest'
import type { Payload } from 'payload'
import { getTestPayload, makeUser, resetDb } from './helpers'

let payload: Payload
let staff: Awaited<ReturnType<typeof makeUser>>
let productId: number
let custA: { id: number; collection: 'customers' }
let custB: { id: number; collection: 'customers' }
let orderA: number
let orderB: number

const anon = { overrideAccess: false } as const

const orderData = (customer: number | null, number: string) => ({
  number,
  accessToken: 'a'.repeat(32),
  customer,
  contact: { name: 'N', email: 'n@example.com', phone: '0812' },
  fulfilment: 'pickup' as const,
  items: [{ product: productId, variantId: 'v', name: 'Toraja', variantLabel: '250g', unitPrice: 100000, qty: 1, lineTotal: 100000 }],
  subtotal: 100000,
  shippingCost: 0,
  total: 100000,
  status: 'pending' as const,
})

beforeAll(async () => {
  payload = await getTestPayload()
  await resetDb(payload, ['orders', 'products', 'customers', 'users'])
  staff = await makeUser(payload, 'staff')
  const p = await payload.create({
    collection: 'products',
    locale: 'id',
    data: { type: 'beans', name: 'Toraja', slug: 'toraja', active: true, variants: [{ label: '250g', price: 100000, stock: 5, weightGrams: 300 }] },
  })
  productId = p.id
  await payload.create({ collection: 'products', locale: 'id', data: { type: 'merch', name: 'Hidden', slug: 'hidden', active: false, variants: [{ label: 'One', price: 1, stock: 1, weightGrams: 1 }] } })
  const mk = async (email: string) => {
    const c = await payload.create({ collection: 'customers', data: { email, password: 'test-password-1', name: email, _verified: true }, overrideAccess: true })
    return { id: c.id, collection: 'customers' as const }
  }
  custA = await mk('a@test.local')
  custB = await mk('b@test.local')
  orderA = (await payload.create({ collection: 'orders', data: orderData(custA.id, 'BB-1'), overrideAccess: true })).id
  orderB = (await payload.create({ collection: 'orders', data: orderData(custB.id, 'BB-2'), overrideAccess: true })).id
})

describe('products', () => {
  it('anonymous sees only active products', async () => {
    const res = await payload.find({ collection: 'products', ...anon })
    expect(res.docs.map((d) => d.slug)).toEqual(['toraja'])
  })
  it('anonymous cannot create or update products', async () => {
    await expect(payload.create({ collection: 'products', data: { type: 'merch', name: 'x', slug: 'x', variants: [] }, ...anon })).rejects.toThrow()
    await expect(payload.update({ collection: 'products', id: productId, data: { name: 'x' }, ...anon })).rejects.toThrow()
  })
  it('staff cannot change prices', async () => {
    const cur = await payload.findByID({ collection: 'products', id: productId })
    const variants = cur.variants!.map((v) => ({ ...v, price: 1 }))
    await payload.update({ collection: 'products', id: productId, data: { variants }, overrideAccess: false, user: staff }).catch(() => null)
    const after = await payload.findByID({ collection: 'products', id: productId })
    expect(after.variants![0].price).toBe(100000)
  })
})

describe('orders', () => {
  it('anonymous cannot read orders', async () => {
    await expect(payload.find({ collection: 'orders', ...anon })).rejects.toThrow()
    await expect(payload.findByID({ collection: 'orders', id: orderA, ...anon })).rejects.toThrow()
  })
  it('a customer sees only their own orders', async () => {
    const res = await payload.find({ collection: 'orders', overrideAccess: false, user: custA })
    expect(res.docs.map((o) => o.id)).toEqual([orderA])
    await expect(payload.findByID({ collection: 'orders', id: orderB, overrideAccess: false, user: custA })).rejects.toThrow()
  })
  it('never exposes accessToken to non-admins', async () => {
    const res = await payload.find({ collection: 'orders', overrideAccess: false, user: custA })
    expect(res.docs[0]).not.toHaveProperty('accessToken')
    const asStaff = await payload.findByID({ collection: 'orders', id: orderA, overrideAccess: false, user: staff })
    expect(asStaff).not.toHaveProperty('accessToken')
  })
  it('staff can update status and tracking but not total', async () => {
    const doc = await payload.update({
      collection: 'orders',
      id: orderA,
      data: { status: 'shipped', trackingNumber: 'JNE123', total: 1 },
      overrideAccess: false,
      user: staff,
    })
    expect(doc.status).toBe('shipped')
    expect(doc.trackingNumber).toBe('JNE123')
    expect(doc.total).toBe(100000)
  })
  it('customers cannot update orders', async () => {
    await expect(payload.update({ collection: 'orders', id: orderA, data: { status: 'completed' }, overrideAccess: false, user: custA })).rejects.toThrow()
  })
})

describe('customers', () => {
  it('a customer can read and update only their own record', async () => {
    const res = await payload.find({ collection: 'customers', overrideAccess: false, user: custA })
    expect(res.docs.map((c) => c.id)).toEqual([custA.id])
    await expect(payload.update({ collection: 'customers', id: custB.id, data: { name: 'x' }, overrideAccess: false, user: custA })).rejects.toThrow()
    const me = await payload.update({ collection: 'customers', id: custA.id, data: { name: 'Ani' }, overrideAccess: false, user: custA })
    expect(me.name).toBe('Ani')
  })
})
