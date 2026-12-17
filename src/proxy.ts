import { NextResponse, type NextRequest } from 'next/server'
import { defaultLocale, isLocale } from '@/lib/i18n'

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl
  const first = pathname.split('/')[1] ?? ''
  if (isLocale(first)) return NextResponse.next()

  const wantsEn = /^en\b/i.test(req.headers.get('accept-language') ?? '')
  const url = req.nextUrl.clone()
  url.pathname = `/${wantsEn ? 'en' : defaultLocale}${pathname === '/' ? '' : pathname}`
  return NextResponse.redirect(url)
}

export const config = {
  // Everything except Payload, API routes, Next internals and files with an extension.
  matcher: ['/((?!admin|api|_next|.*\\..*).*)'],
}
