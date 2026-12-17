'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { locales, type Locale } from '@/lib/i18n'

export function LanguageSwitcher({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname() ?? `/${locale}`
  const rest = pathname.replace(/^\/(id|en)(?=\/|$)/, '')
  return (
    <nav aria-label={label} style={{ display: 'flex', gap: 4 }}>
      {locales.map((l) => (
        <Link
          key={l}
          href={`/${l}${rest}`}
          hrefLang={l}
          aria-current={l === locale ? 'true' : undefined}
          style={{
            minWidth: 44, minHeight: 44, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '0.82rem', fontWeight: 600, textDecoration: 'none',
            color: l === locale ? 'var(--ink)' : 'var(--grey-700)',
            borderBottom: l === locale ? '1px solid var(--ink)' : '1px solid transparent',
          }}
        >
          {l.toUpperCase()}
        </Link>
      ))}
    </nav>
  )
}
