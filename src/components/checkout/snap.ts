'use client'
type SnapCallbacks = { onSuccess?: () => void; onPending?: () => void; onError?: () => void; onClose?: () => void }
declare global { interface Window { snap?: { pay: (token: string, cb: SnapCallbacks) => void } } }

let loading: Promise<void> | null = null

/** Loads Midtrans Snap.js once. Sandbox unless the public production flag is set. */
export function loadSnap(clientKey: string, production: boolean): Promise<void> {
  if (window.snap) return Promise.resolve()
  loading ??= new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = production ? 'https://app.midtrans.com/snap/snap.js' : 'https://app.sandbox.midtrans.com/snap/snap.js'
    s.dataset.clientKey = clientKey
    s.async = true
    s.onload = () => resolve()
    s.onerror = () => { loading = null; reject(new Error('snap.js failed')) }
    document.head.appendChild(s)
  })
  return loading
}

export async function paySnap(token: string, done: () => void, opts: { clientKey: string; production: boolean }) {
  await loadSnap(opts.clientKey, opts.production)
  window.snap!.pay(token, { onSuccess: done, onPending: done, onError: done, onClose: done })
}
