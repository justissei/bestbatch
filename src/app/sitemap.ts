import type { MetadataRoute } from 'next'
import { getPayload } from 'payload'
import config from '@payload-config'
import { locales } from '@/lib/i18n'
import { siteUrl } from '@/lib/seo'

export const revalidate = 3600

const staticPaths = ['/', '/menu', '/locations', '/roastery', '/pastry', '/shop', '/business', '/about', '/journal', '/contact', '/terms', '/refund', '/privacy']

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayload({ config })
  const q = { depth: 0, limit: 500, pagination: false } as const
  const [branches, products, articles] = await Promise.all([
    payload.find({ collection: 'branches', where: { active: { equals: true } }, ...q }),
    payload.find({ collection: 'products', where: { active: { equals: true } }, ...q }),
    payload.find({ collection: 'articles', where: { _status: { equals: 'published' } }, ...q }),
  ])
  const paths = [
    ...staticPaths.map((p) => ({ p, at: undefined as string | undefined })),
    ...branches.docs.map((d) => ({ p: `/locations/${d.slug}`, at: d.updatedAt })),
    ...products.docs.map((d) => ({ p: `/shop/${d.slug}`, at: d.updatedAt })),
    ...articles.docs.map((d) => ({ p: `/journal/${d.slug}`, at: d.updatedAt })),
  ]
  const u = (l: string, p: string) => `${siteUrl()}/${l}${p === '/' ? '' : p}`
  return paths.flatMap(({ p, at }) => locales.map((l) => ({
    url: u(l, p),
    lastModified: at ? new Date(at) : undefined,
    alternates: { languages: Object.fromEntries(locales.map((x) => [x, u(x, p)])) },
  })))
}
