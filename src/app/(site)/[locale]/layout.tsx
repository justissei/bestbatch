import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Inter, JetBrains_Mono, Oswald } from 'next/font/google'
import { getDictionary, isLocale, locales } from '@/lib/i18n'
import { Header } from '@/components/site/Header'
import { Footer } from '@/components/site/Footer'
import { getSiteChrome } from '@/lib/content'
import '@/styles/globals.css'

const oswald = Oswald({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-oswald', display: 'swap' })
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-jetbrains', display: 'swap' })

export const generateStaticParams = () => locales.map((locale) => ({ locale }))

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const t = await getDictionary(locale)
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
    title: { default: `${t.meta.siteName} · ${t.meta.tagline}`, template: `%s · ${t.meta.siteName}` },
    description: t.meta.description,
  }
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = await getDictionary(locale)
  const chrome = await getSiteChrome(locale)

  return (
    <html lang={locale} className={`${oswald.variable} ${inter.variable} ${mono.variable}`}>
      <body>
        <a className="skip-link" href="#main">{t.nav.skipToContent}</a>
        <Header locale={locale} t={t.nav} />
        <main id="main">{children}</main>
        <Footer locale={locale} t={t} branches={chrome.branches} contact={chrome.contact} />
      </body>
    </html>
  )
}
