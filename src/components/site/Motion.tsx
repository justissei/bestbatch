'use client'
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const REVEAL = 'main section :is(h2, blockquote, li, [data-reveal])'
let lenis: Lenis | null = null

/**
 * MOTION 3 (owner request): Lenis smooth scroll + GSAP ScrollTrigger.
 * Below-the-fold headings and list items rise in once, in reading order; the hero photo drifts slower than the page.
 * Nothing runs under prefers-reduced-motion, and content is visible without JS (only off-screen items are hidden, by JS).
 */
/** Scroll to the top through Lenis when it runs, so the two never fight; native otherwise. */
export function scrollToTop() {
  if (lenis) return lenis.scrollTo(0)
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
}

export function Motion() {
  const path = usePathname()

  // One Lenis for the whole visit, driven by GSAP's ticker so ScrollTrigger reads the same scroll.
  useEffect(() => {
    if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return
    lenis = new Lenis({ anchors: true })
    lenis.on('scroll', ScrollTrigger.update)
    const raf = (t: number) => lenis?.raf(t * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)
    // The mobile menu locks the page with html overflow; pause smooth scroll while it is locked.
    const root = document.documentElement
    const lock = new MutationObserver(() => (root.style.overflow === 'hidden' ? lenis?.stop() : lenis?.start()))
    lock.observe(root, { attributes: true, attributeFilter: ['style'] })
    return () => {
      lock.disconnect()
      gsap.ticker.remove(raf)
      lenis?.destroy()
      lenis = null
    }
  }, [])

  useGSAP(
    () => {
      if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return
      lenis?.resize()
      const below = gsap.utils.toArray<HTMLElement>(REVEAL).filter((el) => el.getBoundingClientRect().top > window.innerHeight)
      gsap.set(below, { autoAlpha: 0, y: 28 })
      ScrollTrigger.batch(below, {
        start: 'top 88%',
        once: true,
        onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08, overwrite: true }),
      })
      for (const el of gsap.utils.toArray<HTMLElement>('[data-parallax] img')) {
        gsap.fromTo(el, { yPercent: -6, scale: 1.12 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: el.closest('[data-parallax]'), start: 'top bottom', end: 'bottom top', scrub: true } })
      }
      ScrollTrigger.refresh()
    },
    { dependencies: [path], revertOnUpdate: true },
  )

  return null
}
