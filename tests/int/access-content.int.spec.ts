import { beforeAll, describe, expect, it } from 'vitest'
import type { Payload } from 'payload'
import { pickLocale } from '@/lib/bilingual'
import { getTestPayload, makeUser, resetDb } from './helpers'

let payload: Payload
let admin: Awaited<ReturnType<typeof makeUser>>
let staff: Awaited<ReturnType<typeof makeUser>>
let menuItemId: number | string
let articleId: number | string

const anon = { overrideAccess: false } as const

beforeAll(async () => {
  payload = await getTestPayload()
  await resetDb(payload, ['inquiries', 'articles', 'menu-items', 'pastries', 'branches', 'pages', 'users'])
  admin = await makeUser(payload, 'admin')
  staff = await makeUser(payload, 'staff')
  const branch = await payload.create({
    collection: 'branches',
    data: { name: 'Sunter', slug: 'sunter', address: 'Jl. Danau Sunter Utara', note: 'Catatan cabang', whatsapp: '628000', active: true },
  })
  const item = await payload.create({
    collection: 'menu-items',
    data: { name: 'Kopi Susu', category: 'coffee', price: 32000, branches: [branch.id], available: true },
  })
  menuItemId = item.id
  const art = await payload.create({
    collection: 'articles',
    data: { title: 'Seduh V60', slug: 'seduh-v60', excerpt: 'Ringkas', _status: 'published', publishedAt: new Date().toISOString() },
  })
  articleId = art.id
  await payload.create({ collection: 'articles', data: { title: 'Draf', slug: 'draf', _status: 'draft' }, draft: true })
})

describe('anonymous visitors', () => {
  it('can read public content', async () => {
    for (const collection of ['branches', 'menu-items', 'pastries', 'pages'] as const) {
      await expect(payload.find({ collection, ...anon })).resolves.toBeDefined()
    }
    const arts = await payload.find({ collection: 'articles', ...anon })
    expect(arts.docs.map((a) => a.slug)).toEqual(['seduh-v60'])
  })

  it('cannot read inquiries or users', async () => {
    await expect(payload.find({ collection: 'inquiries', ...anon })).rejects.toThrow()
    await expect(payload.find({ collection: 'users', ...anon })).rejects.toThrow()
  })

  it('can create but not update an inquiry', async () => {
    const doc = await payload.create({
      collection: 'inquiries',
      data: { type: 'wholesale', name: 'Ani', email: 'ani@example.com', phone: '0812', message: 'Halo' },
      ...anon,
    })
    expect(doc.status).toBe('new')
    await expect(payload.update({ collection: 'inquiries', id: doc.id, data: { status: 'closed' }, ...anon })).rejects.toThrow()
  })
})

describe('staff', () => {
  const as = () => ({ overrideAccess: false, user: staff }) as const

  it('can toggle menu availability but not change price', async () => {
    const doc = await payload.update({ collection: 'menu-items', id: menuItemId, data: { available: false, price: 1 }, ...as() })
    expect(doc.available).toBe(false)
    expect(doc.price).toBe(32000)
  })

  it('can edit articles and inquiry status', async () => {
    await expect(payload.update({ collection: 'articles', id: articleId, data: { excerpt: 'Baru' }, ...as() })).resolves.toBeDefined()
    const inq = await payload.create({ collection: 'inquiries', data: { type: 'contact', name: 'B', email: 'b@example.com', phone: '1', message: 'x' }, overrideAccess: true })
    const upd = await payload.update({ collection: 'inquiries', id: inq.id, data: { status: 'in-progress' }, ...as() })
    expect(upd.status).toBe('in-progress')
  })

  it('cannot create branches or users', async () => {
    await expect(payload.create({ collection: 'branches', data: { name: 'X', slug: 'x', address: 'a', whatsapp: '1' }, ...as() })).rejects.toThrow()
    await expect(payload.create({ collection: 'users', data: { email: 'x@test.local', password: 'test-password-1', role: 'admin' }, ...as() })).rejects.toThrow()
  })
})

describe('admin', () => {
  it('can change menu price and create branches', async () => {
    const as = { overrideAccess: false, user: admin } as const
    const doc = await payload.update({ collection: 'menu-items', id: menuItemId, data: { price: 35000 }, ...as })
    expect(doc.price).toBe(35000)
    await expect(payload.create({ collection: 'branches', data: { name: 'Y', slug: 'y', address: 'a', whatsapp: '1' }, ...as })).resolves.toBeDefined()
  })
})

describe('bilingual content', () => {
  it('English site falls back to Indonesian when the English twin is empty', async () => {
    const res = await payload.find({ collection: 'branches', where: { slug: { equals: 'sunter' } }, ...anon })
    expect(pickLocale(res.docs[0], 'en').note).toBe('Catatan cabang')
  })
})
