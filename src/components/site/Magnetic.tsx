'use client'
import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP)

/**
 * Hero CTAs lean toward the pointer and spring back on leave.
 * Fine pointers only, and off under prefers-reduced-motion; touch and keyboard get the plain button.
 */
export function Magnetic({ children, strength = 0.3 }: { children: React.ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null)

  useGSAP(
    (_ctx, contextSafe) => {
      const el = ref.current
      if (!el || !contextSafe) return
      if (!window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
      const x = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3.out' })
      const y = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3.out' })
      // Capped so a CTA never slides onto its neighbour (they sit 12px apart).
      const cap = gsap.utils.clamp(-10, 10)
      const move = contextSafe((e: PointerEvent) => {
        const r = el.getBoundingClientRect()
        x(cap((e.clientX - (r.left + r.width / 2)) * strength))
        y(cap((e.clientY - (r.top + r.height / 2)) * strength))
      })
      const leave = contextSafe(() => gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)', overwrite: true }))
      el.addEventListener('pointermove', move)
      el.addEventListener('pointerleave', leave)
      return () => {
        el.removeEventListener('pointermove', move)
        el.removeEventListener('pointerleave', leave)
      }
    },
    { scope: ref },
  )

  return <span ref={ref} style={{ display: 'inline-flex' }}>{children}</span>
}
