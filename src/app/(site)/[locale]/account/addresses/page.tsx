import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { pageContext } from '@/lib/page'
import { localizedPath } from '@/lib/i18n'
import { getCurrentCustomer } from '@/lib/customer'
import { AddressBook } from '@/components/account/AddressBook'
import p from '@/components/site/page.module.css'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t } = await pageContext(params)
  return { title: t.account.addresses, robots: { index: false } }
}

export default async function AddressesPage({ params }: Props) {
  const { locale, t } = await pageContext(params)
  const customer = await getCurrentCustomer()
  if (!customer) redirect(localizedPath(locale, '/account/login'))
  const initial = (customer.addresses ?? []).map(({ label, recipient, phone, line1, city, province, postalCode, isPrimary }) => ({ label, recipient, phone, line1, city, province, postalCode, isPrimary }))
  return (
    <section className={`container ${p.section}`}>
      <h1 style={{ fontSize: 'clamp(2.2rem, 5vw, 3.4rem)', marginBottom: 32, maxWidth: 'none' }}>{t.account.addresses}</h1>
      <AddressBook t={t} customerId={customer.id} initial={initial} />
    </section>
  )
}
