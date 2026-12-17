import type { Metadata } from 'next'
import { pageContext } from '@/lib/page'
import { pageMetadata } from '@/lib/seo'
import { getAbout, getHome } from '@/lib/content'
import { Photo } from '@/components/site/Photo'
import p from '@/components/site/page.module.css'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t, locale } = await pageContext(params)
  const about = await getAbout(locale)
  return pageMetadata({ locale, path: '/about', title: t.about.title, description: about.intro })
}

export default async function AboutPage({ params }: Props) {
  const { locale, t } = await pageContext(params)
  const [about, home] = await Promise.all([getAbout(locale), getHome(locale)])
  return (
    <>
      <header className={p.head}>
        <div className="container">
          <h1>{t.about.title}</h1>
          {about.intro && <p className={p.lead} style={{ fontSize: '1.25rem', maxWidth: '52ch' }}>{about.intro}</p>}
        </div>
      </header>
      {(about.chapters ?? []).map((c, i) => (
        <section key={c.id} className={p.section}>
          <div className="container" style={{ display: 'grid', gap: 40, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))', alignItems: 'center' }}>
            <div style={{ order: i % 2 ? 2 : 0 }}>
              <Photo media={c.image} alt={c.title} ratio={i % 2 ? '1 / 1' : '4 / 3'} sizes="(min-width: 900px) 45vw, 100vw" placeholderLabel={t.common.placeholderPhoto} />
            </div>
            <div>
              {c.label && <p className={p.logLabel}>{c.label}</p>}
              <h2 style={{ marginTop: 8 }}>{c.title}</h2>
              {c.body && <p className={p.lead}>{c.body}</p>}
            </div>
          </div>
        </section>
      ))}
      {!!about.facts?.length && (
        <section className={`${p.section} ${p.ink}`}>
          <div className={`container ${p.log}`}>
            <p className={p.logLabel}>{t.about.factsLabel}</p>
            <dl style={{ display: 'grid', gap: 32, gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
              {about.facts.map((f) => (
                <div key={f.id}>
                  <dt style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.8rem, 6vw, 4.5rem)', lineHeight: 1 }}>{f.value}</dt>
                  <dd style={{ margin: '10px 0 0', color: 'var(--grey-300)' }}>{f.label}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}
      {!!home.principles?.length && (
        <section className={p.section}>
          <div className={`container ${p.log}`}>
            <p className={p.logLabel}>{t.about.principlesLabel}</p>
            <ul className={p.rows}>
              {home.principles.map((x) => (
                <li key={x.id} className={p.row} style={{ gridTemplateColumns: 'minmax(0,1fr) minmax(0,1.4fr)' }}><h3>{x.title}</h3><p>{x.body}</p></li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  )
}
