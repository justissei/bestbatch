'use client'
import { useState } from 'react'
import type { Product } from '@/payload-types'
import type { Dict } from '@/lib/i18n'
import { rupiah } from '@/lib/format'
import { Button } from '@/components/site/Button'
import { useCart } from './CartProvider'
import s from './AddToCart.module.css'

type Props = { product: Pick<Product, 'id' | 'variants'>; t: Dict }

export function AddToCart({ product, t }: Props) {
  const { add } = useCart()
  const variants = product.variants ?? []
  const firstInStock = variants.find((v) => v.stock > 0) ?? variants[0]
  const [variantId, setVariantId] = useState(firstInStock?.id ?? '')
  const variant = variants.find((v) => v.id === variantId)
  const soldOut = !variant || variant.stock <= 0

  return (
    <form className={s.form} onSubmit={(e) => { e.preventDefault(); if (!soldOut && variant?.id) add({ productId: product.id, variantId: variant.id, qty: 1 }) }}>
      {variants.length > 1 && (
        <fieldset>
          <legend className={s.legend}>{t.product.variant}</legend>
          <div className={s.options}>
            {variants.map((v) => (
              <label key={v.id} className={s.opt}>
                <input type="radio" name="variant" value={v.id ?? ''} checked={v.id === variantId} disabled={v.stock <= 0} onChange={() => setVariantId(v.id ?? '')} />
                <span>{v.label}{v.stock <= 0 && <small>{t.product.outOfStock}</small>}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <div className={s.buy}>
        {variant && <span className={s.price}>{rupiah(variant.price)}</span>}
        <Button type="submit" disabled={soldOut}>{soldOut ? t.product.outOfStock : t.product.addToCart}</Button>
      </div>
    </form>
  )
}
