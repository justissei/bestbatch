import type { Metadata } from 'next'
import Link from 'next/link'
import { pageContext } from '@/lib/page'
import { pageMetadata } from '@/lib/seo'
import { localizedPath } from '@/lib/i18n'
import { getBranches, getMenuItems } from '@/lib/content'
import { rupiah } from '@/lib/format'
import { Stamp } from '@/components/site/Stamp'
import p from '@/components/site/page.module.css'
import f from '@/components/site/Filters.module.css'

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ branch?: string; category?: string }> }
const cats = ['coffee', 'non-coffee', 'food'] as const

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t, locale } = await pageContext(params)
  return pageMetadata({ locale, path: '/menu', title: t.menu.title, description: t.menu.lead })
}

export default async function MenuPage({ params, searchParams }: Props) {
  const { locale, t } = await pageContext(params)
  const sp = await searchParams
  const [branches, items] = await Promise.all([getBranches(locale), getMenuItems(locale)])
  const branch = branches.find((b) => b.slug === sp.branch)
  const category = cats.find((c) => c === sp.category)
  const branchIds = (m: (typeof items)[number]) => (m.branches ?? []).map((b) => (typeof b === 'object' ? b.id : b))
  const shown = items.filter((m) => (!branch || branchIds(m).includes(branch.id)) && (!category || m.category === category))
  const href = (q: { branch?: string; category?: string }) => {
    const qs = new URLSearchParams(Object.entries({ branch: sp.branch, category: sp.category, ...q }).filter(([, v]) => v) as [string, string][])
    return `${localizedPath(locale, '/menu')}${qs.size ? `?${qs}` : ''}`
  }
  const nameOf = new Map(branches.map((b) => [b.id, b.name]))

  return (
    <>
      <header className={p.head}>
        <div className="container"><h1>{t.menu.title}</h1><p className={p.lead}>{t.menu.lead}</p></div>
      </header>
      <div className="container">
        <nav className={f.bar} aria-label={t.menu.branch}>
          <div className={f.group}>
            <span className={f.label}>{t.menu.branch}</span>
            <Link className={f.chip} href={href({ branch: '' })} aria-current={!branch ? 'true' : undefined}>{t.common.allBranches}</Link>
            {branches.map((b) => <Link key={b.id} className={f.chip} href={href({ branch: b.slug })} aria-current={branch?.id === b.id ? 'true' : undefined}>{b.name}</Link>)}
          </div>
          <div className={f.group}>
            <span className={f.label}>{t.menu.category}</span>
            <Link className={f.chip} href={href({ category: '' })} aria-current={!category ? 'true' : undefined}>{t.product.filterAll}</Link>
            {cats.map((c) => <Link key={c} className={f.chip} href={href({ category: c })} aria-current={category === c ? 'true' : undefined}>{t.menu[c]}</Link>)}
          </div>
        </nav>
        <div className={p.section} style={{ paddingTop: 48 }}>
          {shown.length === 0 && <p className={p.empty}>{t.menu.emptyFiltered}</p>}
          {cats.filter((c) => !category || c === category).map((c) => {
            const rows = shown.filter((m) => m.category === c)
            if (!rows.length) return null
            return (
              <section key={c} className={p.log} style={{ marginBottom: 56 }}>
                <h2 style={{ fontSize: 'clamp(1.4rem, 2.4vw, 1.9rem)' }}>{t.menu[c]}</h2>
                <ul className={p.rows}>
                  {rows.map((m) => (
                    <li key={m.id} className={p.row}>
                      <div>
                        <h3 style={{ fontSize: '1.1rem' }}>{m.name}</h3>
                        {!m.available && <p style={{ marginTop: 6 }}><Stamp tone="ghost">{t.menu.soldOut}</Stamp></p>}
                      </div>
                      <div>
                        {m.description && <p>{m.description}</p>}
                        <p className="muted" style={{ fontSize: '.88rem', marginTop: 4 }}>{t.menu.availableAt}: {branchIds(m).map((id) => nameOf.get(id)).filter(Boolean).join(', ')}</p>
                      </div>
                      <span className={p.price}>{rupiah(m.price)}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
      </div>
    </>
  )
}
