import type { Metadata } from 'next'
import Link from 'next/link'
import { pageContext } from '@/lib/page'
import { pageMetadata } from '@/lib/seo'
import { localizedPath } from '@/lib/i18n'
import { getArticles } from '@/lib/content'
import { shortDate } from '@/lib/format'
import { Photo } from '@/components/site/Photo'
import { Stamp } from '@/components/site/Stamp'
import p from '@/components/site/page.module.css'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t, locale } = await pageContext(params)
  return pageMetadata({ locale, path: '/journal', title: t.journal.title, description: t.journal.lead })
}

export default async function JournalPage({ params }: Props) {
  const { locale, t } = await pageContext(params)
  const articles = await getArticles(locale)
  const [first, ...rest] = articles
  return (
    <>
      <header className={p.head}>
        <div className="container"><h1>{t.journal.title}</h1><p className={p.lead}>{t.journal.lead}</p></div>
      </header>
      <section className={p.section}>
        <div className="container">
          {!first && <p className={p.empty}>{t.common.empty}</p>}
          {first && (
            <Link href={localizedPath(locale, `/journal/${first.slug}`)} className={p.log} style={{ textDecoration: 'none' }}>
              <Photo media={first.cover} alt={first.title} ratio="3 / 2" sizes="(min-width: 900px) 40vw, 100vw" priority placeholderLabel={t.common.placeholderPhoto} />
              <div>
                <Stamp tone="ghost">{shortDate(first.publishedAt, locale)}</Stamp>
                <h2 style={{ marginTop: 16 }}>{first.title}</h2>
                {first.excerpt && <p className={p.lead}>{first.excerpt}</p>}
              </div>
            </Link>
          )}
          {rest.length > 0 && (
            <ul className={p.rows} style={{ marginTop: 64 }}>
              {rest.map((a) => (
                <li key={a.id}>
                  <Link className={p.row} href={localizedPath(locale, `/journal/${a.slug}`)}>
                    <h3>{a.title}</h3>
                    <span>{a.excerpt}</span>
                    <span className="muted">{shortDate(a.publishedAt, locale)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  )
}
