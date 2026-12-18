'use client'
import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import p from './page.module.css'

gsap.registerPlugin(ScrollTrigger, useGSAP)

type Fact = { id?: string | null; value: string; label?: string | null }

/** One block for About and Business, so both pages show the same numbers the same way. */
export function Facts({ label, facts }: { label: string; facts: Fact[] }) {
  const root = useRef<HTMLDListElement>(null)

  useGSAP(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // Count up the leading number only ("12 kg" -> 0..12, "5+" -> 0..5); the server-rendered text stays the source.
    root.current!.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
      const m = el.textContent!.match(/^(\D*)(\d+(?:[.,]\d+)?)(.*)$/)
      if (!m) return
      const [, pre, num, post] = m
      const decimals = num.split(/[.,]/)[1]?.length ?? 0
      const n = { v: 0 }
      const draw = () => { el.textContent = `${pre}${n.v.toFixed(decimals)}${post}` }
      draw()
      gsap.to(n, { v: parseFloat(num.replace(',', '.')), duration: 1.4, ease: 'power2.out', onUpdate: draw, onComplete: () => { el.textContent = m[0] }, scrollTrigger: { trigger: el, start: 'top 90%', once: true } })
    })
  }, { scope: root })

  return (
    <section className={`${p.section} ${p.ink}`}>
      <div className={`container ${p.log}`}>
        <p className={p.logLabel}>{label}</p>
        <dl ref={root} style={{ display: 'grid', gap: 32, gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
          {facts.map((f) => (
            <div key={f.id ?? f.value}>
              <dt data-count style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.8rem, 6vw, 4.5rem)', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{f.value}</dt>
              <dd style={{ margin: '10px 0 0', color: 'var(--grey-300)' }}>{f.label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
