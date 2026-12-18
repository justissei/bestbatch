import type { Metadata } from 'next'
import { pageContext } from '@/lib/page'
import { pageMetadata } from '@/lib/seo'
import { getPastries, getSite } from '@/lib/content'
import { rupiah } from '@/lib/format'
import { pastryOrderMessage, waLink } from '@/lib/whatsapp'
import { Button } from '@/components/site/Button'
import { Photo } from '@/components/site/Photo'
import { Stamp } from '@/components/site/Stamp'
import p from '@/components/site/page.module.css'
import Link from 'next/link'
import f from '@/components/site/Filters.module.css'
import { groupPastries, PASTRY_CATEGORIES } from '@/lib/pastryGroups'
import { localizedPath } from '@/lib/i18n'

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ category?: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t, locale } = await pageContext(params)
  return pageMetadata({ locale, path: '/pastry', title: t.pastry.title, description: t.pastry.lead })
}

export default async function PastryPage({ params, searchParams }: Props) {
  const { locale, t } = await pageContext(params)
  const [pastries, site, sp] = await Promise.all([getPastries(locale), getSite(locale), searchParams])
  const wa = site.contact?.whatsapp || ''
  const category = PASTRY_CATEGORIES.find((c) => c === sp.category)
  const groups = groupPastries(pastries, category)
  const href = (c?: string) => localizedPath(locale, c ? `/pastry?category=${c}` : '/pastry')
  return (
    <>
      <header className={p.head}>
        <div className="container"><h1>{t.pastry.title}</h1><p className={p.lead}>{t.pastry.lead}</p></div>
      </header>
      {pastries.length > 0 && (
        <nav className="container" aria-label={t.pastry.category}>
          <div className={f.bar}>
            <div className={f.group}>
              <span className={f.label}>{t.pastry.category}</span>
              <Link className={f.chip} href={href()} aria-current={!category ? 'true' : undefined}>{t.product.filterAll}</Link>
              {PASTRY_CATEGORIES.map((c) => <Link key={c} className={f.chip} href={href(c)} aria-current={category === c ? 'true' : undefined}>{t.pastry[c]}</Link>)}
            </div>
          </div>
        </nav>
      )}
      {groups.length === 0 && <p className={`container ${p.empty}`}>{t.common.empty}</p>}
      {groups.map((g, gi) => (
        <section key={g.category} className={`${p.section} ${gi % 2 ? p.paper : ''}`}>
          <div className="container">
            <h2>{t.pastry[g.category]}</h2>
            <ul className={p.grid3} style={{ marginTop: 40 }}>
              {g.items.map((x) => (
                <li key={x.id} className={p.item}>
                  <Photo media={x.image} alt={x.name} ratio="4 / 5" sizes="(min-width: 1040px) 30vw, (min-width: 700px) 45vw, 100vw" placeholderLabel={t.common.placeholderPhoto} />
                  <h3>{x.name}</h3>
                  {x.description && <p>{x.description}</p>}
                  <div className={p.meta} style={{ marginTop: 14 }}>
                    {x.featured && <Stamp>{t.pastry.signature}</Stamp>}
                    {x.seasonal && <Stamp>{t.pastry.seasonal}</Stamp>}
                    {x.indicativePrice ? <span className={p.price}>{t.pastry.indicative} {rupiah(x.indicativePrice)}</span> : null}
                  </div>
                  {wa && <div style={{ marginTop: 16 }}><Button href={waLink(wa, pastryOrderMessage(locale, x.name ?? undefined))} external variant="ghost">{t.pastry.order}</Button></div>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}
      <section className={`${p.section} ${p.ink}`}>
        <div className={`container ${p.log}`}>
          <p className={p.logLabel}>Catering</p>
          <div>
            <h2 style={{ maxWidth: '18ch' }}>{t.pastry.cateringTitle}</h2>
            <p className={p.lead} style={{ color: 'var(--grey-300)' }}>{t.pastry.cateringBody}</p>
            {wa && <div className={p.actions}><a href={waLink(wa, pastryOrderMessage(locale))} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', minHeight: 48, padding: '12px 24px', background: 'var(--paper)', color: 'var(--ink)', fontWeight: 600, textDecoration: 'none', borderRadius: 'var(--radius)' }}>{t.pastry.cateringCta}</a></div>}
          </div>
        </div>
      </section>
    </>
  )
}
