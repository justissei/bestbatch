import { describe, expect, it } from 'vitest'
import { branchJsonLd, pageMetadata, productJsonLd } from '@/lib/seo'

process.env.NEXT_PUBLIC_SITE_URL = 'https://bestbatch.test'

describe('pageMetadata', () => {
  it('sets canonical and hreflang alternates', () => {
    const m = pageMetadata({ locale: 'en', path: '/menu', title: 'Menu', description: 'd' })
    expect(m.alternates?.canonical).toBe('https://bestbatch.test/en/menu')
    expect(m.alternates?.languages).toEqual({ id: 'https://bestbatch.test/id/menu', en: 'https://bestbatch.test/en/menu', 'x-default': 'https://bestbatch.test/id/menu' })
    expect(m.openGraph).toMatchObject({ url: 'https://bestbatch.test/en/menu', locale: 'en_US', title: 'Menu' })
  })
  it('uses the bare locale for home', () => {
    expect(pageMetadata({ locale: 'id', path: '/', title: 'x' }).alternates?.canonical).toBe('https://bestbatch.test/id')
  })
})

describe('productJsonLd', () => {
  const product = { name: 'Toraja', slug: 'toraja', description: 'd', variants: [{ price: 158000, stock: 0 }, { price: 98000, stock: 0 }] }
  it('offers the lowest price in IDR, out of stock when every variant is 0', () => {
    const j = productJsonLd(product as never, 'id') as { offers: { lowPrice: number; priceCurrency: string; availability: string } }
    expect(j.offers).toMatchObject({ lowPrice: 98000, priceCurrency: 'IDR', availability: 'https://schema.org/OutOfStock' })
  })
  it('is in stock when any variant has stock', () => {
    const j = productJsonLd({ ...product, variants: [{ price: 1, stock: 3 }] } as never, 'id') as { offers: { availability: string } }
    expect(j.offers.availability).toBe('https://schema.org/InStock')
  })
})

describe('branchJsonLd', () => {
  it('describes a coffee shop with address and hours', () => {
    const j = branchJsonLd({ name: 'Sunter', slug: 'sunter', address: 'Jl. Danau Sunter', postalCode: '14350', whatsapp: '6280000000000', mapsUrl: 'https://maps.example', hours: [{ label: 'Senin – Jumat', time: '07.00 – 21.00 WIB' }] } as never, 'id') as Record<string, unknown>
    expect(j['@type']).toBe('CafeOrCoffeeShop')
    expect(j.url).toBe('https://bestbatch.test/id/locations/sunter')
    expect(j.address).toMatchObject({ streetAddress: 'Jl. Danau Sunter', postalCode: '14350', addressCountry: 'ID' })
  })
})
