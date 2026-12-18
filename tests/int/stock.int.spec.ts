import { beforeAll, describe, expect, it } from 'vitest'
import type { Payload } from 'payload'
import { getTestPayload, makeUser, resetDb } from './helpers'

let payload: Payload
let admin: Awaited<ReturnType<typeof makeUser>>
let staff: Awaited<ReturnType<typeof makeUser>>
let id: number

beforeAll(async () => {
  payload = await getTestPayload()
  await resetDb(payload, ['products', 'users'])
  admin = await makeUser(payload, 'admin')
  staff = await makeUser(payload, 'staff')
  id = (await payload.create({ collection: 'products', data: { type: 'beans', name: 'Kerinci', slug: 'kerinci', active: true, variants: [{ label: '250 g', price: 100000, stock: 5, weightGrams: 300 }, { label: '1 kg', price: 350000, stock: 2, weightGrams: 1100 }] } })).id
})

const rows = async () => (await payload.findByID({ collection: 'products', id, depth: 0 })).variants!

describe('stock editing', () => {
  it('admin types the new stock number directly', async () => {
    const v = await rows()
    await payload.update({ collection: 'products', id, data: { variants: [{ ...v[0], stock: 40 }, v[1]] }, overrideAccess: false, user: admin })
    expect((await rows()).map((x) => x.stock)).toEqual([40, 2])
  })

  it('staff can set stock but not rename, reprice, add or remove variants', async () => {
    const v = await rows()
    await payload.update({
      collection: 'products', id, overrideAccess: false, user: staff,
      data: { name: 'Hacked', variants: [{ ...v[0], stock: 12, price: 1, label: 'x' }] },
    })
    const after = await payload.findByID({ collection: 'products', id, depth: 0 })
    expect(after.name).toBe('Kerinci')
    expect(after.variants!.map((x) => [x.label, x.price, x.stock])).toEqual([['250 g', 100000, 12], ['1 kg', 350000, 2]])
  })
})
