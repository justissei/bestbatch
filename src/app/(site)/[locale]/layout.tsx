import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Inter, JetBrains_Mono, Oswald } from 'next/font/google'
import { getDictionary, isLocale, locales } from '@/lib/i18n'
import { Header } from '@/components/site/Header'
import { Footer } from '@/components/site/Footer'
import Link from 'next/link'
import { getSite, getSiteChrome } from '@/lib/content'
import { localizedPath } from '@/lib/i18n'
import { CartProvider } from '@/components/shop/CartProvider'
import { CartButton } from '@/components/shop/CartButton'
import { CartDrawer } from '@/components/shop/CartDrawer'
import { Motion } from '@/components/site/Motion'
import '@/styles/globals.css'

const oswald = Oswald({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-oswald', display: 'swap' })
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-jetbrains', display: 'swap' })

export const generateStaticParams = () => locales.map((locale) => ({ locale }))

// Safety net next to the CMS hooks: pages rebuild at most every 5 minutes.
export const revalidate = 300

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
  const [chrome, site] = await Promise.all([getSiteChrome(locale), getSite(locale)])
  const grindLabels = Object.fromEntries((site.grindOptions ?? []).map((g) => [g.value, g.label ?? g.value]))
  const tools = (
    <>
      <Link href={localizedPath(locale, '/search')} aria-label={t.search.title} style={{ width: 44, height: 44, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" /></svg>
      </Link>
      <Link href={localizedPath(locale, '/account')} aria-label={t.nav.account} style={{ width: 44, height: 44, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>
      </Link>
      <CartButton label={t.nav.cart} />
    </>
  )

  return (
    <html lang={locale} className={`${oswald.variable} ${inter.variable} ${mono.variable}`}>
      <body>
        <CartProvider>
          <a className="skip-link" href="#main">{t.nav.skipToContent}</a>
          <Header locale={locale} t={t.nav} tools={tools} />
          <main id="main">{children}</main>
          <Footer locale={locale} t={t} branches={chrome.branches} contact={chrome.contact} />
          <CartDrawer locale={locale} t={t} grindLabels={grindLabels} />
          <Motion />
        </CartProvider>
      </body>
    </html>
  )
}
