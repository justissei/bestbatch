import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { isLocale } from '@/lib/i18n'
import { CartError, priceCart } from '@/lib/pricing'
import { getShippingOptions } from '@/lib/shipping'
import { shippingDeps } from '@/lib/shippingDeps'

export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  const locale = isLocale(body?.locale) ? body.locale : 'id'
  const payload = await getPayload({ config })
  try {
    const cart = await priceCart(payload, body?.lines, locale)
    const result = await getShippingOptions(
      { destinationPostalCode: body?.postalCode, weightGrams: cart.weightGrams, itemsValue: cart.subtotal, locale },
      await shippingDeps(payload, locale),
    )
    return NextResponse.json({ ...result, subtotal: cart.subtotal, weightGrams: cart.weightGrams })
  } catch (e) {
    if (e instanceof CartError) return NextResponse.json({ error: e.code }, { status: 400 })
    payload.logger.error({ err: e }, 'shipping-rates failed')
    return NextResponse.json({ error: 'UNKNOWN' }, { status: 500 })
  }
}
