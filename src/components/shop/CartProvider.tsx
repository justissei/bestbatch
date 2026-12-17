'use client'
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react'
import { CART_STORAGE_KEY, cartReducer, lineKey, parseStoredCart, type CartLine } from '@/lib/cart'

type Ctx = {
  lines: CartLine[]
  count: number
  ready: boolean
  open: boolean
  setOpen: (o: boolean) => void
  add: (line: CartLine) => void
  setQty: (key: string, qty: number) => void
  remove: (key: string) => void
  clear: () => void
}

const CartContext = createContext<Ctx | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, dispatch] = useReducer(cartReducer, [])
  const [ready, setReady] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    for (const line of parseStoredCart(localStorage.getItem(CART_STORAGE_KEY))) dispatch({ type: 'add', line })
    setReady(true)
    const onStorage = (e: StorageEvent) => {
      if (e.key !== CART_STORAGE_KEY) return
      dispatch({ type: 'clear' })
      for (const line of parseStoredCart(e.newValue)) dispatch({ type: 'add', line })
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  useEffect(() => {
    if (ready) localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(lines))
  }, [lines, ready])

  const add = useCallback((line: CartLine) => { dispatch({ type: 'add', line }); setOpen(true) }, [])
  const setQty = useCallback((key: string, qty: number) => dispatch({ type: 'setQty', key, qty }), [])
  const remove = useCallback((key: string) => dispatch({ type: 'remove', key }), [])
  const clear = useCallback(() => dispatch({ type: 'clear' }), [])

  const value = useMemo(
    () => ({ lines, count: lines.reduce((n, l) => n + l.qty, 0), ready, open, setOpen, add, setQty, remove, clear }),
    [lines, ready, open, add, setQty, remove, clear],
  )
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}

export { lineKey }
