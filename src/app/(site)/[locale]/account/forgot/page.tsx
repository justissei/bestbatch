import type { Metadata } from 'next'
import { pageContext } from '@/lib/page'
import { ForgotForm } from '@/components/account/AuthForms'
import p from '@/components/site/page.module.css'

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ token?: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t } = await pageContext(params)
  return { title: t.account.forgot, robots: { index: false } }
}

export default async function Page({ params }: Props) {
  const { locale, t } = await pageContext(params)
  return (
    <section className={`container ${p.section}`}>
      <h1 style={{ fontSize: 'clamp(2.2rem, 5vw, 3.4rem)', marginBottom: 32 }}>{t.account.forgot}</h1>
      <ForgotForm locale={locale} t={t} />
    </section>
  )
}
