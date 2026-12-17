'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Dict } from '@/lib/i18n'
import { Button } from '@/components/site/Button'
import { Stamp } from '@/components/site/Stamp'
import { paySnap } from './snap'

type Props = {
  t: Dict
  number: string
  token: string
} & ({ demo: true } | { demo: false; snapToken: string; midtrans: { clientKey: string; production: boolean } })

export function PendingPayment(props: Props) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const o = props.t.order

  async function demo(outcome: 'settlement' | 'expire') {
    setBusy(true); setError('')
    const r = await fetch('/api/demo-payment', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ number: props.number, t: props.token, outcome }) }).catch(() => null)
    if (!r?.ok) setError(props.t.common.error)
    router.refresh()
    setBusy(false)
  }

  if (props.demo) {
    return (
      <section style={{ border: '1px dashed var(--ink)', padding: 24, marginTop: 32, background: 'var(--paper)' }} aria-labelledby="demo-title">
        <Stamp>DEMO</Stamp>
        <h2 id="demo-title" style={{ marginTop: 14, fontSize: '1.4rem' }}>{o.demoTitle}</h2>
        <p style={{ marginTop: 8, maxWidth: '60ch' }}>{o.demoNote}</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 20 }}>
          <Button onClick={() => demo('settlement')} disabled={busy}>{o.demoPay}</Button>
          <Button variant="ghost" onClick={() => demo('expire')} disabled={busy}>{o.demoExpire}</Button>
        </div>
        {error && <p role="alert" style={{ marginTop: 12 }}>{error}</p>}
      </section>
    )
  }
  const { snapToken, midtrans } = props
  return (
    <div style={{ marginTop: 32 }}>
      <Button disabled={busy || !snapToken} onClick={async () => {
        setBusy(true)
        try { await paySnap(snapToken, () => router.refresh(), midtrans) } catch { setError(props.t.common.error) }
        setBusy(false)
      }}>{o.continuePayment}</Button>
      {error && <p role="alert" style={{ marginTop: 12 }}>{error}</p>}
    </div>
  )
}
