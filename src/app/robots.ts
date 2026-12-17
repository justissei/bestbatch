import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/seo'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api', '/id/checkout', '/en/checkout', '/id/account', '/en/account', '/id/orders', '/en/orders'] },
    sitemap: `${siteUrl()}/sitemap.xml`,
  }
}
