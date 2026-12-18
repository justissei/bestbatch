import type { Metadata } from 'next'
import { pageContext } from '@/lib/page'
import { getSite } from '@/lib/content'
import { getCurrentCustomer } from '@/lib/customer'
import { CheckoutForm } from '@/components/checkout/CheckoutForm'
import p from '@/components/site/page.module.css'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t } = await pageContext(params)
  return { title: t.checkout.title, robots: { index: false } }
}

export default async function CheckoutPage({ params }: Props) {
  const { locale, t } = await pageContext(params)
  const [site, customer] = await Promise.all([getSite(locale), getCurrentCustomer()])
  const grindLabels = Object.fromEntries((site.grindOptions ?? []).map((g) => [g.value, g.label ?? g.value]))
  return (
    <>
      <header className={p.head} style={{ paddingBlock: '48px 32px' }}>
        <div className="container"><h1>{t.checkout.title}</h1></div>
      </header>
      <div className={`container ${p.sectionTight}`}>
        <CheckoutForm
          locale={locale}
          t={t}
          grindLabels={grindLabels}
          customer={customer ? {
            name: customer.name,
            email: customer.email,
            phone: customer.phone ?? '',
            addresses: (customer.addresses ?? []).map((a) => ({ label: a.label, recipient: a.recipient, phone: a.phone, line1: a.line1, city: a.city, province: a.province, postalCode: a.postalCode, isPrimary: a.isPrimary })),
          } : null}
          midtrans={{ clientKey: process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || '', production: process.env.MIDTRANS_IS_PRODUCTION === 'true' }}
        />
      </div>
    </>
  )
}
