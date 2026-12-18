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
import type { Pastry } from '@/payload-types'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t, locale } = await pageContext(params)
  return pageMetadata({ locale, path: '/pastry', title: t.pastry.title, description: t.pastry.lead })
}

export default async function PastryPage({ params }: Props) {
  const { locale, t } = await pageContext(params)
  const [pastries, site] = await Promise.all([getPastries(locale), getSite(locale)])
  const wa = site.contact?.whatsapp || ''
  const groups: { title: string; items: Pastry[]; seasonal?: boolean }[] = [
    { title: t.pastry.featured, items: pastries.filter((x) => x.featured) },
    { title: t.pastry.seasonal, items: pastries.filter((x) => x.seasonal), seasonal: true },
    { title: t.pastry.all, items: pastries.filter((x) => !x.featured && !x.seasonal) },
  ]
  return (
    <>
      <header className={p.head}>
        <div className="container"><h1>{t.pastry.title}</h1><p className={p.lead}>{t.pastry.lead}</p></div>
      </header>
      {pastries.length === 0 && <p className={`container ${p.empty}`}>{t.common.empty}</p>}
      {groups.filter((g) => g.items.length).map((g, gi) => (
        <section key={g.title} className={`${p.section} ${gi === 1 ? p.paper : ''}`}>
          <div className="container">
            <h2>{g.title}</h2>
            <ul className={p.grid3} style={{ marginTop: 40 }}>
              {g.items.map((x) => (
                <li key={x.id} className={p.item}>
                  <Photo media={x.image} alt={x.name} ratio={gi === 0 ? '4 / 5' : '1 / 1'} sizes="(min-width: 1040px) 30vw, (min-width: 700px) 45vw, 100vw" placeholderLabel={t.common.placeholderPhoto} />
                  <h3>{x.name}</h3>
                  {x.description && <p>{x.description}</p>}
                  <div className={p.meta} style={{ marginTop: 14 }}>
                    {g.seasonal && <Stamp>{t.pastry.seasonal}</Stamp>}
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
