'use client'
import { useEffect, useRef, useState } from 'react'
import type { Media } from '@/payload-types'
import { Photo } from '@/components/site/Photo'
import s from './PhotoCarousel.module.css'

type Props = { photos: Media[]; name: string; t: { photos: string; prev: string; next: string; placeholder: string } }

/**
 * Native scroll-snap track: swipe and trackpad are the browser's own; the buttons step one photo.
 * No loop, so no cloned slides and no photo shown twice.
 */
export function PhotoCarousel({ photos, name, t }: Props) {
  const track = useRef<HTMLUListElement>(null)
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const el = track.current
    if (!el) return
    const onScroll = () => setIndex(Math.round(el.scrollLeft / el.clientWidth))
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [])

  const go = (to: number) => {
    const el = track.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({ left: to * el.clientWidth, behavior: reduce ? 'auto' : 'smooth' })
  }

  if (!photos.length) return <Photo media={null} alt={name} ratio="4 / 3" sizes="(min-width: 960px) 50vw, 100vw" placeholderLabel={t.placeholder} />

  return (
    <section className={s.wrap} aria-roledescription="carousel" aria-label={`${t.photos}: ${name}`}>
      <ul ref={track} className={s.track} tabIndex={0}>
        {photos.map((m, i) => (
          <li key={m.id} className={s.slide} aria-roledescription="slide" aria-label={`${i + 1} / ${photos.length}`}>
            <Photo media={m} alt={m.alt || name} ratio="4 / 3" sizes="(min-width: 960px) 50vw, 100vw" placeholderLabel={t.placeholder} />
          </li>
        ))}
      </ul>
      {photos.length > 1 && (
        <div className={s.bar}>
          <span className={s.count} aria-live="polite">{index + 1} / {photos.length}</span>
          <div className={s.buttons}>
            <button type="button" className={s.btn} onClick={() => go(index - 1)} disabled={index === 0} aria-label={t.prev}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
            </button>
            <button type="button" className={s.btn} onClick={() => go(index + 1)} disabled={index === photos.length - 1} aria-label={t.next}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
