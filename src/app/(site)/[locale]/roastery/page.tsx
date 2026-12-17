import type { Metadata } from 'next'
import { pageContext } from '@/lib/page'
import { pageMetadata } from '@/lib/seo'
import { localizedPath } from '@/lib/i18n'
import { getAbout, getProducts } from '@/lib/content'
import { ProductCard } from '@/components/shop/ProductCard'
import p from '@/components/site/page.module.css'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t, locale } = await pageContext(params)
  const about = await getAbout(locale)
  return pageMetadata({ locale, path: '/roastery', title: t.nav.roastery, description: about.chapters?.[0]?.body })
}

export default async function RoasteryPage({ params }: Props) {
  const { locale, t } = await pageContext(params)
  const [beans, about] = await Promise.all([getProducts(locale, { type: 'beans' }), getAbout(locale)])
  const chapter = about.chapters?.[0]
  return (
    <>
      <header className={p.head}>
        <div className="container">
          <h1>{t.nav.roastery}</h1>
          {chapter && <><h2 style={{ marginTop: 24, fontSize: 'clamp(1.4rem, 2.6vw, 2rem)' }}>{chapter.title}</h2><p className={p.lead}>{chapter.body}</p></>}
        </div>
      </header>
      <section className={p.section}>
        <div className="container">
          {beans.length === 0 ? <p className={p.empty}>{t.common.empty}</p> : (
            <ul className={p.grid3}>
              {beans.map((x, i) => <ProductCard key={x.id} product={x} t={t} href={localizedPath(locale, `/shop/${x.slug}`)} priority={i < 3} />)}
            </ul>
          )}
        </div>
      </section>
    </>
  )
}
