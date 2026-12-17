import type { Payload } from 'payload'

/** Live branch list + courier codes from the CMS, for getShippingOptions/resolveShippingOption. */
export async function shippingDeps(payload: Payload, locale: 'id' | 'en') {
  const [branches, site] = await Promise.all([
    payload.find({ collection: 'branches', where: { active: { equals: true } }, sort: 'order', locale, depth: 0, limit: 20 }),
    payload.findGlobal({ slug: 'site', depth: 0 }),
  ])
  return {
    branches: branches.docs.map((b) => ({ slug: b.slug, name: b.name })),
    couriers: (site.shippingCouriers || 'jne,sicepat,jnt,anteraja').split(',').map((c) => c.trim()).filter(Boolean),
  }
}
