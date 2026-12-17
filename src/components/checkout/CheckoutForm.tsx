'use client'
import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Dict, Locale } from '@/lib/i18n'
import { localizedPath } from '@/lib/i18n'
import { rupiah } from '@/lib/format'
import type { ShippingOption } from '@/lib/shipping'
import { lineKey } from '@/lib/cart'
import { Button } from '@/components/site/Button'
import { useCart } from '@/components/shop/CartProvider'
import { useProductsById } from '@/components/shop/useProductsById'
import { paySnap } from './snap'
import s from './Checkout.module.css'

type Address = { recipient: string; phone: string; line1: string; city: string; province: string; postalCode: string }
type SavedAddress = Address & { label?: string | null; isPrimary?: boolean | null }
type Props = {
  locale: Locale
  t: Dict
  grindLabels: Record<string, string>
  customer: { name: string; email: string; phone: string; addresses: SavedAddress[] } | null
  midtrans: { clientKey: string; production: boolean }
}
type Rates = { options: ShippingOption[]; courierError?: string; subtotal: number }

const emptyAddress: Address = { recipient: '', phone: '', line1: '', city: '', province: '', postalCode: '' }

function Field({ id, label, value, onChange, type = 'text', autoComplete, wide, area, inputMode, maxLength }: {
  id: string; label: string; value: string; onChange: (v: string) => void; type?: string; autoComplete?: string; wide?: boolean; area?: boolean; inputMode?: 'numeric' | 'tel' | 'email'; maxLength?: number
}) {
  return (
    <div className={`${s.field} ${wide ? s.wide : ''}`}>
      <label htmlFor={id}>{label}</label>
      {area
        ? <textarea id={id} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} required maxLength={500} />
        : <input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} required inputMode={inputMode} maxLength={maxLength} />}
    </div>
  )
}

