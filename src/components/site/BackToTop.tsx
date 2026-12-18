'use client'
import { useEffect, useState } from 'react'
import { scrollToTop } from './Motion'
import s from './BackToTop.module.css'

/** Hidden with visibility (so also out of the tab order) until one screen of scrolling; long editorial pages and the shop list are the reason it exists. */
export function BackToTop({ label }: { label: string }) {
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > window.innerHeight)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <button
      type="button"
      className={s.top}
      data-shown={shown || undefined}
      aria-label={label}
      onClick={() => {
        scrollToTop()
        document.querySelector<HTMLElement>('header a')?.focus({ preventScroll: true })
      }}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M12 19V5M6 11l6-6 6 6" />
      </svg>
    </button>
  )
}
