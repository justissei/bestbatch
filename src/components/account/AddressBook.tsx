'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Dict } from '@/lib/i18n'
import { Button } from '@/components/site/Button'
import s from './Account.module.css'

type Address = { label?: string | null; recipient: string; phone: string; line1: string; city: string; province: string; postalCode: string; isPrimary?: boolean | null }
const blank: Address = { label: '', recipient: '', phone: '', line1: '', city: '', province: '', postalCode: '', isPrimary: false }
const keys = ['label', 'recipient', 'phone', 'line1', 'city', 'province', 'postalCode'] as const

export function AddressBook({ t, customerId, initial }: { t: Dict; customerId: number; initial: Address[] }) {
  const router = useRouter()
  const a = t.account, c = t.checkout
  const [list, setList] = useState<Address[]>(initial)
  const [state, setState] = useState<'idle' | 'busy' | 'saved' | 'error'>('idle')
  const label: Record<(typeof keys)[number], string> = { label: a.label, recipient: c.recipient, phone: c.phone, line1: c.line1, city: c.city, province: c.province, postalCode: c.postalCode }

  const set = (i: number, k: keyof Address, v: string | boolean) => setList((l) => l.map((x, j) => (j === i ? { ...x, [k]: v } : k === 'isPrimary' && v ? { ...x, isPrimary: false } : x)))

  async function save(e: React.FormEvent) {
    e.preventDefault(); setState('busy')
    const r = await fetch(`/api/customers/${customerId}`, { method: 'PATCH', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ addresses: list }) }).catch(() => null)
    setState(r?.ok ? 'saved' : 'error')
    if (r?.ok) router.refresh()
  }

  return (
    <form onSubmit={save}>
      {list.length === 0 && <p className={s.hint} style={{ marginBottom: 16 }}>{a.noAddresses}</p>}
      {list.map((addr, i) => (
        <fieldset key={i} className={s.addr} style={{ border: 0, margin: 0 }}>
          <legend className="visually-hidden">{addr.label || `${a.addresses} ${i + 1}`}</legend>
          <div className={s.addrGrid}>
            {keys.map((k) => (
              <div key={k} className={`${s.field} ${k === 'line1' ? s.wide : ''}`}>
                <label htmlFor={`${k}-${i}`}>{label[k]}</label>
                <input id={`${k}-${i}`} value={addr[k] ?? ''} required={k !== 'label'} onChange={(e) => set(i, k, k === 'postalCode' ? e.target.value.replace(/\D/g, '').slice(0, 5) : e.target.value)} inputMode={k === 'postalCode' ? 'numeric' : k === 'phone' ? 'tel' : undefined} />
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <label style={{ display: 'inline-flex', gap: 8, alignItems: 'center', minHeight: 44 }}>
              <input type="radio" name="primary" checked={!!addr.isPrimary} onChange={() => set(i, 'isPrimary', true)} /> {a.primary}
            </label>
            <Button variant="ghost" onClick={() => setList((l) => l.filter((_, j) => j !== i))}>{a.remove}</Button>
          </div>
        </fieldset>
      ))}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 24 }}>
        <Button variant="ghost" onClick={() => setList((l) => [...l, { ...blank, isPrimary: l.length === 0 }])}>{a.addAddress}</Button>
        <Button type="submit" disabled={state === 'busy'}>{a.save}</Button>
      </div>
      <p aria-live="polite" style={{ marginTop: 12 }}>{state === 'saved' ? a.saved : state === 'error' ? t.common.error : ''}</p>
    </form>
  )
}
