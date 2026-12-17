import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { pageContext } from '@/lib/page'
import { pageMetadata } from '@/lib/seo'
import { localizedPath } from '@/lib/i18n'
import { getArticle } from '@/lib/content'
import { shortDate } from '@/lib/format'
import { Photo } from '@/components/site/Photo'
import { Stamp } from '@/components/site/Stamp'
import p from '@/components/site/page.module.css'

type Props = { params: Promise<{ locale: string; slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await pageContext(params)
  const a = await getArticle(locale, (await params).slug)
  return a ? pageMetadata({ locale, path: `/journal/${a.slug}`, title: a.meta?.title || a.title, description: a.meta?.description || a.excerpt, image: typeof a.cover === 'object' ? a.cover?.url : undefined }) : {}
}

export default async function ArticlePage({ params }: Props) {
  const { locale, t } = await pageContext(params)
  const a = await getArticle(locale, (await params).slug)
  if (!a) notFound()
  return (
    <article>
      <header className={p.head}>
        <div className="container">
          <p className={p.logLabel}><Link className="text-link" href={localizedPath(locale, '/journal')}>{t.journal.title}</Link></p>
          <h1 style={{ marginTop: 12, maxWidth: '20ch', fontSize: 'clamp(2.2rem, 5vw, 4rem)' }}>{a.title}</h1>
          <p style={{ marginTop: 20 }}><Stamp tone="ghost">{shortDate(a.publishedAt, locale)}</Stamp></p>
        </div>
      </header>
      <div className={`container ${p.section}`}>
        {a.cover && <div style={{ maxWidth: 960, marginBottom: 48 }}><Photo media={a.cover} alt={a.title} ratio="16 / 9" sizes="(min-width: 960px) 960px, 100vw" priority placeholderLabel={t.common.placeholderPhoto} /></div>}
        {a.excerpt && <p className={p.lead} style={{ marginTop: 0, marginBottom: 32 }}>{a.excerpt}</p>}
        {a.body && <div className={p.prose}><RichText data={a.body} /></div>}
      </div>
    </article>
  )
}
