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

/** Split {id,en} leaves into two locale payloads. */
function pick(value: unknown, locale: 'id' | 'en'): unknown {
  if (Array.isArray(value)) return value.map((v) => pick(v, locale))
  if (value && typeof value === 'object') {
    const o = value as Record<string, unknown>
    if (Object.keys(o).length === 2 && 'id' in o && 'en' in o && typeof o.id === 'string') return o[locale]
    return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, pick(v, locale)]))
  }
  return value
}

async function upsert(payload: Payload, collection: CollectionSlug, where: Record<string, unknown>, data: Record<string, unknown>) {
  const found = await payload.find({ collection, where: where as never, limit: 1, depth: 0 })
  const idData = pick(data, 'id') as Record<string, unknown>
  const enData = pick(data, 'en') as Record<string, unknown>
  const doc = found.docs[0]
    ? await payload.update({ collection, id: found.docs[0].id, data: idData as never, locale: 'id', depth: 0 })
    : await payload.create({ collection, data: idData as never, locale: 'id', depth: 0 })
  // Re-send arrays with the ids Payload assigned so EN text lands on the same rows.
  const withIds = (en: unknown, saved: unknown): unknown => {
    if (Array.isArray(en) && Array.isArray(saved)) return en.map((row, i) => withIds(row, saved[i]))
    if (en && typeof en === 'object' && saved && typeof saved === 'object') {
      const s = saved as Record<string, unknown>
      const out = Object.fromEntries(Object.entries(en as Record<string, unknown>).map(([k, v]) => [k, withIds(v, s[k])]))
      return 'id' in s && Array.isArray(en) === false ? { ...out, id: s.id } : out
    }
    return en
  }
  await payload.update({ collection, id: doc.id, data: withIds(enData, doc) as never, locale: 'en', depth: 0 })
  return doc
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
    await upsert(payload, 'menu-items', { 'name': { equals: (m.name as L).id } }, { ...m, branches: ids, available: true, order: i })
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

  const site = { contact: { email: 'hello@bestbatch.co.id', phone: '+62 21 5550 1020', whatsapp: '6280000000000', address: { id: 'Jakarta Utara, Indonesia', en: 'North Jakarta, Indonesia' }, instagram: 'https://instagram.com/' }, grindOptions: d.grindOptions }
  for (const locale of ['id', 'en'] as const) {
    await payload.updateGlobal({ slug: 'site', locale, data: pick(site, locale) as never })
    await payload.updateGlobal({ slug: 'home-page', locale, data: pick(d.home, locale) as never })
    await payload.updateGlobal({ slug: 'about-page', locale, data: pick(d.about, locale) as never })
  }
  // Second pass keeps array row ids aligned between locales.
  for (const slug of ['site', 'home-page', 'about-page'] as const) {
    const saved = await payload.findGlobal({ slug, locale: 'id', depth: 0 })
    const src = slug === 'site' ? site : slug === 'home-page' ? d.home : d.about
    const en = pick(src, 'en') as Record<string, unknown>
    for (const [k, v] of Object.entries(en)) {
      const rows = (saved as unknown as Record<string, unknown>)[k]
      if (Array.isArray(v) && Array.isArray(rows)) en[k] = v.map((row, i) => ({ ...(row as object), id: (rows[i] as { id: string }).id }))
    }
    const id = pick(src, 'id') as Record<string, unknown>
    for (const [k, v] of Object.entries(id)) {
      const rows = (saved as unknown as Record<string, unknown>)[k]
      if (Array.isArray(v) && Array.isArray(rows)) id[k] = v.map((row, i) => ({ ...(row as object), id: (rows[i] as { id: string }).id }))
    }
    await payload.updateGlobal({ slug, locale: 'id', data: id as never })
    await payload.updateGlobal({ slug, locale: 'en', data: en as never })
  }
  log('globals')
}

