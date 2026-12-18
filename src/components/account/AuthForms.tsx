'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Dict, Locale } from '@/lib/i18n'
import { localizedPath } from '@/lib/i18n'
import { Button } from '@/components/site/Button'
import s from './Account.module.css'

type P = { locale: Locale; t: Dict }

export function Field({ id, label, type = 'text', autoComplete, value, onChange, hint, minLength, maxLength, inputMode }: {
  id: string; label: string; type?: string; autoComplete?: string; value: string; onChange: (v: string) => void; hint?: string; minLength?: number; maxLength?: number; inputMode?: 'numeric' | 'tel' | 'email'
}) {
  return (
    <div className={s.field}>
      <label htmlFor={id}>{label}</label>
      <input id={id} name={id} type={type} autoComplete={autoComplete} value={value} onChange={(e) => onChange(e.target.value)} required minLength={minLength} maxLength={maxLength} inputMode={inputMode} aria-describedby={hint ? `${id}-hint` : undefined} />
      {hint && <span id={`${id}-hint`} className={s.hint}>{hint}</span>}
    </div>
  )
}

async function post(url: string, body: unknown) {
  const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, credentials: 'include', body: JSON.stringify(body) })
  const data = await r.json().catch(() => ({}))
  const message: string = data?.errors?.[0]?.data?.errors?.[0]?.message || data?.errors?.[0]?.message || data?.message || ''
  return { ok: r.ok, status: r.status, message }
}

function useSubmit() {
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const run = (fn: () => Promise<void>) => async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setMsg('')
    try { await fn() } finally { setBusy(false) }
  }
  return { busy, msg, setMsg, run }
}

export function LoginForm({ locale, t }: P) {
  const router = useRouter()
  const a = t.account
  const [email, setEmail] = useState(''), [password, setPassword] = useState('')
  const { busy, msg, setMsg, run } = useSubmit()
  return (
    <form className={s.form} onSubmit={run(async () => {
      const r = await post('/api/customers/login', { email, password })
      if (r.ok) { router.push(localizedPath(locale, '/account')); router.refresh(); return }
      setMsg(/lock/i.test(r.message) ? a.locked : r.status === 403 || /verif/i.test(r.message) ? a.unverified : a.invalid)
    })}>
      <Field id="email" label={t.checkout.email} type="email" autoComplete="email" value={email} onChange={setEmail} inputMode="email" />
      <Field id="password" label={a.password} type="password" autoComplete="current-password" value={password} onChange={setPassword} />
      {msg && <p className={s.msg} role="alert">{msg}</p>}
      <Button type="submit" disabled={busy}>{a.login}</Button>
      <div className={s.links}>
        <Link className="text-link" href={localizedPath(locale, '/account/forgot')}>{a.forgot}</Link>
        <Link className="text-link" href={localizedPath(locale, '/account/register')}>{a.noAccount} {a.register}</Link>
      </div>
    </form>
  )
}

export function RegisterForm({ locale, t }: P) {
  const a = t.account
  const router = useRouter()
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '' })
  const [done, setDone] = useState(false)
  const { busy, msg, setMsg, run } = useSubmit()
  if (done) return <p className={s.msg} role="status">{a.checkEmail}</p>
  return (
    <form className={s.form} onSubmit={run(async () => {
      const r = await post('/api/customers', f)
      if (r.ok) {
        // Without email verification the new account can sign in at once; with it, login is refused and we ask them to check email.
        const login = await post('/api/customers/login', { email: f.email, password: f.password })
        if (login.ok) { router.push(localizedPath(locale, '/account')); router.refresh(); return }
        setDone(true)
        return
      }
      setMsg(/already|registered|unique/i.test(r.message) ? a.exists : t.common.error)
    })}>
      <Field id="name" label={t.checkout.name} autoComplete="name" value={f.name} onChange={(name) => setF({ ...f, name })} maxLength={120} />
      <Field id="email" label={t.checkout.email} type="email" autoComplete="email" value={f.email} onChange={(email) => setF({ ...f, email })} inputMode="email" />
      <Field id="phone" label={t.checkout.phone} type="tel" autoComplete="tel" value={f.phone} onChange={(phone) => setF({ ...f, phone })} inputMode="tel" maxLength={40} />
      <Field id="password" label={a.password} type="password" autoComplete="new-password" value={f.password} onChange={(password) => setF({ ...f, password })} minLength={8} hint={a.passwordHint} />
      {msg && <p className={s.msg} role="alert">{msg}</p>}
      <Button type="submit" disabled={busy}>{a.register}</Button>
      <div className={s.links}><Link className="text-link" href={localizedPath(locale, '/account/login')}>{a.haveAccount} {a.login}</Link></div>
    </form>
  )
}

export function ForgotForm({ locale, t }: P) {
  const a = t.account
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const { busy, run } = useSubmit()
  if (sent) return <p className={s.msg} role="status">{a.resetSent}</p>
  return (
    <form className={s.form} onSubmit={run(async () => { await post('/api/customers/forgot-password', { email }); setSent(true) })}>
      <Field id="email" label={t.checkout.email} type="email" autoComplete="email" value={email} onChange={setEmail} inputMode="email" />
      <Button type="submit" disabled={busy}>{a.send}</Button>
      <div className={s.links}><Link className="text-link" href={localizedPath(locale, '/account/login')}>{a.backToLogin}</Link></div>
    </form>
  )
}

export function ResetForm({ locale, t, token }: P & { token: string }) {
  const a = t.account
  const [password, setPassword] = useState('')
  const [done, setDone] = useState(false)
  const { busy, msg, setMsg, run } = useSubmit()
  if (done) return <p className={s.msg} role="status">{a.resetOk} <Link className="text-link" href={localizedPath(locale, '/account/login')}>{a.login}</Link></p>
  return (
    <form className={s.form} onSubmit={run(async () => {
      const r = await post('/api/customers/reset-password', { token, password })
      if (r.ok) setDone(true); else setMsg(a.verifyFail)
    })}>
      <Field id="password" label={a.password} type="password" autoComplete="new-password" value={password} onChange={setPassword} minLength={8} hint={a.passwordHint} />
      {msg && <p className={s.msg} role="alert">{msg}</p>}
      <Button type="submit" disabled={busy || !token}>{a.reset}</Button>
    </form>
  )
}

export function VerifyRunner({ locale, t, token }: P & { token: string }) {
  const a = t.account
  const [state, setState] = useState<'busy' | 'ok' | 'fail'>(token ? 'busy' : 'fail')
  useEffect(() => {
    if (!token) return
    post(`/api/customers/verify/${encodeURIComponent(token)}`, {}).then((r) => setState(r.ok ? 'ok' : 'fail'))
  }, [token])
  return (
    <div className={s.form} aria-live="polite">
      <p className={s.msg} role="status">{state === 'busy' ? a.verifying : state === 'ok' ? a.verifyOk : a.verifyFail}</p>
      {state !== 'busy' && <Button href={localizedPath(locale, '/account/login')}>{a.login}</Button>}
    </div>
  )
}

export function LogoutButton({ locale, t }: P) {
  const router = useRouter()
  return (
    <Button variant="ghost" onClick={async () => { await post('/api/customers/logout', {}); router.push(localizedPath(locale, '/')); router.refresh() }}>{t.account.logout}</Button>
  )
}
