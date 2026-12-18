'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import type { Dict, Locale } from '@/lib/i18n'
import { localizedPath } from '@/lib/i18n'
import { LanguageSwitcher } from './LanguageSwitcher'
import { Wordmark } from './Wordmark'
import { mainNav, secondaryNav } from './nav'
import s from './Header.module.css'

type Props = { locale: Locale; t: Dict['nav']; tools?: React.ReactNode }

export function Header({ locale, t, tools }: Props) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const pathname = usePathname()

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      toggle.current?.focus()
    }
    document.addEventListener('keydown', onKey)
    // Lock on <html>, not <body>: an overflow on body turns it into a scroll box and the sticky header scrolls away.
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = ''
    }
  }, [open])

  const isCurrent = (path: string) => pathname?.startsWith(localizedPath(locale, path)) || undefined

  return (
    <>
    <header className={s.header} data-scrolled={scrolled || undefined} data-open={open || undefined}>
      <div className={`container ${s.inner}`}>
        <Link href={localizedPath(locale, '/')} className={s.brand} aria-label="Best Batch">
          <Wordmark />
        </Link>
        <nav className={s.nav} aria-label={locale === 'id' ? 'Utama' : 'Main'}>
          <ul>
            {mainNav.map((n) => (
              <li key={n.key}>
                <Link className={s.link} href={localizedPath(locale, n.path)} aria-current={isCurrent(n.path) && 'page'}>
                  {t[n.key]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className={s.tools}>
          {tools}
          <div className={s.lang}><LanguageSwitcher locale={locale} label={t.language} /></div>
          <button
            type="button"
            ref={toggle}
            className={s.burger}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? t.closeMenu : t.openMenu}
            onClick={() => setOpen((o) => !o)}
          >
            {/* Two lines that rotate into an X (CSS in .bars). */}
            <svg className={s.bars} width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M3 7h16" />
              <path d="M3 15h16" />
            </svg>
          </button>
        </div>
      </div>
    </header>
    {/* Outside <header>: the header's backdrop-filter would otherwise trap this fixed sheet inside its own box.
        Always mounted so it can animate out; visibility keeps it out of the tab order while closed. */}
    <div id="mobile-nav" data-lenis-prevent className={s.sheet} data-open={open || undefined}>
      <ul>
        {[...mainNav, ...secondaryNav].map((n, i) => (
          <li key={n.key} style={{ '--i': i } as React.CSSProperties}>
            <Link className={s.sheetLink} href={localizedPath(locale, n.path)}>{t[n.key]}</Link>
          </li>
        ))}
      </ul>
      <div className={s.sheetFoot}><LanguageSwitcher locale={locale} label={t.language} /></div>
    </div>
    </>
  )
}
