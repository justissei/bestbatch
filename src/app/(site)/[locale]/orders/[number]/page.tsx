import type { Metadata } from 'next'
import { timingSafeEqual } from 'node:crypto'
import { notFound } from 'next/navigation'
import type { Branch } from '@/payload-types'
import { pageContext } from '@/lib/page'
import { payload } from '@/lib/payload'
import { getCurrentCustomer } from '@/lib/customer'
import { getSite } from '@/lib/content'
import { rupiah, shortDate } from '@/lib/format'
import { Stamp } from '@/components/site/Stamp'
import { PendingPayment } from '@/components/checkout/PendingPayment'
import p from '@/components/site/page.module.css'

type Props = { params: Promise<{ locale: string; number: string }>; searchParams: Promise<{ t?: string }> }

export const metadata: Metadata = { robots: { index: false, follow: false } }

const same = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

export default async function OrderPage({ params, searchParams }: Props) {
  const { locale, t } = await pageContext(params)
  const { number } = await params
  const raw = (await searchParams).t
  const token = typeof raw === 'string' ? raw : ''
  const db = await payload()
  const res = await db.find({ collection: 'orders', where: { number: { equals: number } }, limit: 1, depth: 1, overrideAccess: true, showHiddenFields: true })
  const order = res.docs[0]
  if (!order) notFound()
  const tokenOk = !!token && same(token, order.accessToken)
  const customer = tokenOk ? null : await getCurrentCustomer()
  const ownerId = typeof order.customer === 'object' ? order.customer?.id : order.customer
  const allowed = tokenOk || (customer && ownerId === customer.id)
  if (!allowed) notFound()

  const o = t.order
  const site = await getSite(locale)
  const grind = (v: string) => site.grindOptions?.find((g) => g.value === v)?.label ?? v
  const branch = order.pickupBranch as Branch | null
  return (
    <>
      <header className={p.head} style={{ paddingBlock: '48px 32px' }}>
        <div className="container">
          <p className={p.logLabel}>{o.number}</p>
          <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3.4rem)', maxWidth: 'none' }}>{order.number}</h1>
          <div className={p.meta} style={{ marginTop: 16 }}>
            <Stamp tone={order.status === 'paid' || order.status === 'completed' ? 'solid' : 'ink'}>{o.status[order.status]}</Stamp>
            <span className="muted">{shortDate(order.createdAt, locale)}</span>
          </div>
          {order.needsReview && order.status === 'paid' && <p className={p.lead}>{o.reviewNote}</p>}
          {tokenOk && <p className="muted" style={{ marginTop: 12 }}>{o.saveLink}</p>}
        </div>
      </header>
      <section className={`container ${p.sectionTight}`}>
        <div style={{ display: 'grid', gap: 48, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', alignItems: 'start' }}>
          <div>
            <h2 className={p.logLabel}>{o.items}</h2>
            <ul className={p.rows} style={{ marginTop: 8 }}>
              {(order.items ?? []).map((i) => (
                <li key={i.id} className={p.row} style={{ gridTemplateColumns: '1fr auto', paddingBlock: 14 }}>
                  <span>{i.name} · {i.variantLabel}{i.grind ? ` · ${grind(i.grind)}` : ''} × {i.qty}</span>
                  <span className={p.price}>{rupiah(i.lineTotal)}</span>
                </li>
              ))}
              <li className={p.row} style={{ gridTemplateColumns: '1fr auto', paddingBlock: 14 }}><span>{t.checkout.shippingCost}</span><span className={p.price}>{order.shippingCost ? rupiah(order.shippingCost) : t.common.free}</span></li>
              <li className={p.row} style={{ gridTemplateColumns: '1fr auto', paddingBlock: 14 }}><strong>{t.checkout.total}</strong><strong className={p.price}>{rupiah(order.total)}</strong></li>
            </ul>
          </div>
          <dl style={{ display: 'grid', gap: 20 }}>
            <div><dt className={p.logLabel}>{o.contact}</dt><dd style={{ margin: '6px 0 0' }}>{order.contact.name}<br />{order.contact.email}<br />{order.contact.phone}</dd></div>
            {order.fulfilment === 'pickup' ? (
              <div><dt className={p.logLabel}>{o.pickupAt}</dt><dd style={{ margin: '6px 0 0' }}>{branch?.name}<br />{branch?.address}</dd></div>
            ) : (
              <>
                <div><dt className={p.logLabel}>{o.shipTo}</dt><dd style={{ margin: '6px 0 0' }}>{order.address?.recipient}, {order.address?.phone}<br />{order.address?.line1}<br />{order.address?.city}, {order.address?.province} {order.address?.postalCode}</dd></div>
                <div><dt className={p.logLabel}>{o.shipping}</dt><dd style={{ margin: '6px 0 0' }}>{order.shipping?.label}{order.shipping?.etd ? ` (${order.shipping.etd})` : ''}</dd></div>
              </>
            )}
            {order.trackingNumber && <div><dt className={p.logLabel}>{o.tracking}</dt><dd style={{ margin: '6px 0 0', fontFamily: 'var(--font-mono)' }}>{order.trackingNumber}</dd></div>}
          </dl>
        </div>
        {order.status === 'pending' && (
          order.payment?.demo
            ? <PendingPayment t={t} number={order.number} token={order.accessToken} demo />
            : <PendingPayment t={t} number={order.number} token={order.accessToken} demo={false} snapToken={order.payment?.snapToken ?? ''} midtrans={{ clientKey: process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || '', production: process.env.MIDTRANS_IS_PRODUCTION === 'true' }} />
        )}
      </section>
    </>
  )
}
