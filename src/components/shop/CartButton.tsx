'use client'
import { useCart } from './CartProvider'

export function CartButton({ label }: { label: string }) {
  const { count, setOpen, ready } = useCart()
  return (
    <button type="button" onClick={() => setOpen(true)} aria-label={`${label} (${count})`}
      style={{ width: 44, height: 44, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: 0, background: 'transparent', position: 'relative' }}>
      {/* Paper coffee bag: what the shop actually sells. */}
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <path d="M6 7h12l1 14H5L6 7z" /><path d="M6 7l2-4h8l2 4" /><path d="M9 11h6" />
      </svg>
      {ready && count > 0 && (
        <span aria-hidden="true" style={{ position: 'absolute', top: 4, right: 2, minWidth: 18, height: 18, padding: '0 4px', borderRadius: 9, background: 'var(--ink)', color: 'var(--white)', fontSize: '.7rem', fontWeight: 600, display: 'grid', placeItems: 'center' }}>{count}</span>
      )}
    </button>
  )
}
