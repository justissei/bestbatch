'use client'
import { useState } from 'react'
import type { Dict } from '@/lib/i18n'
import { Button } from '@/components/site/Button'
import s from '@/components/account/Account.module.css'

type Type = keyof Dict['forms']['types']
type Props = { t: Dict; fixedType?: Type }

export function InquiryForm({ t, fixedType }: Props) {
  const f = t.forms
  const [v, setV] = useState({ type: fixedType ?? ('wholesale' as Type), businessName: '', name: '', email: '', phone: '', message: '', website: '' })
  const [state, setState] = useState<'idle' | 'busy' | 'sent' | 'error' | 'limited'>('idle')
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setV({ ...v, [k]: e.target.value })

  if (state === 'sent') return <p className={s.msg} role="status">{f.sent}</p>

  return (
    <form className={s.form} style={{ maxWidth: 640 }} onSubmit={async (e) => {
      e.preventDefault(); setState('busy')
      const r = await fetch('/api/inquiries', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(v) }).catch(() => null)
      setState(r?.ok ? 'sent' : r?.status === 429 ? 'limited' : 'error')
    }}>
      {!fixedType && (
        <div className={s.field}>
          <label htmlFor="iq-type">{f.type}</label>
          <select id="iq-type" value={v.type} onChange={set('type')} style={{ minHeight: 48, padding: '0 12px', border: '1px solid rgba(35,35,34,.4)', borderRadius: 'var(--radius)', background: 'var(--white)', font: 'inherit' }}>
            {(Object.keys(f.types) as Type[]).filter((k) => k !== 'contact').map((k) => <option key={k} value={k}>{f.types[k]}</option>)}
          </select>
        </div>
      )}
      {!fixedType && (
        <div className={s.field}><label htmlFor="iq-biz">{f.businessName}</label><input id="iq-biz" value={v.businessName} onChange={set('businessName')} maxLength={160} autoComplete="organization" /></div>
      )}
      <div className={s.field}><label htmlFor="iq-name">{t.checkout.name}</label><input id="iq-name" value={v.name} onChange={set('name')} required maxLength={120} autoComplete="name" /></div>
      <div className={s.field}><label htmlFor="iq-email">{t.checkout.email}</label><input id="iq-email" type="email" value={v.email} onChange={set('email')} required maxLength={200} autoComplete="email" /></div>
      <div className={s.field}><label htmlFor="iq-phone">{t.checkout.phone}</label><input id="iq-phone" type="tel" value={v.phone} onChange={set('phone')} required maxLength={40} autoComplete="tel" /></div>
      <div className={s.field}><label htmlFor="iq-msg">{f.message}</label><textarea id="iq-msg" value={v.message} onChange={set('message')} required maxLength={2000} rows={6} /></div>
      {/* Honeypot: hidden from people, filled by bots. */}
      <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
        <label htmlFor="iq-website">Website</label>
        <input id="iq-website" tabIndex={-1} autoComplete="off" value={v.website} onChange={set('website')} />
      </div>
      {(state === 'error' || state === 'limited') && <p className={s.msg} role="alert">{state === 'limited' ? f.rateLimited : f.error}</p>}
      <div><Button type="submit" disabled={state === 'busy'}>{state === 'busy' ? f.sending : f.send}</Button></div>
    </form>
  )
}
