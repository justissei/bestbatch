'use client'
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

/**
 * Sections below the fold rise in once when scrolled to (MOTION 2: guides the eye down the page).
 * Only runs when the user allows motion; content is visible without JS.
 */
export function Reveal() {
  const path = usePathname()
  useEffect(() => {
    if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches || !('IntersectionObserver' in window)) return
    const els = [...document.querySelectorAll<HTMLElement>('main section')].filter((el) => el.getBoundingClientRect().top > window.innerHeight)
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target) }
    }, { rootMargin: '0px 0px -10% 0px' })
    for (const el of els) { el.classList.add('reveal'); io.observe(el) }
    return () => io.disconnect()
  }, [path])
  return null
}
