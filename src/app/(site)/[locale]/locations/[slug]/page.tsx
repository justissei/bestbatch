import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { pageContext } from '@/lib/page'
import { branchJsonLd, jsonLd, pageMetadata } from '@/lib/seo'
import { localizedPath } from '@/lib/i18n'
import { getBranch, getMenuItems } from '@/lib/content'
import { rupiah } from '@/lib/format'
import { BranchDetail } from '@/components/branches/BranchDetail'
import p from '@/components/site/page.module.css'

type Props = { params: Promise<{ locale: string; slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await pageContext(params)
  const b = await getBranch(locale, (await params).slug)
  return b ? pageMetadata({ locale, path: `/locations/${b.slug}`, title: b.name, description: b.address }) : {}
}

export default async function BranchPage({ params }: Props) {
  const { locale, t } = await pageContext(params)
  const branch = await getBranch(locale, (await params).slug)
  if (!branch) notFound()
  const menu = (await getMenuItems(locale)).filter((m) => (m.branches ?? []).some((b) => (typeof b === 'object' ? b.id : b) === branch.id))
  const cats = ['coffee', 'non-coffee', 'food'] as const
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(branchJsonLd(branch, locale))} />
      <section className={`${p.section} ${p.paper}`}>
        <div className="container">
          <p className={p.logLabel}><Link className="text-link" href={localizedPath(locale, '/locations')}>{t.locations.title}</Link></p>
          <div style={{ marginTop: 16 }}><BranchDetail branch={branch} t={t} locale={locale} heading="h1" /></div>
        </div>
      </section>
      <section className={p.section}>
        <div className="container">
          <h2>{t.locations.menuHere}</h2>
          {menu.length === 0 && <p className={p.empty}>{t.menu.emptyFiltered}</p>}
          {cats.map((c) => {
            const items = menu.filter((m) => m.category === c)
            if (!items.length) return null
            return (
              <div key={c} className={p.log} style={{ marginTop: 40 }}>
                <h3 className={p.logLabel}>{t.menu[c]}</h3>
                <ul className={p.rows}>
                  {items.map((m) => (
                    <li key={m.id} className={p.row}>
                      <strong>{m.name}</strong>
                      <span className="muted">{m.available ? m.description : t.menu.soldOut}</span>
                      <span className={p.price}>{rupiah(m.price)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
          <p style={{ marginTop: 32 }}><Link className="text-link" href={localizedPath(locale, `/menu?branch=${branch.slug}`)}>{t.locations.fullMenu}</Link></p>
        </div>
      </section>
    </>
  )
}
