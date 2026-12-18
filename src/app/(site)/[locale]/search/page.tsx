import type { Metadata } from 'next'
import Link from 'next/link'
import type { Where } from 'payload'
import { pageContext } from '@/lib/page'
import { localizedPath } from '@/lib/i18n'
import { payload } from '@/lib/payload'
import { pageMetadata } from '@/lib/seo'
import { SearchBar } from '@/components/site/SearchBar'
import p from '@/components/site/page.module.css'

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ q?: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t, locale } = await pageContext(params)
  return pageMetadata({ locale, path: '/search', title: t.search.title, noindex: true })
}

export default async function SearchPage({ params, searchParams }: Props) {
  const { locale, t } = await pageContext(params)
  const q = ((await searchParams).q ?? '').trim().slice(0, 80)
  const ready = q.length >= 2
  const db = await payload()
  const opts = { depth: 0, limit: 12, overrideAccess: false } as const
  const like = (field: string): Where => ({ [field]: { like: q } })
  const [products, pastries, menu, articles] = ready
    ? await Promise.all([
        db.find({ collection: 'products', where: { and: [{ active: { equals: true } }, { or: [like('name'), like('tastingNotes'), like('tastingNotesEn'), like('origin')] }] }, ...opts }),
        db.find({ collection: 'pastries', where: like('name'), ...opts }),
        db.find({ collection: 'menu-items', where: like('name'), ...opts }),
        db.find({ collection: 'articles', where: { or: [like('title'), like('excerpt'), like('excerptEn')] }, ...opts }),
      ])
    : [null, null, null, null]

  const groups = [
    { label: t.search.products, items: products?.docs.map((d) => ({ id: d.id, name: d.name, href: `/shop/${d.slug}` })) ?? [] },
    { label: t.search.pastries, items: pastries?.docs.map((d) => ({ id: d.id, name: d.name, href: '/pastry' })) ?? [] },
    { label: t.search.menu, items: menu?.docs.map((d) => ({ id: d.id, name: d.name, href: '/menu' })) ?? [] },
    { label: t.search.articles, items: articles?.docs.map((d) => ({ id: d.id, name: d.title, href: `/journal/${d.slug}` })) ?? [] },
  ].filter((g) => g.items.length)

  return (
    <>
      <header className={p.head} style={{ paddingBlock: '48px 40px' }}>
        <div className="container">
          <h1 style={{ marginBottom: 28 }}>{t.search.title}</h1>
          <SearchBar action={localizedPath(locale, '/search')} t={t.search} q={q} />
        </div>
      </header>
      <section className={`container ${p.sectionTight}`} aria-live="polite">
        {!ready && q && <p className={p.empty}>{t.search.minChars}</p>}
        {ready && groups.length === 0 && <p className={p.empty}>{t.search.noResults} “{q}”.</p>}
        <div style={{ display: 'grid', gap: 48 }}>
          {groups.map((g) => (
            <div key={g.label} className={p.log}>
              <h2 className={p.logLabel}>{g.label}</h2>
              <ul className={p.rows}>
                {g.items.map((i) => (
                  <li key={i.id}><Link className={p.row} href={localizedPath(locale, i.href)}><strong>{i.name}</strong></Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
