import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import { isLocale } from '@/lib/i18n'
import { CartError } from '@/lib/pricing'
import { createOrder, OrderError, sweepStaleOrders } from '@/lib/orders'
import { getTransactionStatus, isDemoPayment } from '@/lib/midtrans'
import { rateLimit } from '@/lib/rateLimit'
import { clientIp } from '@/lib/clientIp'

export async function POST(req: Request) {
  if (!rateLimit(`checkout:${clientIp(req)}`, 10, 10 * 60_000)) return NextResponse.json({ code: 'RATE_LIMITED' }, { status: 429 })
  const body = await req.json().catch(() => null)
  if (!body || typeof body !== 'object') return NextResponse.json({ code: 'UNKNOWN' }, { status: 400 })
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })
  const demo = isDemoPayment()
  // Free stock held by abandoned checkouts before taking new holds (no cron needed).
  await sweepStaleOrders(payload, new Date(), { getStatus: demo ? async () => { throw new Error('demo') } : getTransactionStatus })
    .catch((e) => payload.logger.error({ err: e }, 'sweep failed'))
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
