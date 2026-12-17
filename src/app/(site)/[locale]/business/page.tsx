import type { Metadata } from 'next'
import { pageContext } from '@/lib/page'
import { pageMetadata } from '@/lib/seo'
import { getAbout } from '@/lib/content'
import { Button } from '@/components/site/Button'
import { InquiryForm } from '@/components/forms/InquiryForm'
import p from '@/components/site/page.module.css'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t, locale } = await pageContext(params)
  return pageMetadata({ locale, path: '/business', title: t.business.title, description: t.business.lead })
}

export default async function BusinessPage({ params }: Props) {
  const { locale, t } = await pageContext(params)
  const about = await getAbout(locale)
  const b = t.business
  const offers = Object.entries(b.offers) as [keyof typeof t.forms.types, string][]
  return (
    <>
      <header className={p.head}>
        <div className="container">
          <h1>{b.title}</h1>
          <p className={p.lead}>{b.lead}</p>
          <div className={p.actions}><Button href="#form">{b.toForm}</Button></div>
        </div>
      </header>

      <section className={p.section}>
        <div className={`container ${p.log}`}>
          <h2 className={p.logLabel}>{b.capabilityTitle}</h2>
          <div style={{ display: 'grid', gap: 40, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))' }}>
            {b.capability.map((c) => (
              <div key={c.title}>
                <h3 style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.6rem)' }}>{c.title}</h3>
                <p className={p.lead} style={{ marginTop: 12 }}>{c.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {!!about.facts?.length && (
        <section className={`${p.sectionTight} ${p.ink}`}>
          <div className={`container ${p.log}`}>
            <p className={p.logLabel}>{b.factsLabel}</p>
            <dl style={{ display: 'grid', gap: 32, gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
              {about.facts.map((f) => (
                <div key={f.id}>
                  <dt style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.6rem, 6vw, 4rem)', lineHeight: 1 }}>{f.value}</dt>
                  <dd style={{ margin: '10px 0 0', color: 'var(--grey-300)' }}>{f.label}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      <section className={p.section}>
        <div className={`container ${p.log}`}>
          <h2 className={p.logLabel}>{b.offersTitle}</h2>
          <ul className={p.rows}>
            {offers.map(([k, body]) => (
              <li key={k} className={p.row} style={{ gridTemplateColumns: 'minmax(0,1fr) minmax(0,1.5fr)' }}>
                <h3>{t.forms.types[k]}</h3><p>{body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="form" className={`${p.section} ${p.paper}`} style={{ scrollMarginTop: 80 }}>
        <div className="container">
          <h2>{b.formTitle}</h2>
          <p className={p.lead} style={{ marginBottom: 32 }}>{b.formLead}</p>
          <InquiryForm t={t} />
        </div>
      </section>
    </>
  )
}
