import { beforeAll, describe, expect, it } from 'vitest'
import type { Payload } from 'payload'
import { getTestPayload, resetDb } from './helpers'
import { CartError, priceCart } from '@/lib/pricing'
import { holdStock, releaseStock } from '@/lib/stock'

let payload: Payload
let beans: { id: number; v250: string; v1k: string }
let mug: { id: number; v: string }
let hidden: { id: number; v: string }

const variantStock = async (productId: number, variantId: string) =>
  (await payload.findByID({ collection: 'products', id: productId, depth: 0 })).variants!.find((v) => v.id === variantId)!.stock

beforeAll(async () => {
  payload = await getTestPayload()
  await resetDb(payload, ['orders', 'products'])
  await payload.updateGlobal({ slug: 'site', data: { grindOptions: [{ value: 'whole-bean', label: 'Whole Bean' }, { value: 'espresso', label: 'Espresso' }] } })
  const b = await payload.create({
    collection: 'products', locale: 'id',
    data: { type: 'beans', name: 'Toraja', slug: 'toraja', active: true, variants: [
      { label: '250 g', price: 158000, stock: 5, weightGrams: 300 },
      { label: '1 kg', price: 570000, stock: 1, weightGrams: 1100 },
    ] },
  })
  beans = { id: b.id, v250: b.variants![0].id!, v1k: b.variants![1].id! }
  const m = await payload.create({ collection: 'products', locale: 'id', data: { type: 'merch', name: 'Mug', slug: 'mug', active: true, variants: [{ label: '300 ml', price: 88000, stock: 3, weightGrams: 500 }] } })
  mug = { id: m.id, v: m.variants![0].id! }
  const h = await payload.create({ collection: 'products', locale: 'id', data: { type: 'merch', name: 'Old', slug: 'old', active: false, variants: [{ label: 'x', price: 1, stock: 9, weightGrams: 1 }] } })
  hidden = { id: h.id, v: h.variants![0].id! }
})

describe('priceCart', () => {
  it('prices lines from the database and sums weight', async () => {
    const r = await priceCart(payload, [
      { productId: beans.id, variantId: beans.v250, grind: 'espresso', qty: 2 },
      { productId: mug.id, variantId: mug.v, grind: 'espresso', qty: 1 },
    ], 'id')
    expect(r.subtotal).toBe(2 * 158000 + 88000)
    expect(r.weightGrams).toBe(2 * 300 + 500)
    expect(r.items[0]).toMatchObject({ name: 'Toraja', variantLabel: '250 g', grind: 'espresso', unitPrice: 158000, qty: 2, lineTotal: 316000 })
    expect(r.items[1].grind).toBeUndefined() // grind ignored for merch
  })

  const bad: [string, () => unknown, CartError['code']][] = [
    ['empty cart', () => [], 'EMPTY'],
    ['qty 0', () => [{ productId: beans.id, variantId: beans.v250, qty: 0 }], 'INVALID_QTY'],
    ['qty -1', () => [{ productId: beans.id, variantId: beans.v250, qty: -1 }], 'INVALID_QTY'],
    ['qty 1.5', () => [{ productId: beans.id, variantId: beans.v250, qty: 1.5 }], 'INVALID_QTY'],
    ['qty 100', () => [{ productId: beans.id, variantId: beans.v250, qty: 100 }], 'INVALID_QTY'],
    ['unknown variant', () => [{ productId: beans.id, variantId: 'nope', qty: 1 }], 'NOT_FOUND'],
    ['unknown product', () => [{ productId: 999999, variantId: 'x', qty: 1 }], 'NOT_FOUND'],
    ['inactive product', () => [{ productId: hidden.id, variantId: hidden.v, qty: 1 }], 'INACTIVE'],
    ['bad grind', () => [{ productId: beans.id, variantId: beans.v250, grind: 'turkish', qty: 1 }], 'INVALID_GRIND'],
    ['more than stock', () => [{ productId: beans.id, variantId: beans.v1k, qty: 2 }], 'OUT_OF_STOCK'],
    ['not an array', () => 'oops', 'EMPTY'],
  ]
  it.each(bad)('rejects %s', async (_n, lines, code) => {
    await expect(priceCart(payload, lines() as never, 'id')).rejects.toMatchObject({ name: 'CartError', code })
  })
})

describe('stock hold', () => {
  it('lets exactly one of two parallel buyers take the last unit', async () => {
    const r = await priceCart(payload, [{ productId: beans.id, variantId: beans.v1k, qty: 1 }], 'id')
    const results = await Promise.allSettled([holdStock(payload, r.items), holdStock(payload, r.items)])
    expect(results.filter((x) => x.status === 'fulfilled')).toHaveLength(1)
    const rejected = results.find((x) => x.status === 'rejected') as PromiseRejectedResult
    expect(rejected.reason).toMatchObject({ code: 'OUT_OF_STOCK' })
    expect(await variantStock(beans.id, beans.v1k)).toBe(0)
    await releaseStock(payload, r.items)
    expect(await variantStock(beans.id, beans.v1k)).toBe(1)
  })

  it('holds nothing when one line of a multi-line order fails', async () => {
    const before = await variantStock(mug.id, mug.v)
    const items = [
      { product: mug.id, variantId: mug.v, qty: 1 },
      { product: beans.id, variantId: beans.v1k, qty: 5 },
    ]
    await expect(holdStock(payload, items as never)).rejects.toMatchObject({ code: 'OUT_OF_STOCK' })
    expect(await variantStock(mug.id, mug.v)).toBe(before)
  })
})
