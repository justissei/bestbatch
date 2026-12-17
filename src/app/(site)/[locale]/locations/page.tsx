import type { Metadata } from 'next'
import Link from 'next/link'
import { pageContext } from '@/lib/page'
import { pageMetadata } from '@/lib/seo'
import { localizedPath } from '@/lib/i18n'
import { getBranches } from '@/lib/content'
import { BranchDetail } from '@/components/branches/BranchDetail'
import p from '@/components/site/page.module.css'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t, locale } = await pageContext(params)
  return pageMetadata({ locale, path: '/locations', title: t.locations.title, description: t.locations.lead })
}

export default async function LocationsPage({ params }: Props) {
  const { locale, t } = await pageContext(params)
  const branches = await getBranches(locale)
  return (
    <>
      <header className={p.head}>
        <div className="container"><h1>{t.locations.title}</h1><p className={p.lead}>{t.locations.lead}</p></div>
      </header>
      {branches.length === 0 && <p className={`container ${p.empty}`}>{t.common.empty}</p>}
      {branches.map((b, i) => (
        <section key={b.id} className={`${p.section} ${i % 2 ? p.paper : ''}`}>
          <div className="container">
            <BranchDetail branch={b} t={t} locale={locale} />
            <p style={{ marginTop: 28 }}><Link className="text-link" href={localizedPath(locale, `/locations/${b.slug}`)}>{t.locations.menuHere}: {b.name}</Link></p>
          </div>
        </section>
      ))}
    </>
  )
}
