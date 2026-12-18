import { describe, expect, it } from 'vitest'
import { cartReducer, lineKey, type CartLine } from '@/lib/cart'

const toraja: CartLine = { productId: 1, variantId: 'v250', qty: 1 }

describe('cartReducer', () => {
  it('merges the same product and variant', () => {
    const s = cartReducer(cartReducer([], { type: 'add', line: toraja }), { type: 'add', line: { ...toraja, qty: 2 } })
    expect(s).toEqual([{ ...toraja, qty: 3 }])
  })

  it('keeps a different variant as its own line', () => {
    const s = cartReducer([toraja], { type: 'add', line: { ...toraja, variantId: 'v1k' } })
    expect(s).toHaveLength(2)
  })

  it('removes a line when qty is set to 0', () => {
    expect(cartReducer([toraja], { type: 'setQty', key: lineKey(toraja), qty: 0 })).toEqual([])
  })

  it('caps qty at 99', () => {
    expect(cartReducer([toraja], { type: 'add', line: { ...toraja, qty: 150 } })[0].qty).toBe(99)
    expect(cartReducer([toraja], { type: 'setQty', key: lineKey(toraja), qty: 500 })[0].qty).toBe(99)
  })

  it('clears', () => {
    expect(cartReducer([toraja], { type: 'clear' })).toEqual([])
  })
})
