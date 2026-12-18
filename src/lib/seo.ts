import type { Metadata } from 'next'
import type { Branch, Product } from '@/payload-types'
import type { Locale } from '@/lib/i18n'

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')
const url = (locale: string, path: string) => `${siteUrl()}/${locale}${path === '/' ? '' : path}`

type Input = { locale: Locale; path: string; title?: string | null; description?: string | null; image?: string | null; noindex?: boolean }

export function pageMetadata({ locale, path, title, description, image, noindex }: Input): Metadata {
  return {
    title: title ?? undefined,
    description: description || undefined,
    alternates: { canonical: url(locale, path), languages: { id: url('id', path), en: url('en', path), 'x-default': url('id', path) } },
    openGraph: { title: title ?? undefined, description: description || undefined, url: url(locale, path), siteName: 'Best Batch', locale: locale === 'id' ? 'id_ID' : 'en_US', type: 'website', images: image ? [image] : undefined },
    robots: noindex ? { index: false } : undefined,
  }
}

export function productJsonLd(p: Pick<Product, 'name' | 'slug' | 'description' | 'variants' | 'images'>, locale: Locale) {
  const v = p.variants ?? []
  const img = p.images?.[0]
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    description: p.description || undefined,
    brand: { '@type': 'Brand', name: 'Best Batch' },
    image: img && typeof img === 'object' && img.url ? siteUrl() + img.url : undefined,
    url: url(locale, `/shop/${p.slug}`),
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'IDR',
      lowPrice: Math.min(...v.map((x) => x.price)),
      highPrice: Math.max(...v.map((x) => x.price)),
      offerCount: v.length,
      availability: v.some((x) => x.stock > 0) ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  }
}

export function branchJsonLd(b: Pick<Branch, 'name' | 'slug' | 'address' | 'postalCode' | 'whatsapp' | 'mapsUrl' | 'hours'>, locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CafeOrCoffeeShop',
    name: `Best Batch ${b.name}`,
    url: url(locale, `/locations/${b.slug}`),
    telephone: b.whatsapp ? `+${b.whatsapp.replace(/\D/g, '')}` : undefined,
    hasMap: b.mapsUrl || undefined,
    address: { '@type': 'PostalAddress', streetAddress: b.address, postalCode: b.postalCode || undefined, addressLocality: 'Jakarta', addressCountry: 'ID' },
    // Hours are free text in the CMS ("Senin – Jumat 07.00 – 21.00"), so they go in as a description.
    openingHours: (b.hours ?? []).map((h) => `${h.label} ${h.time}`),
  }
}

/** JSON for a <script type="application/ld+json">, safe against </script> in CMS text. */
export const jsonLd = (o: object) => ({ __html: JSON.stringify(o).replace(/</g, '\\u003c') })
