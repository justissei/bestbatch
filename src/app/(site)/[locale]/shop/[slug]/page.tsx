import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { pageContext } from '@/lib/page'
import { jsonLd, pageMetadata, productJsonLd } from '@/lib/seo'
import { localizedPath } from '@/lib/i18n'
import { getProduct, getSite } from '@/lib/content'
import { shortDate } from '@/lib/format'
import { AddToCart } from '@/components/shop/AddToCart'
import { Photo } from '@/components/site/Photo'
import { Stamp } from '@/components/site/Stamp'
import p from '@/components/site/page.module.css'

type Props = { params: Promise<{ locale: string; slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await pageContext(params)
  const x = await getProduct(locale, (await params).slug)
  return x ? pageMetadata({ locale, path: `/shop/${x.slug}`, title: x.name, description: x.description, image: typeof x.images?.[0] === 'object' ? x.images?.[0]?.url : undefined }) : {}
}

export default async function ProductPage({ params }: Props) {
  const { locale, t } = await pageContext(params)
  const [product, site] = await Promise.all([getProduct(locale, (await params).slug), getSite(locale)])
  if (!product) notFound()
  const grinds = (site.grindOptions ?? []).map((g) => ({ value: g.value, label: g.label ?? g.value, description: g.description ?? undefined }))
  const facts = product.type === 'beans'
    ? ([
        [t.product.origin, product.origin],
        [t.product.process, product.process],
        [t.product.tastingNotes, product.tastingNotes],
        [t.product.roastProfile, product.roastProfile],
      ] as const).filter(([, v]) => v)
    : []
  return (
    <section className={p.section}>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(productJsonLd(product, locale))} />
      <div className="container" style={{ display: 'grid', gap: 48, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))', alignItems: 'start' }}>
        <div style={{ display: 'grid', gap: 12 }}>
          <Photo media={product.images?.[0]} alt={product.name} ratio="4 / 5" sizes="(min-width: 900px) 50vw, 100vw" priority placeholderLabel={t.common.placeholderPhoto} />
          {(product.images ?? []).slice(1).map((m, i) => (
            <Photo key={i} media={m} alt={product.name} ratio="4 / 3" sizes="(min-width: 900px) 50vw, 100vw" placeholderLabel={t.common.placeholderPhoto} />
          ))}
        </div>
        <div>
          <p className={p.logLabel}><Link className="text-link" href={localizedPath(locale, product.type === 'beans' ? '/roastery' : '/shop?type=merch')}>{product.type === 'beans' ? t.nav.roastery : t.product.filterMerch}</Link></p>
          <h1 style={{ marginTop: 12, fontSize: 'clamp(2.4rem, 5vw, 4rem)' }}>{product.name}</h1>
          {(product.lot || product.roastDate) && (
            <div className={p.meta} style={{ marginTop: 16 }}>
              {product.lot && <Stamp>{`${t.product.lot} ${product.lot}`}</Stamp>}
              {product.roastDate && <Stamp tone="ghost">{`${t.product.roastDate} ${shortDate(product.roastDate, locale)}`}</Stamp>}
            </div>
          )}
          {product.description && <p className={p.lead}>{product.description}</p>}
          {facts.length > 0 && (
            <dl style={{ marginTop: 28, borderTop: '1px solid var(--line)' }}>
              {facts.map(([k, v]) => (
                <div key={k} style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: 16, padding: '12px 0', borderBottom: '1px solid var(--line)' }}>
                  <dt className="muted">{k}</dt><dd style={{ margin: 0, textTransform: k === t.product.roastProfile ? 'capitalize' : undefined }}>{v}</dd>
                </div>
              ))}
            </dl>
          )}
          <AddToCart product={{ id: product.id, type: product.type, variants: product.variants }} grinds={grinds} t={t} />
        </div>
      </div>
    </section>
  )
}
