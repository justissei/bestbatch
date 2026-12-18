'use client'
import { useEffect, useRef } from 'react'
import type { Dict, Locale } from '@/lib/i18n'
import { localizedPath } from '@/lib/i18n'
import { lineKey } from '@/lib/cart'
import { rupiah } from '@/lib/format'
import { Button } from '@/components/site/Button'
import { Photo } from '@/components/site/Photo'
import { useCart } from './CartProvider'
import { useProductsById } from './useProductsById'
import s from './CartDrawer.module.css'

type Props = { locale: Locale; t: Dict; grindLabels: Record<string, string> }

export function CartDrawer({ locale, t, grindLabels }: Props) {
  const { lines, open, setOpen, setQty, remove } = useCart()
  const ref = useRef<HTMLDialogElement>(null)
  const { status, products } = useProductsById(open ? lines.map((l) => l.productId) : [], locale)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  const rows = lines.map((l) => {
    const p = products.get(l.productId)
    const v = p?.variants?.find((x) => x.id === l.variantId)
    return { l, p, v }
  })
  const subtotal = rows.reduce((n, r) => n + (r.v ? r.v.price * r.l.qty : 0), 0)

  return (
    <dialog ref={ref} data-lenis-prevent className={s.dialog} aria-labelledby="cart-title" onClose={() => setOpen(false)} onClick={(e) => e.target === ref.current && setOpen(false)}>
      <div className={s.top}>
        <h2 id="cart-title">{t.cart.title}</h2>
        <button type="button" className="iconBtn" style={{ width: 44, height: 44, border: 0, background: 'none' }} aria-label={t.nav.closeMenu} onClick={() => setOpen(false)}>
          <svg width="20" height="20" viewBox="0 0 22 22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M5 5l12 12M17 5L5 17" /></svg>
        </button>
      </div>
      <div className={s.body}>
        {lines.length === 0 && (
          <div className={s.state}>
            <p>{t.cart.empty}</p>
            <div style={{ marginTop: 20 }}><Button href={localizedPath(locale, '/roastery')} variant="ghost">{t.cart.toShop}</Button></div>
          </div>
        )}
        {lines.length > 0 && status === 'loading' && products.size === 0 && <p className={s.state} role="status">{t.common.loading}</p>}
        {status === 'error' && <p className={s.state} role="alert">{t.common.error}</p>}
        {products.size > 0 && (
          <ul>
            {rows.map(({ l, p, v }) => {
              const key = lineKey(l)
              return (
                <li key={key} className={s.line}>
                  <Photo media={p?.images?.[0]} alt={p?.name ?? ''} ratio="1 / 1" sizes="72px" placeholderLabel="" />
                  <div>
                    <h3>{p?.name ?? t.checkout.errors.NOT_FOUND}</h3>
                    <p className={s.sub}>{[v?.label, l.grind && `${t.cart.grind}: ${grindLabels[l.grind] ?? l.grind}`].filter(Boolean).join(' · ')}</p>
                    <div className={s.controls}>
                      <div className={s.qty} role="group" aria-label={t.cart.qty}>
                        <button type="button" aria-label="−1" onClick={() => setQty(key, l.qty - 1)}>−</button>
                        <output aria-live="polite">{l.qty}</output>
                        <button type="button" aria-label="+1" onClick={() => setQty(key, l.qty + 1)} disabled={l.qty >= 99}>+</button>
                      </div>
                      <span style={{ fontWeight: 600 }}>{v ? rupiah(v.price * l.qty) : ''}</span>
                    </div>
                    <button type="button" className={s.remove} onClick={() => remove(key)}>{t.cart.remove}</button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
      {lines.length > 0 && (
        <div className={s.foot}>
          {products.size > 0 && <div className={s.total}><span>{t.cart.subtotal}</span><span>{rupiah(subtotal)}</span></div>}
          <Button href={localizedPath(locale, '/checkout')} full>{t.cart.checkout}</Button>
        </div>
      )}
    </dialog>
  )
}
