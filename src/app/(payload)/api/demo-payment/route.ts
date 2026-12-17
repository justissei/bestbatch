import { createHash, timingSafeEqual } from 'node:crypto'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { applyPaymentNotification } from '@/lib/orders'
import { isDemoPayment } from '@/lib/midtrans'

const DEMO_KEY = 'demo-only-not-a-secret'
const outcomes = { settlement: '200', expire: '202', cancel: '202' } as const

/** DEMO mode only: plays the Midtrans notification the real gateway would send, through the same code path. */
export async function POST(req: Request) {
  if (!isDemoPayment()) return NextResponse.json({ error: 'not found' }, { status: 404 })
  const body = await req.json().catch(() => null)
  const outcome = body?.outcome as keyof typeof outcomes
  if (!(outcome in outcomes) || typeof body?.number !== 'string' || typeof body?.t !== 'string') return NextResponse.json({ error: 'bad request' }, { status: 400 })

  const payload = await getPayload({ config })
  const found = await payload.find({ collection: 'orders', where: { number: { equals: body.number } }, limit: 1, depth: 0, overrideAccess: true, showHiddenFields: true })
  const order = found.docs[0]
  const a = Buffer.from(order?.accessToken ?? ''), b = Buffer.from(body.t)
  if (!order || a.length !== b.length || !timingSafeEqual(a, b)) return NextResponse.json({ error: 'not found' }, { status: 404 })

  const gross = `${order.total}.00`
  const code = outcomes[outcome]
  const signature_key = createHash('sha512').update(order.number + code + gross + DEMO_KEY).digest('hex')
  const result = await applyPaymentNotification(
    payload,
    { order_id: order.number, status_code: code, gross_amount: gross, signature_key },
    { serverKey: DEMO_KEY, getStatus: async () => ({ order_id: order.number, transaction_status: outcome, status_code: code, gross_amount: gross, transaction_id: `demo-${order.number}`, payment_type: 'demo' }) },
  )
  return NextResponse.json({ outcome: result })
}
