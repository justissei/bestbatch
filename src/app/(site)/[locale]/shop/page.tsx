import type { Metadata } from 'next'
import Link from 'next/link'
import { pageContext } from '@/lib/page'
import { pageMetadata } from '@/lib/seo'
import { localizedPath } from '@/lib/i18n'
import { getProducts } from '@/lib/content'
import { ProductCard } from '@/components/shop/ProductCard'
import p from '@/components/site/page.module.css'
import f from '@/components/site/Filters.module.css'

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ type?: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t, locale } = await pageContext(params)
  return pageMetadata({ locale, path: '/shop', title: t.nav.shop, description: t.meta.description })
}

export default async function ShopPage({ params, searchParams }: Props) {
  const { locale, t } = await pageContext(params)
  const raw = (await searchParams).type
  const type = raw === 'beans' || raw === 'merch' ? raw : undefined
  const products = await getProducts(locale, { type })
  const href = (x?: string) => `${localizedPath(locale, '/shop')}${x ? `?type=${x}` : ''}`
  return (
    <>
      <header className={p.head}>
        <div className="container"><h1>{t.nav.shop}</h1><p className={p.lead}>{t.footer.blurb}</p></div>
      </header>
      <div className="container">
        <nav className={f.bar} aria-label={t.menu.category}>
          <div className={f.group}>
            <Link className={f.chip} href={href()} aria-current={!type ? 'true' : undefined}>{t.product.filterAll}</Link>
            <Link className={f.chip} href={href('beans')} aria-current={type === 'beans' ? 'true' : undefined}>{t.product.filterBeans}</Link>
            <Link className={f.chip} href={href('merch')} aria-current={type === 'merch' ? 'true' : undefined}>{t.product.filterMerch}</Link>
          </div>
        </nav>
        <div className={p.section} style={{ paddingTop: 48 }}>
          {products.length === 0 ? (
            <p className={p.empty}>{t.common.empty}</p>
          ) : (
            <ul className={p.grid3}>
              {products.map((x, i) => <ProductCard key={x.id} product={x} t={t} href={localizedPath(locale, `/shop/${x.slug}`)} priority={i < 3} headingLevel={2} />)}
            </ul>
          )}
        </div>
      </div>
    </>
  )
}
