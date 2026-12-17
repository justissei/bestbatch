import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { pageContext } from '@/lib/page'
import { localizedPath } from '@/lib/i18n'
import { payload } from '@/lib/payload'
import { getCurrentCustomer } from '@/lib/customer'
import { rupiah, shortDate } from '@/lib/format'
import { Stamp } from '@/components/site/Stamp'
import { LogoutButton } from '@/components/account/AuthForms'
import s from '@/components/account/Account.module.css'
import p from '@/components/site/page.module.css'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t } = await pageContext(params)
  return { title: t.nav.account, robots: { index: false } }
}

export default async function AccountPage({ params }: Props) {
  const { locale, t } = await pageContext(params)
  const customer = await getCurrentCustomer()
  if (!customer) redirect(localizedPath(locale, '/account/login'))
  const a = t.account
  const orders = await (await payload()).find({ collection: 'orders', where: { customer: { equals: customer.id } }, sort: '-createdAt', limit: 50, depth: 0, overrideAccess: true })
  const primary = customer.addresses?.find((x) => x.isPrimary) ?? customer.addresses?.[0]
  return (
    <>
      <header className={p.head} style={{ paddingBlock: '48px 32px' }}>
        <div className="container">
          <h1 style={{ fontSize: 'clamp(2.2rem, 5vw, 3.4rem)', maxWidth: 'none' }}>{a.hello}, {customer.name}</h1>
          <p className={p.lead} style={{ marginTop: 8 }}>{customer.email}</p>
          <div className={p.actions} style={{ marginTop: 20 }}><LogoutButton locale={locale} t={t} /></div>
        </div>
      </header>
      <section className={`container ${p.section}`} style={{ display: 'grid', gap: 64 }}>
        <div className={p.log}>
          <h2 className={p.logLabel}>{a.orders}</h2>
          {orders.docs.length === 0 ? (
            <p className={p.empty} style={{ paddingTop: 0 }}>{a.noOrders} <Link className="text-link" href={localizedPath(locale, '/roastery')}>{t.cart.toShop}</Link></p>
          ) : (
            <ul className={p.rows}>
              {orders.docs.map((o) => (
                <li key={o.id}>
                  <Link className={p.row} href={localizedPath(locale, `/orders/${o.number}`)} style={{ gridTemplateColumns: 'minmax(0,1fr) auto auto', alignItems: 'center' }}>
                    <span><strong>{o.number}</strong><br /><span className="muted">{shortDate(o.createdAt, locale)}</span></span>
                    <Stamp tone="ghost">{t.order.status[o.status]}</Stamp>
                    <span className={p.price}>{rupiah(o.total)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className={p.log}>
          <h2 className={p.logLabel}>{a.addresses}</h2>
          <div>
            {primary ? <p>{primary.recipient}, {primary.phone}<br />{primary.line1}<br />{primary.city}, {primary.province} {primary.postalCode}</p> : <p className="muted">{a.noAddresses}</p>}
            <p style={{ marginTop: 12 }}><Link className="text-link" href={localizedPath(locale, '/account/addresses')}>{a.manageAddresses}</Link></p>
          </div>
        </div>
        {/* TODO(loyalty): stamp card waits for QR scan / ESB POS integration. Static on purpose, not a control. */}
        <div className={s.stamp} aria-disabled="true">
          <Stamp tone="ghost">{a.comingSoon}</Stamp>
          <h2 style={{ marginTop: 14, fontSize: '1.4rem' }}>{a.stampTitle}</h2>
          <p style={{ marginTop: 6 }}>{a.stampBody}</p>
          <div className={s.dots} aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <span key={i} />)}</div>
        </div>
      </section>
    </>
  )
}
