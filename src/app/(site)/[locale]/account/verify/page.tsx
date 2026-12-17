import type { Metadata } from 'next'
import { pageContext } from '@/lib/page'
import { VerifyRunner } from '@/components/account/AuthForms'
import p from '@/components/site/page.module.css'

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ token?: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t } = await pageContext(params)
  return { title: t.account.verifyTitle, robots: { index: false } }
}

export default async function Page({ params, searchParams }: Props) {
  const { locale, t } = await pageContext(params)
  const token = (await searchParams).token ?? ''
  return (
    <section className={`container ${p.section}`}>
      <h1 style={{ fontSize: 'clamp(2.2rem, 5vw, 3.4rem)', marginBottom: 32 }}>{t.account.verifyTitle}</h1>
      <VerifyRunner locale={locale} t={t} token={token} />
    </section>
  )
}
