import type { CollectionSlug, Payload } from 'payload'
import * as d from './data'

type L = { id: string; en: string }

const richText = (text: string) => ({
  root: {
    type: 'root', format: '' as const, indent: 0, version: 1, direction: 'ltr' as const,
    children: text.split('\n\n').map((p) => ({
      type: 'paragraph', format: '' as const, indent: 0, version: 1, direction: 'ltr' as const, textFormat: 0,
      children: [{ type: 'text', text: p, format: 0, detail: 0, mode: 'normal', style: '', version: 1 }],
    })),
  },
})

/** Turn {id,en} leaves into `x` (Indonesian) + `xEn` (English) fields. Extra `xEn` keys on single-language fields are ignored by Payload. */
function flat(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(flat)
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      const o = v as Record<string, unknown> | null
      if (o && typeof o === 'object' && !Array.isArray(o) && Object.keys(o).length === 2 && 'id' in o && 'en' in o) {
        out[k] = o.id
        out[`${k}En`] = o.en
      } else out[k] = flat(v)
    }
    return out
  }
  return value
}

async function upsert(payload: Payload, collection: CollectionSlug, where: Record<string, unknown>, data: Record<string, unknown>) {
  const found = await payload.find({ collection, where: where as never, limit: 1, depth: 0 })
  const flatData = flat(data) as never
  return found.docs[0]
    ? payload.update({ collection, id: found.docs[0].id, data: flatData, depth: 0 })
    : payload.create({ collection, data: flatData, depth: 0 })
}

export async function seed(payload: Payload) {
  const log = (m: string) => payload.logger.info(`seed: ${m}`)

  if (process.env.SEED_ADMIN_EMAIL && process.env.SEED_ADMIN_PASSWORD) {
    const existing = await payload.find({ collection: 'users', where: { email: { equals: process.env.SEED_ADMIN_EMAIL } }, limit: 1 })
    if (!existing.docs.length) {
      await payload.create({ collection: 'users', data: { email: process.env.SEED_ADMIN_EMAIL, password: process.env.SEED_ADMIN_PASSWORD, role: 'admin', name: 'Admin' } })
      log('admin user created')
    }
  }

  const branchIds: Record<string, number> = {}
  for (const b of d.branches) {
    const { facilities, ...rest } = b
    const fac = { id: facilities.id.split('|'), en: facilities.en.split('|') }
    const doc = await upsert(payload, 'branches', { slug: { equals: b.slug } }, {
      ...rest,
      whatsapp: '6280000000000', // placeholder: real branch numbers pending from owner
      active: true,
      facilities: fac.id.map((label, i) => ({ label: { id: label, en: fac.en[i] } })),
    })
    branchIds[b.slug] = doc.id as number
  }
  log(`${d.branches.length} branches`)

  for (const [i, m] of d.menu.entries()) {
    const ids = m.branches === 'all' ? Object.values(branchIds) : (m.branches as string[]).map((s) => branchIds[s])
    await upsert(payload, 'menu-items', { name: { equals: (m.name as L).id } }, { ...m, branches: ids, available: true, order: i })
  }
  log(`${d.menu.length} menu items`)

  for (const p of d.products) await upsert(payload, 'products', { slug: { equals: p.slug } }, { ...p, active: true })
  log(`${d.products.length} products`)

  for (const [i, p] of d.pastries.entries()) await upsert(payload, 'pastries', { slug: { equals: p.slug } }, { ...p, order: i })
  log(`${d.pastries.length} pastries`)

  for (const a of d.articles) {
    const { days, body, ...rest } = a
    await upsert(payload, 'articles', { slug: { equals: a.slug } }, {
      ...rest,
      body: { id: richText(body.id), en: richText(body.en) } as unknown as L,
      _status: 'published',
      publishedAt: new Date(Date.now() - days * 86_400_000).toISOString(),
    })
  }
  log(`${d.articles.length} articles`)

  for (const p of d.policies) {
    await upsert(payload, 'pages', { slug: { equals: p.slug } }, { ...p, body: { id: richText(p.body.id), en: richText(p.body.en) } as unknown as L })
  }
  log('policy pages')

  const site = { contact: { email: 'hello@bestbatch.co.id', phone: '+62 21 5550 1020', whatsapp: '6280000000000', address: 'Jakarta Utara, Indonesia', instagram: 'https://instagram.com/' } }
  await payload.updateGlobal({ slug: 'site', data: site })
  await payload.updateGlobal({ slug: 'home-page', data: flat(d.home) as never })
  await payload.updateGlobal({ slug: 'about-page', data: flat(d.about) as never })
  log('globals')
}

