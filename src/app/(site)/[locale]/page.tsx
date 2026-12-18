import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getDictionary, isLocale, localizedPath } from '@/lib/i18n'
import { getBranches, getHome, getPastries, getProducts } from '@/lib/content'
import { rupiah } from '@/lib/format'
import { Magnetic } from '@/components/site/Magnetic'
import { Button } from '@/components/site/Button'
import { Photo } from '@/components/site/Photo'
import { Stamp } from '@/components/site/Stamp'
import type { Metadata } from 'next'
import { jsonLd, pageMetadata, siteUrl } from '@/lib/seo'
import p from '@/components/site/page.module.css'
import s from './home.module.css'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const t = await getDictionary(locale)
  const title = `${t.meta.siteName} · ${t.meta.tagline}`
  return { ...pageMetadata({ locale, path: '/', title, description: t.meta.description }), title: { absolute: title } }
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const [t, home, beans, pastries, branches] = await Promise.all([
    getDictionary(locale),
    getHome(locale),
    getProducts(locale, { type: 'beans', sort: ['-featured', '-roastDate', '-createdAt'], limit: 4 }),
    getPastries(locale),
    getBranches(locale),
  ])
  const path = (x: string) => localizedPath(locale, x)
  const featuredPastry = pastries.filter((x) => x.featured).slice(0, 3)
  const ph = t.common.placeholderPhoto

  const org = { '@context': 'https://schema.org', '@type': 'Organization', name: 'Best Batch', url: siteUrl(), slogan: 'Uncommonly Made ◆ Uncommon Good' }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(org)} />
      <section className={p.paper}>
        <div className={`container ${s.hero}`}>
          <div>
            <h1 className={s.mark}>Best <span aria-hidden="true">\</span> <em className={s.batch}>Batch</em></h1>
            <p className={s.tagline}>{t.meta.tagline}</p>
            {home.heroIntro && <p className={s.intro}>{home.heroIntro}</p>}
            <div className={p.actions}>
              <Magnetic><Button href={path('/roastery')}>{t.home.heroCtaBeans}</Button></Magnetic>
              <Magnetic><Button href={path('/locations')} variant="ghost">{t.home.heroCtaBranches}</Button></Magnetic>
            </div>
          </div>
          <div data-parallax><Photo media={home.heroImage} alt="Best Batch" ratio="4 / 3" sizes="(min-width: 960px) 55vw, 100vw" priority placeholderLabel={ph} /></div>
        </div>
      </section>

      <section className={p.section}>
        <div className={`container ${s.split}`}>
          <div>
            <p className={p.logLabel}>{t.home.logLabel}</p>
            <h2 style={{ marginTop: 8 }}>{t.home.featuredTitle}</h2>
            <ul className={p.rows} style={{ marginTop: 32 }}>
              {beans.map((b) => (
                <li key={b.id}>
                  <Link className={p.row} href={path(`/shop/${b.slug}`)}>
                    <h3>{b.name}</h3>
                    <span className={p.meta}>
                      {b.origin && <span>{b.origin}</span>}
                      {b.lot && <Stamp>{`${t.product.lot} ${b.lot}`}</Stamp>}
                    </span>
                    <span className={p.price}>{t.common.from} {rupiah(Math.min(...(b.variants ?? []).map((v) => v.price)))}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className={p.logLabel}>{t.home.pastryLabel}</p>
            <h2 style={{ marginTop: 8 }}>{t.home.pastryTitle}</h2>
            <ul className={s.pastries} style={{ marginTop: 32 }}>
              {featuredPastry.map((x, i) => (
                <li key={x.id}>
                  <Photo media={x.image} alt={x.name} ratio={i === 0 ? '16 / 9' : '1 / 1'} sizes="(min-width: 1000px) 30vw, 50vw" placeholderLabel={ph} />
                  <h3>{x.name}</h3>
                </li>
              ))}
            </ul>
            <p style={{ marginTop: 20 }}><Link className="text-link" href={path('/pastry')}>{t.home.allPastry}</Link></p>
          </div>
        </div>
      </section>

      <section className={`${p.section} ${p.paper}`}>
        <div className="container">
          <p className={p.logLabel}>{t.home.linesLabel}</p>
          <h2 style={{ marginTop: 8, maxWidth: '18ch' }}>{t.home.linesTitle}</h2>
          <div className={s.lines} style={{ marginTop: 40 }}>
            {(home.businessLines ?? []).map((l) => (
              <Link key={l.id} data-reveal className={s.line} href={path(l.link || '/')}>
                <h3>{l.title}</h3>
                <p>{l.body}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className={p.section}>
        <div className="container">
          <p className={p.logLabel}>{t.home.branchesLabel}</p>
          <h2 style={{ marginTop: 8 }}>{t.home.branchesTitle}</h2>
          <ul className={p.grid3} style={{ marginTop: 40 }}>
            {branches.map((b) => (
              <li key={b.id} className={p.item}>
                <Link href={path(`/locations/${b.slug}`)} style={{ textDecoration: 'none' }}>
                  <Photo media={b.image} alt={b.name} sizes="(min-width: 1040px) 30vw, (min-width: 700px) 45vw, 100vw" placeholderLabel={ph} />
                  <h3>{b.name}</h3>
                </Link>
                <p>{b.address}</p>
                {b.hours?.[0] && <p style={{ marginTop: 12 }}><Stamp tone="ghost">{`${b.hours[0].label} ${b.hours[0].time}`}</Stamp></p>}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={`${p.section} ${p.ink}`}>
        <div className="container">
          <p className={p.logLabel}>{t.home.storyLabel}</p>
          {home.quote && (
            <blockquote style={{ margin: '16px 0 0' }}>
              <p className={s.quote}>“{home.quote}”</p>
              {home.quoteBy && <footer className={s.quoteBy}>{home.quoteBy}</footer>}
            </blockquote>
          )}
          <ul className={s.principles}>
            {(home.principles ?? []).map((x) => (
              <li key={x.id}><h3>{x.title}</h3><p>{x.body}</p></li>
            ))}
          </ul>
          <p style={{ marginTop: 40 }}><Link className="text-link" href={path('/about')}>{t.home.readStory}</Link></p>
        </div>
      </section>

      <section className={p.sectionTight}>
        <div className="container">
          {/* TODO(loyalty): stamp card not built yet; shown as Coming Soon, not interactive (owner decision). */}
          <div className={s.stampCard} aria-disabled="true">
            <div>
              <p className={p.logLabel}>{t.home.stampLabel}</p>
              <h2 style={{ marginTop: 8, fontSize: 'clamp(1.5rem, 3vw, 2.2rem)' }}>{t.account.stampTitle}</h2>
              <p style={{ marginTop: 12, maxWidth: '48ch' }}>{t.account.stampBody}</p>
              <p style={{ marginTop: 16 }}><Stamp tone="solid">{t.common.comingSoon}</Stamp></p>
            </div>
            <div className={s.stampGrid} aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <span key={i} />)}</div>
          </div>
        </div>
      </section>

      <section className={`${p.section} ${p.paper}`}>
        <div className={`container ${p.log}`}>
          <p className={p.logLabel}>{t.nav.business}</p>
          <div>
            <h2 style={{ maxWidth: '20ch' }}>{t.home.b2bTitle}</h2>
            <p className={p.lead}>{t.home.b2bBody}</p>
            <div className={p.actions}><Button href={path('/business')}>{t.home.b2bCta}</Button></div>
          </div>
        </div>
      </section>
    </>
  )
}
