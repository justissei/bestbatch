export type CartLine = { productId: number; variantId: string; grind?: string; qty: number }
export type CartAction =
  | { type: 'add'; line: CartLine }
  | { type: 'setQty'; key: string; qty: number }
  | { type: 'remove'; key: string }
  | { type: 'clear' }

export const MAX_QTY = 99
export const CART_STORAGE_KEY = 'bb-cart-v1'

export const lineKey = (l: Pick<CartLine, 'productId' | 'variantId' | 'grind'>) => `${l.productId}:${l.variantId}:${l.grind ?? ''}`
const clamp = (n: number) => Math.max(0, Math.min(MAX_QTY, Math.floor(n)))

export function cartReducer(lines: CartLine[], action: CartAction): CartLine[] {
  switch (action.type) {
    case 'add': {
      const key = lineKey(action.line)
      const existing = lines.find((l) => lineKey(l) === key)
      if (!existing) return [...lines, { ...action.line, qty: clamp(action.line.qty) }].filter((l) => l.qty > 0)
      return lines.map((l) => (l === existing ? { ...l, qty: clamp(l.qty + action.line.qty) } : l))
    }
    case 'setQty':
      return lines.map((l) => (lineKey(l) === action.key ? { ...l, qty: clamp(action.qty) } : l)).filter((l) => l.qty > 0)
    case 'remove':
      return lines.filter((l) => lineKey(l) !== action.key)
    case 'clear':
      return []
  }
}

/** Parse untrusted localStorage content. */
export function parseStoredCart(raw: string | null): CartLine[] {
  try {
    const data = JSON.parse(raw ?? '[]')
    if (!Array.isArray(data)) return []
    return data
      .filter((l) => Number.isInteger(l?.productId) && typeof l?.variantId === 'string' && Number.isInteger(l?.qty))
      .map((l) => ({ productId: l.productId, variantId: l.variantId, grind: typeof l.grind === 'string' ? l.grind : undefined, qty: clamp(l.qty) }))
      .filter((l) => l.qty > 0)
  } catch {
    return []
  }
}