export function CheckoutForm({ locale, t, grindLabels, customer, midtrans }: Props) {
  const router = useRouter()
  const { lines, ready, clear } = useCart()
  const c = t.checkout
  const primary = customer?.addresses.find((a) => a.isPrimary) ?? customer?.addresses[0]
  const [contact, setContact] = useState({ name: customer?.name ?? '', email: customer?.email ?? '', phone: customer?.phone ?? '' })
  const [fulfilment, setFulfilment] = useState<'delivery' | 'pickup'>('delivery')
  const [address, setAddress] = useState<Address>(primary ? { ...emptyAddress, ...primary } : emptyAddress)
  const [rates, setRates] = useState<Rates | null>(null)
  const [ratesState, setRatesState] = useState<'idle' | 'loading' | 'error'>('idle')
  const [optionId, setOptionId] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const products = useProductsById(lines.map((l) => l.productId), locale)

  const postal = /^\d{5}$/.test(address.postalCode) ? address.postalCode : ''
  const cartKey = lines.map(lineKey).join('|') + lines.map((l) => l.qty).join(',')

  useEffect(() => {
    if (!ready || lines.length === 0) return
    const ctrl = new AbortController()
    setRatesState('loading')
    fetch('/api/shipping-rates', { method: 'POST', headers: { 'content-type': 'application/json' }, signal: ctrl.signal, body: JSON.stringify({ lines, postalCode: postal, locale }) })
      .then(async (r) => ({ ok: r.ok, data: await r.json() }))
      .then(({ ok, data }) => {
        if (!ok) { setError(c.errors[data.error as keyof typeof c.errors] ?? c.errors.UNKNOWN); setRatesState('error'); return }
        setRates(data); setRatesState('idle')
      })
      .catch((e) => { if (e.name !== 'AbortError') setRatesState('error') })
    return () => ctrl.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, cartKey, postal, locale])

  const options = (rates?.options ?? []).filter((o) => o.kind === (fulfilment === 'pickup' ? 'pickup' : 'courier'))
  const chosen = options.find((o) => o.id === optionId)
  useEffect(() => { if (!options.some((o) => o.id === optionId)) setOptionId('') }, [options, optionId])

  const summary = useMemo(() => lines.map((l) => {
    const p = products.products.get(l.productId)
    const v = p?.variants?.find((x) => x.id === l.variantId)
    return { key: lineKey(l), name: p?.name ?? '…', sub: [v?.label, l.grind && grindLabels[l.grind]].filter(Boolean).join(' · '), qty: l.qty, total: v ? v.price * l.qty : 0 }
  }), [lines, products.products, grindLabels])

  if (!ready) return <p className={s.note} role="status">{t.common.loading}</p>
  if (lines.length === 0) {
    return (
      <div>
        <p className={s.note}>{t.cart.empty}</p>
        <div style={{ marginTop: 20 }}><Button href={localizedPath(locale, '/roastery')} variant="ghost">{t.cart.toShop}</Button></div>
      </div>
    )
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!chosen) { setError(c.chooseShipping); return }
    setSubmitting(true)
    try {
      const r = await fetch('/api/checkout', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ lines, contact, fulfilment, shippingOptionId: chosen.id, address: fulfilment === 'delivery' ? address : undefined, locale }),
      })
      const data = await r.json()
      if (!r.ok) {
        const msg = c.errors[data.code as keyof typeof c.errors] ?? c.errors.UNKNOWN
        setError(data.code === 'OUT_OF_STOCK' && data.detail ? `${msg} ${data.detail}.` : msg)
        setSubmitting(false)
        return
      }
      clear()
      if (data.demo || !data.snapToken) { router.push(data.statusUrl); return }
      await paySnap(data.snapToken, () => router.push(data.statusUrl), midtrans)
    } catch {
      setError(c.errors.UNKNOWN)
      setSubmitting(false)
    }
  }

  const setA = (k: keyof Address) => (v: string) => setAddress((a) => ({ ...a, [k]: v }))
  const shippingCost = chosen?.price ?? 0

  return (
    <form className={s.wrap} onSubmit={submit} noValidate={false}>
      <div>
        <section className={s.step} aria-labelledby="step-contact">
          <h2 id="step-contact"><span>01</span>{c.contact}</h2>
          <div className={s.fields}>
            <Field id="name" label={c.name} value={contact.name} onChange={(v) => setContact({ ...contact, name: v })} autoComplete="name" wide maxLength={120} />
            <Field id="email" label={c.email} type="email" value={contact.email} onChange={(v) => setContact({ ...contact, email: v })} autoComplete="email" inputMode="email" maxLength={200} />
            <Field id="phone" label={c.phone} type="tel" value={contact.phone} onChange={(v) => setContact({ ...contact, phone: v })} autoComplete="tel" inputMode="tel" maxLength={30} />
          </div>
          {!customer && <p className={s.note}>{c.guestNote}</p>}
        </section>

        <section className={s.step} aria-labelledby="step-fulfilment">
          <h2 id="step-fulfilment"><span>02</span>{c.fulfilment}</h2>
          <div className={s.tabs} role="radiogroup" aria-label={c.fulfilment}>
            {(['delivery', 'pickup'] as const).map((f) => (
              <label key={f} className={s.choice}>
                <input type="radio" name="fulfilment" checked={fulfilment === f} onChange={() => setFulfilment(f)} />
                <span>{f === 'delivery' ? c.delivery : c.pickup}</span>
              </label>
            ))}
          </div>

          {fulfilment === 'delivery' && (
            <>
              {!!customer?.addresses.length && (
                <div className={s.saved}>
                  {customer.addresses.map((a, i) => (
                    <Button key={i} variant="ghost" onClick={() => setAddress({ ...emptyAddress, ...a })}>{a.label || a.city}</Button>
                  ))}
                </div>
              )}
              <div className={s.fields}>
                <Field id="recipient" label={c.recipient} value={address.recipient} onChange={setA('recipient')} autoComplete="shipping name" maxLength={120} />
                <Field id="aphone" label={c.phone} type="tel" value={address.phone} onChange={setA('phone')} autoComplete="shipping tel" inputMode="tel" maxLength={30} />
                <Field id="line1" label={c.line1} value={address.line1} onChange={setA('line1')} autoComplete="shipping street-address" wide area />
                <Field id="city" label={c.city} value={address.city} onChange={setA('city')} autoComplete="shipping address-level2" maxLength={120} />
                <Field id="province" label={c.province} value={address.province} onChange={setA('province')} autoComplete="shipping address-level1" maxLength={120} />
                <Field id="postal" label={c.postalCode} value={address.postalCode} onChange={(v) => setA('postalCode')(v.replace(/\D/g, '').slice(0, 5))} autoComplete="shipping postal-code" inputMode="numeric" maxLength={5} />
              </div>
              <h3 style={{ margin: '28px 0 12px', fontSize: '1.1rem' }}>{c.shipping}</h3>
              <div aria-live="polite">
                {!postal && <p className={s.note}>{address.postalCode ? c.invalidPostalCode : c.shippingHint}</p>}
                {postal && ratesState === 'loading' && <p className={s.note} role="status">{c.loadingRates}</p>}
                {postal && ratesState !== 'loading' && rates?.courierError && <p className={s.alert}>{rates.courierError === 'INVALID_POSTAL_CODE' ? c.invalidPostalCode : c.shippingUnavailable}</p>}
              </div>
            </>
          )}

          {(fulfilment === 'pickup' || (postal && ratesState !== 'loading')) && (
            <div className={s.choices} role="radiogroup" aria-label={c.shipping}>
              {options.map((o) => (
                <label key={o.id} className={s.choice}>
                  <input type="radio" name="shipping" value={o.id} checked={o.id === optionId} onChange={() => setOptionId(o.id)} />
                  <span>
                    <strong>{o.label}</strong>
                    <span style={{ fontWeight: 600 }}>{o.price ? rupiah(o.price) : t.common.free}</span>
                    {o.etd && <small>{o.etd}</small>}
                  </span>
                </label>
              ))}
              {fulfilment === 'pickup' && ratesState === 'loading' && !rates && <p className={s.note} role="status">{t.common.loading}</p>}
            </div>
          )}
          {ratesState === 'error' && !error && <p className={s.alert} role="alert">{c.shippingUnavailable}</p>}
        </section>
      </div>

      <aside className={s.summary} aria-labelledby="summary-title">
        <h2 id="summary-title">{c.summary}</h2>
        <ul>
          {summary.map((l) => (
            <li key={l.key} className={s.line}>
              <span>{l.name} × {l.qty}</span>
              <span>{l.total ? rupiah(l.total) : ''}</span>
              {l.sub && <small>{l.sub}</small>}
            </li>
          ))}
        </ul>
        <div className={s.sum}><span>{t.cart.subtotal}</span><span>{rates ? rupiah(rates.subtotal) : '…'}</span></div>
        <div className={s.sum}><span>{c.shippingCost}</span><span>{chosen ? (chosen.price ? rupiah(chosen.price) : t.common.free) : '–'}</span></div>
        <div className={`${s.sum} ${s.total}`}><span>{c.total}</span><span>{rates ? rupiah(rates.subtotal + shippingCost) : '…'}</span></div>
        {error && <p className={s.alert} role="alert">{error}</p>}
        <div style={{ marginTop: 20 }}>
          <Button type="submit" full disabled={submitting || !chosen}>{submitting ? c.paying : c.pay}</Button>
        </div>
      </aside>
    </form>
  )
}
