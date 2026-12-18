import { cache } from 'react'
import type { Locale } from '@/lib/i18n'
import type { FooterBranch, FooterContact } from '@/components/site/Footer'
import { payload } from '@/lib/payload'
import { pickLocale } from '@/lib/bilingual'

const pub = { depth: 1, overrideAccess: false } as const

export const getBranches = cache(async (locale: Locale) => {
  const p = await payload()
  const res = await p.find({ collection: 'branches', where: { active: { equals: true } }, limit: 20, ...pub })
  return pickLocale(res.docs, locale)
})

export const getBranch = cache(async (locale: Locale, slug: string) => {
  const p = await payload()
  const res = await p.find({ collection: 'branches', where: { slug: { equals: slug }, active: { equals: true } }, limit: 1, ...pub })
  return pickLocale(res.docs[0] ?? null, locale)
})

export const getSite = cache(async (locale: Locale) => pickLocale(await (await payload()).findGlobal({ slug: 'site', ...pub }), locale))
export const getHome = cache(async (locale: Locale) => pickLocale(await (await payload()).findGlobal({ slug: 'home-page', ...pub }), locale))
export const getAbout = cache(async (locale: Locale) => pickLocale(await (await payload()).findGlobal({ slug: 'about-page', ...pub }), locale))

export const getMenuItems = cache(async (locale: Locale) => {
  const res = await (await payload()).find({ collection: 'menu-items', limit: 200, ...pub, depth: 0 })
  return pickLocale(res.docs, locale)
})

export const getPastries = cache(async (locale: Locale) => {
  const res = await (await payload()).find({ collection: 'pastries', limit: 100, ...pub })
  return pickLocale(res.docs, locale)
})

export const getProducts = cache(async (locale: Locale, opts: { type?: 'beans' | 'merch'; featured?: boolean; sort?: string[]; limit?: number } = {}) => {
  const where: Record<string, unknown> = { active: { equals: true } }
  if (opts.type) where.type = { equals: opts.type }
  if (opts.featured) where.featured = { equals: true }
  const res = await (await payload()).find({ collection: 'products', where: where as never, sort: opts.sort, limit: opts.limit ?? 100, ...pub })
  return pickLocale(res.docs, locale)
})

export const getProduct = cache(async (locale: Locale, slug: string) => {
  const res = await (await payload()).find({ collection: 'products', where: { slug: { equals: slug }, active: { equals: true } }, limit: 1, ...pub })
  return pickLocale(res.docs[0] ?? null, locale)
})

export const getArticles = cache(async (locale: Locale, limit = 50) => {
  const res = await (await payload()).find({ collection: 'articles', limit, sort: '-publishedAt', ...pub })
  return pickLocale(res.docs, locale)
})

export const getArticle = cache(async (locale: Locale, slug: string) => {
  const res = await (await payload()).find({ collection: 'articles', where: { slug: { equals: slug } }, limit: 1, ...pub })
  return pickLocale(res.docs[0] ?? null, locale)
})

export const getPolicy = cache(async (locale: Locale, slug: 'terms' | 'refund' | 'privacy') => {
  const res = await (await payload()).find({ collection: 'pages', where: { slug: { equals: slug } }, limit: 1, ...pub })
  return pickLocale(res.docs[0] ?? null, locale)
})

export async function getSiteChrome(locale: Locale): Promise<{ branches: FooterBranch[]; contact: FooterContact }> {
  const [branches, site] = await Promise.all([getBranches(locale), getSite(locale)])
  return {
    branches: branches.map((b) => ({ name: b.name, slug: b.slug, address: b.address })),
    contact: { email: site.contact?.email, phone: site.contact?.phone, instagram: site.contact?.instagram },
  }
}
