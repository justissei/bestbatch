import { getDictionary, isLocale } from '@/lib/i18n'
import { notFound } from 'next/navigation'

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = await getDictionary(locale)
  return (
    <section className="container" style={{ paddingBlock: '120px' }}>
      <h1>Best Batch</h1>
      <p className="muted">{t.meta.tagline}</p>
    </section>
  )
}
