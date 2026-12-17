import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { pageContext } from '@/lib/page'
import { pageMetadata } from '@/lib/seo'
import { getPolicy } from '@/lib/content'
import p from '@/components/site/page.module.css'

type Props = { params: Promise<{ locale: string; policy: string }> }
const slugs = ['terms', 'refund', 'privacy'] as const
const asSlug = (s: string) => slugs.find((x) => x === s)

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await pageContext(params)
  const slug = asSlug((await params).policy)
  const page = slug && (await getPolicy(locale, slug))
  return page && slug ? pageMetadata({ locale, path: `/${slug}`, title: page.title }) : {}
}

export default async function PolicyPage({ params }: Props) {
  const { locale } = await pageContext(params)
  const slug = asSlug((await params).policy)
  if (!slug) notFound()
  const page = await getPolicy(locale, slug)
  if (!page) notFound()
  return (
    <>
      <header className={p.head}><div className="container"><h1 style={{ fontSize: 'clamp(2.2rem, 5vw, 3.6rem)' }}>{page.title}</h1></div></header>
      <div className={`container ${p.section}`}>{page.body && <div className={p.prose}><RichText data={page.body} /></div>}</div>
    </>
  )
}
