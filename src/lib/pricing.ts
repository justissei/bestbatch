import type { Payload } from 'payload'
import type { CartLine } from '@/lib/cart'
import { MAX_QTY } from '@/lib/cart'
import type { Locale } from '@/lib/i18n'

export type CartErrorCode = 'EMPTY' | 'INVALID_QTY' | 'NOT_FOUND' | 'INACTIVE' | 'OUT_OF_STOCK' | 'INVALID_GRIND'

export class CartError extends Error {
  name = 'CartError' as const
  constructor(public code: CartErrorCode, public detail?: string) {
    super(`${code}${detail ? `: ${detail}` : ''}`)
  }
}

export type OrderItem = {
  product: number
  variantId: string
  name: string
  variantLabel: string
  grind?: string
  unitPrice: number
  qty: number
  lineTotal: number
  weightGrams: number
}

export type PricedCart = { items: OrderItem[]; subtotal: number; weightGrams: number }

/** Server-side source of truth for prices. Input is untrusted client data. */
export async function priceCart(payload: Payload, lines: CartLine[], locale: Locale): Promise<PricedCart> {
  if (!Array.isArray(lines) || lines.length === 0) throw new CartError('EMPTY')
  if (lines.length > 50) throw new CartError('INVALID_QTY', 'too many lines')
  for (const l of lines) {
    if (!Number.isInteger(l?.qty) || l.qty < 1 || l.qty > MAX_QTY) throw new CartError('INVALID_QTY')
    if (!Number.isInteger(l.productId) || typeof l.variantId !== 'string') throw new CartError('NOT_FOUND')
  }

  const ids = [...new Set(lines.map((l) => l.productId))]
  const [res, site] = await Promise.all([
    payload.find({ collection: 'products', where: { id: { in: ids } }, locale, depth: 0, limit: ids.length, overrideAccess: true }),
    payload.findGlobal({ slug: 'site', depth: 0 }),
  ])
  const byId = new Map(res.docs.map((p) => [p.id, p]))
  const grinds = new Set((site.grindOptions ?? []).map((g) => g.value))

  const items: OrderItem[] = lines.map((l) => {
    const p = byId.get(l.productId)
    if (!p) throw new CartError('NOT_FOUND')
    if (!p.active) throw new CartError('INACTIVE', p.name ?? undefined)
    const v = p.variants?.find((x) => x.id === l.variantId)
    if (!v) throw new CartError('NOT_FOUND', p.name ?? undefined)
    let grind: string | undefined
    if (p.type === 'beans') {
      grind = l.grind ?? 'whole-bean'
      if (typeof grind !== 'string' || grind.length > 40) throw new CartError('INVALID_GRIND')
      if (grinds.size && !grinds.has(grind)) throw new CartError('INVALID_GRIND')
    }
    return { product: p.id, variantId: v.id!, name: p.name ?? '', variantLabel: v.label ?? '', grind, unitPrice: v.price, qty: l.qty, lineTotal: v.price * l.qty, weightGrams: v.weightGrams * l.qty }
  })

  // Same variant may appear twice (different grind): check the combined qty against stock.
  const need = new Map<string, number>()
  for (const i of items) need.set(i.variantId, (need.get(i.variantId) ?? 0) + i.qty)
  for (const p of res.docs) for (const v of p.variants ?? []) {
    if ((need.get(v.id!) ?? 0) > v.stock) throw new CartError('OUT_OF_STOCK', p.name ?? undefined)
  }

  return { items, subtotal: items.reduce((n, i) => n + i.lineTotal, 0), weightGrams: items.reduce((n, i) => n + i.weightGrams, 0) }
}
