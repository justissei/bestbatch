import Link from 'next/link'
import type { Product } from '@/payload-types'
import type { Dict } from '@/lib/i18n'
import { rupiah } from '@/lib/format'
import { Photo } from '@/components/site/Photo'
import { Stamp } from '@/components/site/Stamp'
import p from '@/components/site/page.module.css'

export function ProductCard({ product, href, t, priority, headingLevel = 3 }: { product: Product; href: string; t: Dict; priority?: boolean; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? 'h2' : 'h3'
  const prices = (product.variants ?? []).map((v) => v.price)
  const soldOut = (product.variants ?? []).every((v) => v.stock <= 0)
  return (
    <li className={p.item}>
      <Link href={href} style={{ textDecoration: 'none' }}>
        <Photo media={product.images?.[0]} alt={product.name} ratio="4 / 5" sizes="(min-width: 1040px) 30vw, (min-width: 700px) 45vw, 100vw" priority={priority} placeholderLabel={t.common.placeholderPhoto} />
        <H>{product.name}</H>
      </Link>
      {product.type === 'beans' && product.tastingNotes && <p>{product.tastingNotes}</p>}
      <div className={p.meta} style={{ marginTop: 12 }}>
        <span className={p.price}>{prices.length > 1 ? `${t.common.from} ` : ''}{rupiah(Math.min(...prices))}</span>
        {product.roastProfile && <Stamp tone="ghost">{product.roastProfile}</Stamp>}
        {soldOut && <Stamp>{t.product.outOfStock}</Stamp>}
      </div>
    </li>
  )
}
