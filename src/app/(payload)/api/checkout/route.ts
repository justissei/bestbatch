import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import { isLocale } from '@/lib/i18n'
import { CartError } from '@/lib/pricing'
import { createOrder, OrderError } from '@/lib/orders'
import { isDemoPayment } from '@/lib/midtrans'

export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  if (!body || typeof body !== 'object') return NextResponse.json({ code: 'UNKNOWN' }, { status: 400 })
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })
  const demo = isDemoPayment()
  try {
    const r = await createOrder(
      payload,
      {
        lines: body.lines,
        contact: body.contact,
        fulfilment: body.fulfilment,
        shippingOptionId: body.shippingOptionId,
        address: body.address,
        locale: isLocale(body.locale) ? body.locale : 'id',
        customerId: user?.collection === 'customers' ? (user.id as number) : undefined,
      },
      demo ? { snap: async () => ({ token: '', redirectUrl: '' }), demo: true } : {},
    )
    return NextResponse.json({ statusUrl: r.statusUrl, snapToken: r.snapToken || null, demo })
  } catch (e) {
    if (e instanceof CartError || e instanceof OrderError) return NextResponse.json({ code: e.code, detail: 'detail' in e ? e.detail : undefined }, { status: 400 })
    payload.logger.error({ err: e }, 'checkout failed')
    return NextResponse.json({ code: 'UNKNOWN' }, { status: 500 })
  }
}
