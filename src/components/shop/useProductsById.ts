'use client'
import { useEffect, useState } from 'react'
import type { Product } from '@/payload-types'
import type { Locale } from '@/lib/i18n'
import { pickLocale } from '@/lib/bilingual'

type State = { status: 'idle' | 'loading' | 'ready' | 'error'; products: Map<number, Product> }

/** Display-only product lookup. Prices shown here are never trusted at checkout. */
export function useProductsById(ids: number[], locale: Locale): State {
  const key = [...new Set(ids)].sort().join(',')
  const [state, setState] = useState<State>({ status: 'idle', products: new Map() })
  useEffect(() => {
    if (!key) return setState({ status: 'ready', products: new Map() })
    const ctrl = new AbortController()
    setState((s) => ({ ...s, status: 'loading' }))
    fetch(`/api/products?where[id][in]=${key}&depth=1&limit=100`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: { docs: Product[] }) => setState({ status: 'ready', products: new Map(pickLocale(d.docs, locale).map((p) => [p.id, p])) }))
      .catch((e) => e?.name !== 'AbortError' && setState((s) => ({ ...s, status: 'error' })))
    return () => ctrl.abort()
  }, [key, locale])
  return state
}
