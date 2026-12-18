import { cache } from 'react'
import type { Locale } from '@/lib/i18n'
import type { FooterBranch, FooterContact } from '@/components/site/Footer'
import { payload } from '@/lib/payload'

const pub = { depth: 1, overrideAccess: false } as const

export const getBranches = cache(async (locale: Locale) => {
  const p = await payload()
  const res = await p.find({ collection: 'branches', locale, where: { active: { equals: true } }, limit: 20, ...pub })
  return res.docs
})

export const getBranch = cache(async (locale: Locale, slug: string) => {
  const p = await payload()
  const res = await p.find({ collection: 'branches', locale, where: { slug: { equals: slug }, active: { equals: true } }, limit: 1, ...pub })
  return res.docs[0] ?? null
})

export const getSite = cache(async (locale: Locale) => (await payload()).findGlobal({ slug: 'site', locale, ...pub }))
export const getHome = cache(async (locale: Locale) => (await payload()).findGlobal({ slug: 'home-page', locale, ...pub }))
export const getAbout = cache(async (locale: Locale) => (await payload()).findGlobal({ slug: 'about-page', locale, ...pub }))

export const getMenuItems = cache(async (locale: Locale) => {
  const res = await (await payload()).find({ collection: 'menu-items', locale, limit: 200, ...pub, depth: 0 })
  return res.docs
})

export const getPastries = cache(async (locale: Locale) => {
  const res = await (await payload()).find({ collection: 'pastries', locale, limit: 100, ...pub })
  return res.docs
})

export const getProducts = cache(async (locale: Locale, opts: { type?: 'beans' | 'merch'; featured?: boolean; sort?: string[]; limit?: number } = {}) => {
  const where: Record<string, unknown> = { active: { equals: true } }
  if (opts.type) where.type = { equals: opts.type }
  if (opts.featured) where.featured = { equals: true }
  const res = await (await payload()).find({ collection: 'products', locale, where: where as never, sort: opts.sort, limit: opts.limit ?? 100, ...pub })
  return res.docs
})

export const getProduct = cache(async (locale: Locale, slug: string) => {
  const res = await (await payload()).find({ collection: 'products', locale, where: { slug: { equals: slug }, active: { equals: true } }, limit: 1, ...pub })
  return res.docs[0] ?? null
})

export const getArticles = cache(async (locale: Locale, limit = 50) => {
  const res = await (await payload()).find({ collection: 'articles', locale, limit, sort: '-publishedAt', ...pub })
  return res.docs
})

export const getArticle = cache(async (locale: Locale, slug: string) => {
  const res = await (await payload()).find({ collection: 'articles', locale, where: { slug: { equals: slug } }, limit: 1, ...pub })
  return res.docs[0] ?? null
})

export const getPolicy = cache(async (locale: Locale, slug: 'terms' | 'refund' | 'privacy') => {
  const res = await (await payload()).find({ collection: 'pages', locale, where: { slug: { equals: slug } }, limit: 1, ...pub })
  return res.docs[0] ?? null
})

export async function getSiteChrome(locale: Locale): Promise<{ branches: FooterBranch[]; contact: FooterContact }> {
  const [branches, site] = await Promise.all([getBranches(locale), getSite(locale)])
  return {
    branches: branches.map((b) => ({ name: b.name, slug: b.slug, address: b.address })),
    contact: { email: site.contact?.email, phone: site.contact?.phone, instagram: site.contact?.instagram },
  }
}
